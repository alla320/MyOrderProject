using System.Collections.Generic;

public class Order
{
    public int Id { get; set; }
    public string Name { get; set; }
    public Customer Customer { get; set; }
    public List<string> Items { get; set; }
    public bool IsTakeaway { get; set; }
    public bool IsPaid { get; set; }

    public int Total { get; set; }       
    public int Discount { get; set; }    
    public int FinalSum { get; set; }   
    public string BaristaName { get; set; }

    public Order(int id, string name, Customer customer, List<string> items, bool isTakeaway = true)
    {
        Id = id;
        Name = name;
        Customer = customer;
        Items = items;
        IsTakeaway = isTakeaway;
        IsPaid = false;
        BaristaName = "-";
    }

    public string GetSummary()
    {
        string type = IsTakeaway ? "з собою" : "в закладі";
        return $"Замовлення #{Id} ({Name}, {type}) для клієнта {Customer.Name}";
    }
}