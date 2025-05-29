using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Models.StockManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.StockManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class BrandsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public BrandsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Brands>>> GetList()
        {
            return await _context.Brands.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<Brands>> Get(Guid id)
        {
            var Brand = await _context.Brands.FindAsync(id);
            if (Brand == null) return NotFound();
            return Brand;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<Brands>> Create(Brands Brand)
        {
            Brand.Id = GuidGenerator.CreateGuid();
            _context.Brands.Add(Brand);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = Brand.Id }, Brand);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, Brands Brand)
        {
            if (id != Brand.Id) return BadRequest();

            _context.Entry(Brand).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Brands.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var Brand = await _context.Brands.FindAsync(id);
            if (Brand == null) return NotFound();

            _context.Brands.Remove(Brand);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
