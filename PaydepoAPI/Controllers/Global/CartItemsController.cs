using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Dto;
using PaydepoAPI.Models.FinanceManagementModule;
using PaydepoAPI.Models.Global;
using PaydepoAPI.Models.WarehouseManagementModule;
using PaydepoAPI.Utilities.Guids;
using System.Text.Json;

namespace PaydepoAPI.Controllers.Global
{
    [Route("api/[controller]")]
    [ApiController]
    public class CartItemsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CartItemsController(AppDbContext context)
        {
            _context = context;
        }

        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        [HttpGet("{userId}")]
        public async Task<IActionResult> GetUserCart(Guid userId)
        {
            var cartItems = await _context.CartItems
                .Include(c => c.Product)
                .Where(c => c.UserId == userId)
                .ToListAsync();

            return Ok(cartItems);
        }

        [HttpPost]
        public async Task<IActionResult> AddToCart([FromBody] AddtoCartRequestDto request)
        {
            var existing = await _context.CartItems
                .FirstOrDefaultAsync(c => c.UserId == request.UserId && c.ProductId == request.ProductId);

            if (existing != null)
            {
                existing.Quantity += request.Quantity;
                _context.CartItems.Update(existing);
            }
            else
            {
                var newItem = new CartItems
                {
                    Id = GuidGenerator.CreateGuid(),
                    UserId = request.UserId,
                    ProductId = request.ProductId,
                    Quantity = request.Quantity
                };
                await _context.CartItems.AddAsync(newItem);
            }

            await _context.SaveChangesAsync();
            return Ok(new { success = true });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateQuantity(Guid id, [FromBody] int quantity)
        {
            var cartItem = await _context.CartItems.FindAsync(id);
            if (cartItem == null) return NotFound();

            cartItem.Quantity = quantity;
            await _context.SaveChangesAsync();

            return Ok(cartItem);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> RemoveFromCart(Guid id)
        {
            var cartItem = await _context.CartItems.FindAsync(id);
            if (cartItem == null) return NotFound();

            _context.CartItems.Remove(cartItem);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpDelete("clear/{userId}")]
        public async Task<IActionResult> ClearCart(Guid userId)
        {
            var items = await _context.CartItems.Where(c => c.UserId == userId).ToListAsync();
            _context.CartItems.RemoveRange(items);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        public class PurchaseRequest
        {
            public Guid UserId { get; set; }
            public Guid? LocalWarehouseId { get; set; }
            public List<AddtoCartRequestDto> Items { get; set; } = new();
        }




        [HttpPost("purchase")]
        public async Task<IActionResult> Purchase([FromBody] PurchaseRequest request)
        {
            if (request == null || request.UserId == Guid.Empty || request.LocalWarehouseId == null)
                return BadRequest("Kullanıcı bilgileri eksik veya geçersiz.");

            var userId = request.UserId;
            var localWarehouseId = request.LocalWarehouseId.Value;
            var purchaseItems = request.Items;

            var excludedWarehouseIds = await _context.Warehouses
                .Where(w => w.IsPrivate)
                .Select(w => w.Id)
                .ToListAsync();

            var outOfStockItems = new List<string>();

            foreach (var item in purchaseItems)
            {
                var productStocks = await _context.GrandTotalStockMovements
                    .Where(s =>
                        s.ProductId == item.ProductId &&
                        s.Quantity > 0 &&
                        !excludedWarehouseIds.Contains(s.WarehouseId))
                    .ToListAsync();

                var totalAvailable = productStocks.Sum(s => s.Quantity);
                if (totalAvailable < item.Quantity)
                {
                    var product = await _context.Products.FindAsync(item.ProductId);
                    outOfStockItems.Add(product?.Name ?? "Bilinmeyen Ürün");
                    continue;
                }

                var orderedStocks = productStocks
                    .OrderByDescending(s => s.WarehouseId == localWarehouseId) // önce local depo
                    .ThenBy(s => s.WarehouseId) // sonra diğer kamu depoları
                    .ToList();

                var remaining = item.Quantity;
                foreach (var stock in orderedStocks)
                {
                    if (remaining <= 0) break;

                    if (stock.Quantity >= remaining)
                    {
                        stock.Quantity -= remaining;
                        remaining = 0;
                    }
                    else
                    {
                        remaining -= (int)stock.Quantity;
                        stock.Quantity = 0;
                    }

                    _context.Entry(stock).State = EntityState.Modified;
                }
            }

            if (outOfStockItems.Any())
            {
                return Conflict(new { message = "Bazı ürünler stokta kalmadı.", outOfStockItems });
            }

            await _context.SaveChangesAsync();
            return Ok(new { success = true });
        }


    }
}
