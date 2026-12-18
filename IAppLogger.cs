using System;
using System.IO;

// Інтерфейс логера: решта коду залежить від нього, а не від конкретного класу
public interface IAppLogger
{
    void Info(string message);
    void Warning(string message);
    void Error(string message, Exception ex = null);
}

// Пише лог у файл
public class FileLogger : IAppLogger
{
    private readonly string _path;
    private readonly object _lock = new object();

    public FileLogger(string path)
    {
        _path = path;
    }

    public void Info(string message) => Write("INFO", message);
    public void Warning(string message) => Write("WARN", message);

    public void Error(string message, Exception ex = null)
    {
        Write("ERROR", ex == null ? message : $"{message} | {ex.GetType().Name}: {ex.Message}");
    }

    private void Write(string level, string message)
    {
        try
        {
            lock (_lock)
            {
                File.AppendAllText(_path,
                    $"{DateTime.Now:yyyy-MM-dd HH:mm:ss} [{level}] {message}{Environment.NewLine}");
            }
        }
        catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
        {
            // Помилка логера не повинна зупиняти програму
            Console.WriteLine($"[!] Не вдалося записати лог: {ex.Message}");
        }
    }
}

// Логер-«пустушка» (для тестів)
public class NullLogger : IAppLogger
{
    public void Info(string message) { }
    public void Warning(string message) { }
    public void Error(string message, Exception ex = null) { }
}
