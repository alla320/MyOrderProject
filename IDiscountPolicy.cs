public interface IDiscountPolicy
{
    int Calculate(Customer customer, int sum);
}

public class RegularCustomerDiscount : IDiscountPolicy
{
    public int Calculate(Customer customer, int sum)
    {
        return customer.IsRegular() ? sum * 10 / 100 : 0;
    }
}