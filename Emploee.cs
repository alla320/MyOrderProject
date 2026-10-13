public class Employee
{
    public string Name { get; set; }
    public string Position { get; set; }
    public int OrdersDone { get; set; }

    public Employee(string name, string position)
    {
        Name = name;
        Position = position;
    }

    public string GetBadge()
    {
        return $"{Position}: {Name}";
    }
}