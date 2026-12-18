using System;
using System.Collections.Generic;
using Microsoft.Extensions.DependencyInjection;


class Program
{
    static void Main(string[] args)
    {
        Console.OutputEncoding = System.Text.Encoding.UTF8;

        ServiceCollection services = new ServiceCollection();
        services.AddSingleton<IAppLogger>(new FileLogger("log.txt"));
        services.AddSingleton<IMenuRepository>(sp =>
            new FileMenuRepository("menu.txt", sp.GetRequiredService<IAppLogger>()));
        services.AddSingleton<IReceiptStorage>(sp =>
            new FileReceiptStorage("receipts.txt", sp.GetRequiredService<IAppLogger>()));
        services.AddSingleton<IDiscountPolicy, RegularCustomerDiscount>();
        services.AddSingleton<CoffeeShop>();

        using (ServiceProvider provider = services.BuildServiceProvider())
        {
            IAppLogger logger = provider.GetRequiredService<IAppLogger>();
            logger.Info("Програму запущено.");

            try
            {
                CoffeeShop shop = provider.GetRequiredService<CoffeeShop>();
                Run(shop);
            }
            catch (MenuLoadException ex)
            {
                logger.Error("Критична помилка меню", ex);
                Console.WriteLine($"[ПОМИЛКА] {ex.Message} Перевірте файл menu.txt.");
            }
            catch (Exception ex)
            {
                logger.Error("Неочікувана помилка", ex);
                Console.WriteLine($"[ПОМИЛКА] Неочікувана помилка: {ex.Message}");
            }
            finally
            {
                logger.Info("Програму завершено.");
            }
        }
    }

static void Run(CoffeeShop shop)
{ 
        shop.ShowMenu();

        Customer irina = new Customer(1, "Ірина");
        Customer hater = new Customer(2, "Хейтер");

        Order order1 = new Order(1, "Кава з собою", irina, new List<string> { "Лате", "Круасан" });
        Order order2 = new Order(2, "Швидке замовлення", hater, new List<string> { "Капучино" });
        Order order3 = new Order(3, "Друге замовлення", irina, new List<string> { "Еспресо", "Лате" });

        shop.AddOrder(order1);
        shop.AddOrder(order2);  
        shop.AddOrder(order3);

        shop.ShowQueue();

        while (shop.PendingOrders > 0)
        {
            Order done = shop.PrepareNext();
            shop.Pay(done, 100);
        }

        shop.ShowRevenue();
    }
}