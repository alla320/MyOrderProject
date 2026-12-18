public abstract class Employee : Person 
{
    public abstract string Position { get; }
    public int OrdersDone { get; private set; }
    
    protected Employee(string name) : base(name)
    {
    }

    public void RegisterDone()
    {
        OrdersDone++;
    }

    public virtual string GetBadge()
    {
        return $"{Position}: {Name}";
    }
}
 public override string GetInfo()
    {
        return GetBadge();
    }
}

public class Barista : Employee
{
    public override string Position => "Бариста";

    public Barista(string name) : base(name)
    {
    }
}
