using backend.Models;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CartController : ControllerBase
    {
        private static List<CartItem> _cart = new List<CartItem>();
        private static decimal _appliedDiscount = 0;

        [HttpGet]
        public IActionResult GetCart()
        {
            var totalItems = _cart.Sum(item => item.Quantity);
            var subtotal = _cart.Sum(item => item.SubTotal);
            var tax = 0m; 
            var total = subtotal - _appliedDiscount;

            return Ok(new
            {
                items = _cart,
                summary = new
                {
                    totalItems,
                    subtotal,
                    tax,
                    discount = _appliedDiscount,
                    total = Math.Max(total, 0) 
                }
            });
        }

        [HttpPost("add")]
        public IActionResult AddToCart([FromBody] AddToCartRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.ProductName) || request.Price <= 0 || request.Quantity <= 0)
                return BadRequest("Invalid product data.");

            var existing = _cart.FirstOrDefault(p => p.ProductName.Equals(request.ProductName, StringComparison.OrdinalIgnoreCase));
            if (existing != null)
            {
                existing.Quantity += request.Quantity;
            }
            else
            {
                _cart.Add(new CartItem
                {
                    ProductName = request.ProductName,
                    Price = request.Price,
                    Quantity = request.Quantity
                });
            }

            return Ok(new { message = "Item added to cart." });
        }

        [HttpPut("update")]
        public IActionResult UpdateQuantity([FromBody] UpdateQuantityRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.ProductName) || request.Quantity < 0)
                return BadRequest("Invalid update data.");

            if (request.Quantity == 0)
            {
                _cart.RemoveAll(p => p.ProductName.Equals(request.ProductName, StringComparison.OrdinalIgnoreCase));
                return Ok(new { message = "Item removed." });
            }

            var item = _cart.FirstOrDefault(p => p.ProductName.Equals(request.ProductName, StringComparison.OrdinalIgnoreCase));
            if (item == null)
                return NotFound("Item not in cart.");

            item.Quantity = request.Quantity;
            return Ok(new { message = "Quantity updated." });
        }

        [HttpDelete("remove/{productName}")]
        public IActionResult RemoveFromCart(string productName)
        {
            var removed = _cart.RemoveAll(p => p.ProductName.Equals(productName, StringComparison.OrdinalIgnoreCase));
            if (removed == 0)
                return NotFound("Item not found in cart.");
            return Ok(new { message = "Item removed." });
        }

        [HttpPost("discount")]
        public IActionResult ApplyDiscount([FromBody] ApplyDiscountRequest request)
        {
            if (request.Discount < 0)
                return BadRequest("Discount cannot be negative.");

            _appliedDiscount = request.Discount;
            return Ok(new { message = "Discount applied.", discount = _appliedDiscount });
        }

        [HttpPost("bill")]
        public IActionResult GenerateBill()
        {
            if (!_cart.Any())
                return BadRequest("Cart is empty.");

            var totalItems = _cart.Sum(i => i.Quantity);
            var subtotal = _cart.Sum(i => i.SubTotal);
            var tax = 0m;
            var total = Math.Max(subtotal - _appliedDiscount, 0);

            var bill = new
            {
                invoiceNumber = Guid.NewGuid().ToString("N")[..8].ToUpper(),
                issueDate = DateTime.Now,
                items = _cart.Select(i => new { i.ProductName, i.Price, i.Quantity, i.SubTotal }).ToList(),
                summary = new
                {
                    totalItems,
                    subtotal,
                    tax,
                    discount = _appliedDiscount,
                    total
                }
            };

            return Ok(bill);
        }

        [HttpPost("clear")]
        public IActionResult ClearCart()
        {
            _cart.Clear();
            _appliedDiscount = 0;
            return Ok(new { message = "Cart cleared." });
        }
    }
}
