using System;
using System.Collections.Generic;

public class CoffeeShop
{
    private readonly List<MenuItem> _menu;
    private readonly Queue<Order> _ordersQueue = new Queue<Order>();
    private readonly HashSet<string> _bannedNames;
    private readonly List<Employee> _employees;

    public IReadOnlyList<MenuItem> Menu => _menu;
    public IReadOnlyList<Employee> Employees => _employees;
    public int PendingOrders => _ordersQueue.Count;

    public int TotalRevenue { get; private set; }
    public int CompletedOrders { get; private set; }
    public int RejectedOrders { get; private set; }

    private int baristaIndex = 0;   

    public CoffeeShop(List<MenuItem> menu)
    {
        _menu = new List<MenuItem>(menu);

        _bannedNames = new HashSet<string>(StringComparer.OrdinalIgnoreCase) { "Хейтер" };
        _employees = new List<Employee>
        {
            new Employee("Армян", "Бариста"),
            new Employee("Саша", "Бариста")
        };
    }

   
    public MenuItem FindMenuItem(string name)
    {
        return _menu.Find(x => x.Name == name);
    }
   
    public void ShowMenu()
    {
        Console.WriteLine("\n=== МЕНЮ ===");
        foreach (MenuItem item in Menu)
        {
        Console.WriteLine("  " + item.GetDescription());        
        }
    }

    
    public bool IsBanned(Customer customer)
    {
        return _bannedNames.Contains(customer.Name);
    }

    public void BanCustomer(string name)
    {
        _bannedNames.Add(name);
        Console.WriteLine($"[БАН] Клієнта {name} додано до чорного списку.");
    }

    public void UnbanCustomer(string name)
    {
        _bannedNames.Remove(name);
        Console.WriteLine($"[РОЗБАН] Клієнта {name} прибрано з чорного списку.");
    }

 
    public bool AddOrder(Order order)
    {
       
        if (IsBanned(order.Customer))
        {
            Console.WriteLine($"[БАН] Клієнта {order.Customer.Name} забанено! Замовлення #{order.Id} відхилено.");
            RejectedOrders++;
            return false;
        }

       
        if (order.Items.Count == 0)
        {
            Console.WriteLine($"[ПОМИЛКА] Замовлення #{order.Id} порожнє.");
            RejectedOrders++;
            return false;
        }

        
        List<string> unknown = new List<string>();
        foreach (string itemName in order.Items)
        {
            if (FindMenuItem(itemName) == null)
            {
                unknown.Add(itemName);
            }
        }
        if (unknown.Count > 0)
        {
            Console.WriteLine($"[ПОМИЛКА] Замовлення #{order.Id}: немає в меню: {string.Join(", ", unknown)}.");
            RejectedOrders++;
            return false;
        }

        
        -ordersQueue.Enqueue(order);
        Console.WriteLine($"[ПРИЙНЯТО] {order.GetSummary()}");
        return true;
    }

    
    public void ShowQueue()
    {
        Console.WriteLine($"\n=== ЧЕРГА ЗАМОВЛЕНЬ ({OrdersQueue.Count}) ===");
        if (_ordersQueue.Count == 0)
        {
            Console.WriteLine("Черга порожня.");
            return;
        }
        foreach (Order o in _ordersQueue)
        {
            Console.WriteLine($"#{o.Id}: {o.Customer.Name} -> {string.Join(", ", o.Items)}");
        }
        Order next = _ordersQueue.Peek();
        Console.WriteLine($"Наступне на приготування: #{next.Id} ({next.Customer.Name})");
    }

  
    public int CalculateSum(Order order)
    {
        int sum = 0;
        foreach (string itemName in order.Items)
        {
            sum += FindMenuItem(itemName).Price;
        }
        return sum;
    }

    
    public int CalculateDiscount(Order order, int sum)
    {
        if (order.Customer.IsRegular())
        {
            return sum * 10 / 100;
        }
        return 0;
    }

    
    private Employee GetNextBarista()
    {
        Employee barista = _employees[baristaIndex % _employees.Count];
        baristaIndex++;
        return barista;
    }


    public Order PrepareNext()
    {
        if (_ordersQueue.Count == 0)
        {
            Console.WriteLine("Черга замовлень порожня.");
            return null;
        }
        Order current = _ordersQueue.Dequeue();
    
        
        int total = CalculateSum(current);
        current.ApplyPricing(total, CalculateDiscount(current, total));
        
        Employee barista = GetNextBarista();
        barista.OrdersDone++;
        current.BaristaName = barista.Name;
        PrintReceipt(current);
        return current;
    }

    private void PrintReceipt(Order order)
    {
        Console.WriteLine($"\n[ГОТОВО] {order.GetSummary()}");
        Console.WriteLine($"--- ЧЕК №{order.Id} ---");
        foreach (string itemName in order.Items)
        {
            Console.WriteLine($"  {itemName,-12} {FindMenuItem(itemName).Price,4} грн");
        }
        Console.WriteLine($"  Разом:       {order.Total,4} грн");
        if (order.Discount > 0)
        {
            Console.WriteLine($"  Знижка 10%:  {-order.Discount,4} грн");
        }
        Console.WriteLine($"  До сплати:   {order.FinalSum,4} грн");
        Console.WriteLine($"  Готував: {order.BaristaName}");
    }

    
    public bool Pay(Order order, int cash)
    {
        if (order == null)
        {
            Console.WriteLine("[ОПЛАТА] Немає замовлення для оплати.");
            return false;
        }
        if (order.IsPaid)
        {
            Console.WriteLine($"[ОПЛАТА] Замовлення #{order.Id} уже оплачено.");
            return false;
        }
        if (cash < order.FinalSum)
        {
            Console.WriteLine($"[ОПЛАТА] Недостатньо коштів: треба {order.FinalSum} грн, внесено {cash} грн.");
            return false;
        }
        
        order.IsPaid = true;
        TotalRevenue += order.FinalSum;
        CompletedOrders++;
    
        order.Customer.RegisterPurchase(order.FinalSum);
        Console.WriteLine($"[ОПЛАТА] #{order.Id}: внесено {cash} грн, решта {cash - order.FinalSum} грн. Дякуємо!");
        return true;
    }


    public void ShowRevenue()
    {
        Console.WriteLine("\n=== ПІДСУМОК ДНЯ ===");
        Console.WriteLine($"Оплачено замовлень: {CompletedOrders}");
        Console.WriteLine($"Відхилено замовлень: {RejectedOrders}");
        Console.WriteLine($"Загальна виручка кав'ярні: {TotalRevenue} грн");
        if (CompletedOrders > 0)
        {
            Console.WriteLine($"Середній чек: {TotalRevenue / CompletedOrders} грн");
        }
    }


    public void ShowEmployees()
    {
        Console.WriteLine("\n=== ПРАЦІВНИКИ ===");
        foreach (Employee e in _employees)
        {
            Console.WriteLine($"  {e.GetBadge()} - приготував замовлень: {e.OrdersDone}");
        }
    }
}