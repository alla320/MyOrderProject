using Microsoft.AspNetCore.Diagnostics;

var builder = WebApplication.CreateBuilder(args);

// Dependency Injection: ті самі сервіси, що й у лабі 3
builder.Services.AddSingleton<IAppLogger>(new FileLogger("log.txt"));
builder.Services.AddSingleton<IMenuRepository>(sp =>
    new FileMenuRepository("menu.txt", sp.GetRequiredService<IAppLogger>()));
builder.Services.AddSingleton<IReceiptStorage>(sp =>
    new FileReceiptStorage("receipts.txt", sp.GetRequiredService<IAppLogger>()));
builder.Services.AddSingleton<IDiscountPolicy, RegularCustomerDiscount>();
builder.Services.AddSingleton<CoffeeShop>();

var app = builder.Build();
IAppLogger logger = app.Services.GetRequiredService<IAppLogger>();

// Створюємо кав'ярню одразу, щоб помилку меню побачити на старті
try
{
    app.Services.GetRequiredService<CoffeeShop>();
}
catch (MenuLoadException ex)
{
    logger.Error("Критична помилка меню", ex);
    Console.WriteLine($"[ПОМИЛКА] {ex.Message} Перевірте файл menu.txt.");
    return;
}

// Будь-яка необроблена помилка: пишемо в лог і віддаємо JSON
app.UseExceptionHandler(errorApp => errorApp.Run(async context =>
{
    Exception ex = context.Features.Get<IExceptionHandlerFeature>()?.Error;
    logger.Error("Помилка під час обробки запиту", ex);
    context.Response.StatusCode = 500;
    await context.Response.WriteAsJsonAsync(new { error = "Внутрішня помилка сервера." });
}));

app.UseDefaultFiles();   // віддає wwwroot/index.html
app.UseStaticFiles();

// Стан сервера: клієнти, лічильники, приготовані замовлення
object gate = new object();   // CoffeeShop не потокобезпечний, тому запити йдуть по черзі
Dictionary<string, Customer> customers = new Dictionary<string, Customer>(StringComparer.OrdinalIgnoreCase);
Dictionary<int, Order> prepared = new Dictionary<int, Order>();
int nextCustomerId = 1;
int nextOrderId = 1;

static object ToDto(Order o) => new
{
    id = o.Id,
    customer = o.Customer.Name,
    items = o.Items,
    total = o.Total,
    discount = o.Discount,
    finalSum = o.FinalSum,
    barista = o.BaristaName,
    isPaid = o.IsPaid
};

// GET /api/menu: меню
app.MapGet("/api/menu", (CoffeeShop shop) =>
{
    lock (gate)
    {
        return shop.Menu.Select(m => new { name = m.Name, price = m.Price, category = m.Category }).ToList();
    }
});

// POST /api/orders: створити замовлення
app.MapPost("/api/orders", (OrderRequest req, CoffeeShop shop) =>
{
    if (req == null  string.IsNullOrWhiteSpace(req.CustomerName))
        return Results.BadRequest(new { error = "Вкажіть ім'я клієнта." });
    if (req.Items == null  req.Items.Count == 0)
        return Results.BadRequest(new { error = "Оберіть хоча б одну позицію." });

    lock (gate)
    {
        string key = req.CustomerName.Trim();
        if (!customers.TryGetValue(key, out Customer customer))
        {
            customer = new Customer(nextCustomerId++, key);
            customers[key] = customer;
        }

        Order order = new Order(nextOrderId++, "Онлайн-замовлення", customer, req.Items, req.IsTakeaway);

        if (shop.AddOrder(order))
            return Results.Ok(new { orderId = order.Id, message = $"Замовлення #{order.Id} прийнято." });

        string reason = shop.IsBanned(customer)
            ? "Клієнта забанено, замовлення відхилено."
            : "Деяких позицій немає в меню.";
        return Results.BadRequest(new { error = reason });
    }
});

// GET /api/queue: черга замовлень
app.MapGet("/api/queue", (CoffeeShop shop) =>
{
    lock (gate)
    {
        return shop.GetPendingOrders()
            .Select(o => new { id = o.Id, customer = o.Customer.Name, items = o.Items })
            .ToList();
    }
});

// POST /api/orders/next: приготувати наступне
app.MapPost("/api/orders/next", (CoffeeShop shop) =>
{
    lock (gate)
    {
        Order order = shop.PrepareNext();
        if (order == null)
            return Results.NotFound(new { error = "Черга порожня." });

        prepared[order.Id] = order;
        return Results.Ok(ToDto(order));
    }
});
// GET /api/orders/ready: приготовані, але неоплачені
app.MapGet("/api/orders/ready", () =>
{
    lock (gate)
    {
        return prepared.Values.Where(o => !o.IsPaid).Select(ToDto).ToList();
    }
});

// POST /api/orders/{id}/pay: оплата
app.MapPost("/api/orders/{id:int}/pay", (int id, PayRequest req, CoffeeShop shop) =>
{
    lock (gate)
    {
        if (!prepared.TryGetValue(id, out Order order))
            return Results.NotFound(new { error = "Замовлення не знайдено або ще не приготоване." });
        if (order.IsPaid)
            return Results.BadRequest(new { error = "Замовлення вже оплачено." });
        if (req == null || req.Cash < order.FinalSum)
            return Results.BadRequest(new { error = $"Недостатньо коштів: треба {order.FinalSum} грн." });

        shop.Pay(order, req.Cash);
        return Results.Ok(new
        {
            message = $"Замовлення #{order.Id} оплачено. Решта: {req.Cash - order.FinalSum} грн. Дякуємо!",
            change = req.Cash - order.FinalSum
        });
    }
});

// GET /api/stats: підсумок
app.MapGet("/api/stats", (CoffeeShop shop) =>
{
    lock (gate)
    {
        return new
        {
            totalRevenue = shop.TotalRevenue,
            completedOrders = shop.CompletedOrders,
            rejectedOrders = shop.RejectedOrders,
            pendingOrders = shop.PendingOrders
        };
    }
});

app.Run();

// Тіла запитів, які надсилає сторінка
record OrderRequest(string CustomerName, List<string> Items, bool IsTakeaway = true);
record PayRequest(int Cash);
