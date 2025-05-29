using Microsoft.AspNetCore.Mvc;
using PaydepoAPI.Data;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Models.StockManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.StockManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductGroupsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public ProductGroupsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ProductGroups>>> GetList()
        {
            return await _context.ProductGroups.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ProductGroups>> Get(Guid id)
        {
            var ProductGroup = await _context.ProductGroups.FindAsync(id);
            if (ProductGroup == null) return NotFound();
            return ProductGroup;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<ProductGroups>> Create(ProductGroups ProductGroup)
        {
            ProductGroup.Id = GuidGenerator.CreateGuid();
            _context.ProductGroups.Add(ProductGroup);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = ProductGroup.Id }, ProductGroup);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, ProductGroups ProductGroup)
        {
            if (id != ProductGroup.Id) return BadRequest();

            _context.Entry(ProductGroup).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.ProductGroups.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var ProductGroup = await _context.ProductGroups.FindAsync(id);
            if (ProductGroup == null) return NotFound();

            _context.ProductGroups.Remove(ProductGroup);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
