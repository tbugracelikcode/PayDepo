using Microsoft.AspNetCore.Mvc;
using PaydepoAPI.Data;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Models.StockManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.StockManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductCategoriesController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public ProductCategoriesController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductCategories>>> GetList()
        {
            return await _context.ProductCategories.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ProductCategories>> Get(Guid id)
        {
            var ProductCategorie = await _context.ProductCategories.FindAsync(id);
            if (ProductCategorie == null) return NotFound();
            return ProductCategorie;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<ProductCategories>> Create(ProductCategories ProductCategorie)
        {
            ProductCategorie.Id = GuidGenerator.CreateGuid();
            _context.ProductCategories.Add(ProductCategorie);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = ProductCategorie.Id }, ProductCategorie);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, ProductCategories ProductCategorie)
        {
            if (id != ProductCategorie.Id) return BadRequest();

            _context.Entry(ProductCategorie).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.ProductCategories.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var ProductCategorie = await _context.ProductCategories.FindAsync(id);
            if (ProductCategorie == null) return NotFound();

            _context.ProductCategories.Remove(ProductCategorie);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
