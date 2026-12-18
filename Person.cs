using System;

public abstract class Person  
{
    private string _name;

    public string Name
    {
        get => _name;
        protected set  
        {
            if (string.IsNullOrWhiteSpace(value))
                throw new ArgumentException("Ім'я не може бути порожнім.");
            _name = value.Trim();
        }
    }

    protected Person(string name)
    {
        Name = name;
    }

    public abstract string GetInfo();  
}