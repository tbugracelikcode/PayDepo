using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Models.StockManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.StockManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class SellersProductsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public SellersProductsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SellersProducts>>> GetList()
        {
            return await _context.SellersProducts.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<SellersProducts>> Get(Guid id)
        {
            var SellersProduct = await _context.SellersProducts.FindAsync(id);
            if (SellersProduct == null) return NotFound();
            return SellersProduct;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<SellersProducts>> Create(SellersProducts SellersProduct)
        {
            SellersProduct.Id = GuidGenerator.CreateGuid();
            _context.SellersProducts.Add(SellersProduct);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = SellersProduct.Id }, SellersProduct);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, SellersProducts SellersProduct)
        {
            if (id != SellersProduct.Id) return BadRequest();

            _context.Entry(SellersProduct).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.SellersProducts.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var SellersProduct = await _context.SellersProducts.FindAsync(id);
            if (SellersProduct == null) return NotFound();

            _context.SellersProducts.Remove(SellersProduct);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // ADD OR UPDATE
        [HttpPost("add-or-update")]
        public async Task<IActionResult> AddOrUpdate(SellersProducts request)
        {
            var existing = await _context.SellersProducts
                .FirstOrDefaultAsync(sp => sp.CurrentAccountCardId == request.CurrentAccountCardId && sp.ProductId == request.ProductId);

            if (existing != null)
            {
                existing.SellingQuantity += request.SellingQuantity;
                _context.SellersProducts.Update(existing);
            }
            else
            {
                request.Id = GuidGenerator.CreateGuid();
                _context.SellersProducts.Add(request);
            }

            await _context.SaveChangesAsync();
            return Ok();
        }

    }
}
