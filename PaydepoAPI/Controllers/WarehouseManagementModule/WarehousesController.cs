using Microsoft.AspNetCore.Mvc;
using PaydepoAPI.Data;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Models.WarehouseManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.WarehouseManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class WarehousesController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public WarehousesController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Warehouses>>> GetList()
        {
            return await _context.Warehouses.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<Warehouses>> Get(Guid id)
        {
            var Warehouse = await _context.Warehouses.FindAsync(id);
            if (Warehouse == null) return NotFound();
            return Warehouse;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<Warehouses>> Create(Warehouses Warehouse)
        {
            Warehouse.Id = GuidGenerator.CreateGuid();
            _context.Warehouses.Add(Warehouse);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = Warehouse.Id }, Warehouse);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, Warehouses Warehouse)
        {
            if (id != Warehouse.Id) return BadRequest();

            _context.Entry(Warehouse).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Warehouses.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var Warehouse = await _context.Warehouses.FindAsync(id);
            if (Warehouse == null) return NotFound();

            _context.Warehouses.Remove(Warehouse);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
