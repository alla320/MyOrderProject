using System;
using System.Collections.Generic;
using System.IO;
using Xunit;

public class FakeMenuRepository : IMenuRepository
{
    public List<MenuItem> Load()
    {
        return new List<MenuItem>
        {
            new CoffeeDrink("Лате", 55),
            new CoffeeDrink("Еспресо", 35),
            new Pastry("Круасан", 45)
        };
    }
}

public class FakeReceiptStorage : IReceiptStorage
{
    public List<Order> Saved = new List<Order>();
    public void Save(Order order) { Saved.Add(order); }
}

public class ListLogger : IAppLogger
{
    public List<string> Messages = new List<string>();
    public void Info(string message) { Messages.Add("INFO " + message); }
    public void Warning(string message) { Messages.Add("WARN " + message); }
    public void Error(string message, Exception ex = null) { Messages.Add("ERROR " + message); }
}

public class CoffeeShopTests
{
    private readonly FakeReceiptStorage _storage = new FakeReceiptStorage();
    private readonly ListLogger _logger = new ListLogger();
    private readonly CoffeeShop _shop;

    public CoffeeShopTests()
    {
        _shop = new CoffeeShop(new FakeMenuRepository(), new RegularCustomerDiscount(), _storage, _logger);
    }

    private static Order MakeOrder(int id, Customer c, params string[] items)
    {
        return new Order(id, "Тест", c, new List<string>(items));
    }

    [Fact]
    public void AddOrder_ValidOrder_IsQueued()
    {
        bool ok = _shop.AddOrder(MakeOrder(1, new Customer(1, "Ірина"), "Лате"));

        Assert.True(ok);
        Assert.Equal(1, _shop.PendingOrders);
    }

    [Fact]
    public void AddOrder_BannedCustomer_IsRejected()
    {
        bool ok = _shop.AddOrder(MakeOrder(1, new Customer(2, "Хейтер"), "Лате"));

        Assert.False(ok);
        Assert.Equal(1, _shop.RejectedOrders);
        Assert.Equal(0, _shop.PendingOrders);
    }

    [Fact]
    public void AddOrder_UnknownItem_IsRejectedAndLogged()
    {
        bool ok = _shop.AddOrder(MakeOrder(1, new Customer(1, "Ірина"), "Піца"));

        Assert.False(ok);
        Assert.Contains(_logger.Messages, m => m.StartsWith("WARN"));
    }

    [Fact]
    public void AddOrder_EmptyOrder_IsRejected()
    {
        bool ok = _shop.AddOrder(MakeOrder(1, new Customer(1, "Ірина")));

        Assert.False(ok);
    }

    [Fact]
    public void AddOrder_Null_ThrowsArgumentNullException()
    {
        Assert.Throws<ArgumentNullException>(() => _shop.AddOrder(null));
    }

    [Fact]
    public void PrepareNext_NewCustomer_NoDiscount()
    {
        _shop.AddOrder(MakeOrder(1, new Customer(1, "Ірина"), "Лате", "Круасан"));

        Order done = _shop.PrepareNext();

        Assert.Equal(100, done.Total);
        Assert.Equal(0, done.Discount);
        Assert.Equal(100, done.FinalSum);
    }

    [Fact]
    public void Pay_NotEnoughCash_ReturnsFalse()
    {
        _shop.AddOrder(MakeOrder(1, new Customer(1, "Ірина"), "Лате"));
        Order done = _shop.PrepareNext();

        Assert.False(_shop.Pay(done, 10));
        Assert.False(done.IsPaid);
    }

    [Fact]
    public void Pay_Success_UpdatesRevenueAndSavesReceipt()
    {
        Customer c = new Customer(1, "Ірина");
        _shop.AddOrder(MakeOrder(1, c, "Лате", "Круасан"));
        Order done = _shop.PrepareNext();

        bool ok = _shop.Pay(done, 100);

        Assert.True(ok);
        Assert.True(done.IsPaid);
        Assert.Equal(100, _shop.TotalRevenue);
        Assert.Single(_storage.Saved);
        Assert.Equal(1, c.OrdersCount);
    }

    [Fact]
    public void Pay_Null_ReturnsFalse()
    {
        Assert.False(_shop.Pay(null, 100));
    }

    [Fact]
    public void Employees_PolymorphicInfo()
    {
        Assert.Equal("Бариста: Влад", _shop.Employees[0].GetInfo());
    }
}

public class DiscountTests
{
    [Fact]
    public void RegularCustomer_Gets10Percent()
    {
        Customer c = new Customer(1, "Ірина");
        c.RegisterPurchase(50);

        Assert.Equal(10, new RegularCustomerDiscount().Calculate(c, 100));
    }

    [Fact]
    public void NewCustomer_NoDiscount()
    {
        Assert.Equal(0, new RegularCustomerDiscount().Calculate(new Customer(1, "Ірина"), 100));
    }
}

public class ValidationTests
{
    [Fact]
    public void MenuItem_ZeroPrice_Throws()
    {
        Assert.Throws<ArgumentException>(() => new Pastry("Круасан", 0));
    }

    [Fact]
    public void Person_EmptyName_Throws()
    {
        Assert.Throws<ArgumentException>(() => new Customer(1, "  "));
    }

    [Fact]
    public void Customer_NegativePurchase_Throws()
    {
        Customer c = new Customer(1, "Ірина");
        Assert.Throws<ArgumentException>(() => c.RegisterPurchase(-5));
    }
}

public class FileTests
{
    [Fact]
    public void MenuRepository_LoadsValidLines_SkipsBadOnes()
    {
        string path = Path.GetTempFileName();
        File.WriteAllLines(path, new[]
        {
            "Кава;Лате;55",
            "це неправильний рядок",
            "Випічка;Круасан;abc",
            "Випічка;Круасан;45"
        });
        ListLogger logger = new ListLogger();

        List<MenuItem> menu = new FileMenuRepository(path, logger).Load();

        Assert.Equal(2, menu.Count);
        Assert.Contains(logger.Messages, m => m.StartsWith("WARN"));
        File.Delete(path);
    }

    [Fact]
    public void MenuRepository_MissingFile_ThrowsMenuLoadException()
    {
        string path = Path.Combine(Path.GetTempPath(), "no_such_menu_file.txt");

        Assert.Throws<MenuLoadException>(() => new FileMenuRepository(path, new NullLogger()).Load());
    }

    [Fact]
    public void ReceiptStorage_WritesOrderToFile()
    {
        string path = Path.GetTempFileName();
        Order order = new Order(7, "Тест", new Customer(1, "Ірина"), new List<string> { "Лате" });

        new FileReceiptStorage(path, new NullLogger()).Save(order);

        Assert.Contains("#7", File.ReadAllText(path));
        File.Delete(path);
    }
}