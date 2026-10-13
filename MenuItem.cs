public class MenuItem
{
    public string Name { get; set; }
    public int Price { get; set; }
    public string Category { get; set; }

    public MenuItem(string name, int price, string category)
    {
        Name = name;
        Price = price;
        Category = category;
    }
}