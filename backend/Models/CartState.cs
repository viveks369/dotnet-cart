namespace backend.Models
{
    public class AddToCartRequest
    {
        public string ProductName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int Quantity { get; set; } = 1;
    }

    public class UpdateQuantityRequest
    {
        public string ProductName { get; set; } = string.Empty;
        public int Quantity { get; set; }
    }

    public class ApplyDiscountRequest
    {
        public decimal Discount { get; set; } = 0; 
    }
}
