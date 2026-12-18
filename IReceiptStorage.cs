using System;
using System.IO;

public interface IReceiptStorage
{
    void Save(Order order);
}

public class FileReceiptStorage : IReceiptStorage
{
    private readonly string _path;
    private readonly IAppLogger _logger;

    public FileReceiptStorage(string path, IAppLogger logger)
    {
        _path = path;
        _logger = logger;
    }

    public void Save(Order order)
    {
        try
        {
            string line = $"{DateTime.Now:yyyy-MM-dd HH:mm:ss} | #{order.Id} | {order.Customer.Name} | " +
                          $"{string.Join(", ", order.Items)} | разом {order.Total} | " +
                          $"знижка {order.Discount} | до сплати {order.FinalSum} | бариста {order.BaristaName}";
            File.AppendAllText(_path, line + Environment.NewLine);
            _logger.Info($"Чек замовлення #{order.Id} записано у файл.");
        }
        catch (Exception ex) when (ex is IOException || ex is UnauthorizedAccessException)
        {
            _logger.Error($"Не вдалося записати чек замовлення #{order.Id}", ex);
        }
    }
}
