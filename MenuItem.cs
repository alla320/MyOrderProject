using System;

public abstract class MenuItem   
{
    private int _price;

    public string Name { get; private set; }

    public int Price
    {
        get => _price;
        private set   
        {
            if (value <= 0)
                throw new ArgumentException("Ціна має бути більшою за 0.");
            _price = value;
        }
    }

    public abstract string Category { get; }

    protected MenuItem(string name, int price)
    {
        Name = name;
        Price = price;
    }

    public virtual string GetDescription()  
    {
        return $"{Name,-10} {Price,4} грн  ({Category})";
    }
}

public class CoffeeDrink : MenuItem  
{
    public override string Category => "Кава";

    public CoffeeDrink(string name, int price) : base(name, price)
    {
    }

    public override string GetDescription()
    {
        return base.GetDescription() + " ☕";
    }
}

public class Pastry : MenuItem
{
    public override string Category => "Випічка";

    public Pastry(string name, int price) : base(name, price)
    {
    }
}