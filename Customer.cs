public class Customer : Person
{
    public int Id { get; private set; }
    public int OrdersCount { get; private set; } 
    public int TotalSpent { get; private set; }  

    public Customer(int id, string name) : base(name)
    {
        Id = id;
    }
    public override string GetInfo()
    {
        return GetCardInfo();
    }

    public string GetCardInfo()
    {
        return $"Клієнт [ID: {Id}] на ім'я {Name}";
    }

    public string GetStats()
    {
        return $"{Name}: замовлень {OrdersCount}, витрачено {TotalSpent} грн";
    }
    
    public void RegisterPurchase(int amount)  
    {
        if (amount < 0)
            throw new ArgumentException("Сума покупки не може бути від'ємною.");
        OrdersCount++;
        TotalSpent += amount;
    }

    public bool IsRegular()
    {
        return OrdersCount >= 1;
    }
}