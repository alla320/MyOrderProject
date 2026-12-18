using System;
using System.Collections.Generic;

public class Order
{
 private readonly List<string> _items;
    
    public int Id { get; private set; }
    public string Name { get; private set; }
    public Customer Customer { get; private set; }
    public bool IsTakeaway { get; private set; }
    public bool IsPaid { get; private set; }

    public IReadOnlyList<string> Items => _items;
    
    public int Total { get; private set; }       
    public int Discount { get; private set; }    
    public int FinalSum => Total - Discount;
    public string BaristaName { get; private set; }

    public Order(int id, string name, Customer customer, List<string> items, bool isTakeaway = true)
    {
        Id = id;
        Name = name;
        Customer = customer ?? throw new ArgumentNullException(nameof(customer));
        _items = new List<string>(items);
        IsTakeaway = isTakeaway;
        IsPaid = false;
        BaristaName = "-";
    }

    public void ApplyPricing(int total, int discount)
    {
        Total = total;
        Discount = discount;
    }

    public void AssignBarista(string name)
    {
        BaristaName = name;
    }

    public void MarkPaid()
    {
        IsPaid = true;
    }

    public string GetSummary()
    {
        string type = IsTakeaway ? "з собою" : "в закладі";
        return $"Замовлення #{Id} ({Name}, {type}) для клієнта {Customer.Name}";
    }
}
