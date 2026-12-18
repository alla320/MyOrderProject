using System;
using System.Collections.Generic;
using System.IO;

public interface IMenuRepository
{
    List<MenuItem> Load();
}

public class FileMenuRepository : IMenuRepository
{
    private readonly string _path;
    private readonly IAppLogger _logger;

    public FileMenuRepository(string path, IAppLogger logger)
    {
        _path = path;
        _logger = logger;
    }

    public List<MenuItem> Load()
    {
        List<MenuItem> result = new List<MenuItem>();
        try
        {
            string[] lines = File.ReadAllLines(_path);
            for (int i = 0; i < lines.Length; i++)
            {
                if (string.IsNullOrWhiteSpace(lines[i]))
                    continue;

                try
                {
                    result.Add(ParseLine(lines[i]));
                }
                catch (Exception ex) when (ex is FormatException || ex is ArgumentException)
                {
                    _logger.Warning($"Меню, рядок {i + 1} пропущено: {ex.Message}");
                }
            }
        }
        catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
        {
            _logger.Error($"Не вдалося прочитати файл меню '{_path}'", ex);
            throw new MenuLoadException($"Не вдалося прочитати файл меню '{_path}'.", ex);
        }

        _logger.Info($"Меню завантажено: {result.Count} позицій.");
        return result;
    }

    private static MenuItem ParseLine(string line)
    {
        string[] parts = line.Split(';');
        if (parts.Length != 3)
            throw new FormatException("очікується формат Тип;Назва;Ціна");

        string type = parts[0].Trim().ToLower();
        string name = parts[1].Trim();
        if (!int.TryParse(parts[2].Trim(), out int price))
            throw new FormatException("ціна не є числом");

        switch (type)
        {
            case "кава": return new CoffeeDrink(name, price);
            case "випічка": return new Pastry(name, price);
            default: throw new FormatException($"невідомий тип '{parts[0].Trim()}'");
        }
    }
}