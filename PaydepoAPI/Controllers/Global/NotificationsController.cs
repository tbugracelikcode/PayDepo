using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Models.Global;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.FinanceManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class NotificationsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public NotificationsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Notifications>>> GetList()
        {
            return await _context.Notifications.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<Notifications>> Get(Guid id)
        {
            var currency = await _context.Notifications.FindAsync(id);
            if (currency == null) return NotFound();
            return currency;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<Notifications>> Create(Notifications currency)
        {
            currency.Id = GuidGenerator.CreateGuid();
            _context.Notifications.Add(currency);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = currency.Id }, currency);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, Notifications currency)
        {
            if (id != currency.Id) return BadRequest();

            _context.Entry(currency).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Notifications.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var currency = await _context.Notifications.FindAsync(id);
            if (currency == null) return NotFound();

            _context.Notifications.Remove(currency);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
