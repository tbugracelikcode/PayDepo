using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Models.WarehouseManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.WarehouseManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class ByDateStockMovementsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public ByDateStockMovementsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ByDateStockMovements>>> GetList()
        {
            return await _context.ByDateStockMovements.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<ByDateStockMovements>> Get(Guid id)
        {
            var ByDateStockMovement = await _context.ByDateStockMovements.FindAsync(id);
            if (ByDateStockMovement == null) return NotFound();
            return ByDateStockMovement;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<ByDateStockMovements>> Create(ByDateStockMovements ByDateStockMovement)
        {
            ByDateStockMovement.Id = GuidGenerator.CreateGuid();
            _context.ByDateStockMovements.Add(ByDateStockMovement);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = ByDateStockMovement.Id }, ByDateStockMovement);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, ByDateStockMovements ByDateStockMovement)
        {
            if (id != ByDateStockMovement.Id) return BadRequest();

            _context.Entry(ByDateStockMovement).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.ByDateStockMovements.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var ByDateStockMovement = await _context.ByDateStockMovements.FindAsync(id);
            if (ByDateStockMovement == null) return NotFound();

            _context.ByDateStockMovements.Remove(ByDateStockMovement);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
