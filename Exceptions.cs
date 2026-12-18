using System;

public class CoffeeShopException : Exception
{
    public CoffeeShopException(string message) : base(message) { }
    public CoffeeShopException(string message, Exception inner) : base(message, inner) { }
}

public class MenuLoadException : CoffeeShopException
{
    public MenuLoadException(string message, Exception inner = null) : base(message, inner) { }
}

public class InvalidOrderException : CoffeeShopException
{
    public InvalidOrderException(string message) : base(message) { }
}using System;

// Обробка помилок: власні типи винятків
public class CoffeeShopException : Exception
{
    public CoffeeShopException(string message) : base(message) { }
    public CoffeeShopException(string message, Exception inner) : base(message, inner) { }
}

public class MenuLoadException : CoffeeShopException
{
    public MenuLoadException(string message, Exception inner = null) : base(message, inner) { }
}

public class InvalidOrderException : CoffeeShopException
{
    public InvalidOrderException(string message) : base(message) { }
}
