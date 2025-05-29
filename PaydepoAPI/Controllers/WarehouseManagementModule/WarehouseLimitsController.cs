using Microsoft.AspNetCore.Mvc;
using PaydepoAPI.Data;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Models.WarehouseManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.WarehouseManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class WarehouseLimitsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public WarehouseLimitsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<WarehouseLimits>>> GetList()
        {
            return await _context.WarehouseLimits.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<WarehouseLimits>> Get(Guid id)
        {
            var WarehouseLimit = await _context.WarehouseLimits.FindAsync(id);
            if (WarehouseLimit == null) return NotFound();
            return WarehouseLimit;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<WarehouseLimits>> Create(WarehouseLimits WarehouseLimit)
        {
            WarehouseLimit.Id = GuidGenerator.CreateGuid();
            _context.WarehouseLimits.Add(WarehouseLimit);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = WarehouseLimit.Id }, WarehouseLimit);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, WarehouseLimits WarehouseLimit)
        {
            if (id != WarehouseLimit.Id) return BadRequest();

            _context.Entry(WarehouseLimit).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.WarehouseLimits.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var WarehouseLimit = await _context.WarehouseLimits.FindAsync(id);
            if (WarehouseLimit == null) return NotFound();

            _context.WarehouseLimits.Remove(WarehouseLimit);
            await _context.SaveChangesAsync();

            return NoContent();
        }

    }
}
