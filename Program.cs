using System;
using System.Collections.Generic;

class Program
{
    static void Main(string[] args)
    {
        Console.OutputEncoding = System.Text.Encoding.UTF8;

        List<MenuItem> menu = new List<MenuItem>
        {
            new MenuItem("Лате", 55, "Кава"),
            new MenuItem("Еспресо", 35, "Кава"),
            new MenuItem("Капучино", 50, "Кава"),
            new MenuItem("Круасан", 45, "Випічка")
        };

        CoffeeShop shop = new CoffeeShop(menu);

        Customer irina = new Customer(1, "Ірина");
        Customer hater = new Customer(2, "Хейтер");

        Order order1 = new Order(1, "Кава з собою", irina, new List<string> { "Лате", "Круасан" });
        Order order2 = new Order(2, "Швидке замовлення", hater, new List<string> { "Капучино" });
        Order order3 = new Order(3, "Друге замовлення", irina, new List<string> { "Еспресо", "Лате" });

        shop.AddOrder(order1);
        shop.AddOrder(order2);  
        shop.AddOrder(order3);

        shop.ShowQueue();

        while (shop.OrdersQueue.Count > 0)
        {
            Order done = shop.PrepareNext();
            shop.Pay(done, 100);
        }

        shop.ShowRevenue();
    }
}