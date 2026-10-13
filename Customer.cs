public class Customer
{
    public int Id { get; set; }
    public string Name { get; set; }
    public int OrdersCount { get; set; } 
    public int TotalSpent { get; set; }  

    public Customer(int id, string name)
    {
        Id = id;
        Name = name;
    }

    public string GetCardInfo()
    {
        return $"Клієнт [ID: {Id}] на ім'я {Name}";
    }

    public string GetStats()
    {
        return $"{Name}: замовлень {OrdersCount}, витрачено {TotalSpent} грн";
    }


    public bool IsRegular()
    {
        return OrdersCount >= 1;
    }
}