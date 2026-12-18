using System;
using System.IO;

public interface IAppLogger
{
    void Info(string message);
    void Warning(string message);
    void Error(string message, Exception ex = null);
}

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
            Console.WriteLine($"[!] Не вдалося записати лог: {ex.Message}");
        }
    }
}

public class NullLogger : IAppLogger
{
    public void Info(string message) { }
    public void Warning(string message) { }
    public void Error(string message, Exception ex = null) { }
}
