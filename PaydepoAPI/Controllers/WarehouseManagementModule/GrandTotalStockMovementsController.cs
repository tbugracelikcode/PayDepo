using Microsoft.AspNetCore.Mvc;
using PaydepoAPI.Data;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Models.WarehouseManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.WarehouseManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class GrandTotalStockMovementsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public GrandTotalStockMovementsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<GrandTotalStockMovements>>> GetList()
        {
            return await _context.GrandTotalStockMovements
                .Include(g => g.Warehouse)
                .Where(g => g.Warehouse != null && g.Warehouse.IsPrivate == false)
                .ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<GrandTotalStockMovements>> Get(Guid id)
        {
            var GrandTotalStockMovement = await _context.GrandTotalStockMovements.FindAsync(id);
            if (GrandTotalStockMovement == null) return NotFound();
            return GrandTotalStockMovement;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<GrandTotalStockMovements>> Create(GrandTotalStockMovements GrandTotalStockMovement)
        {
            GrandTotalStockMovement.Id = GuidGenerator.CreateGuid();
            _context.GrandTotalStockMovements.Add(GrandTotalStockMovement);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = GrandTotalStockMovement.Id }, GrandTotalStockMovement);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, GrandTotalStockMovements GrandTotalStockMovement)
        {
            if (id != GrandTotalStockMovement.Id) return BadRequest();

            _context.Entry(GrandTotalStockMovement).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.GrandTotalStockMovements.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var GrandTotalStockMovement = await _context.GrandTotalStockMovements.FindAsync(id);
            if (GrandTotalStockMovement == null) return NotFound();

            _context.GrandTotalStockMovements.Remove(GrandTotalStockMovement);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // GET TOTAL STOCK QUANTITY
        [HttpGet("TotalQuantity")]
        public async Task<ActionResult<decimal>> GetTotalQuantity()
        {
            var total = await _context.GrandTotalStockMovements.SumAsync(g => g.Quantity);
            return Ok(total);
        }

    }
}
