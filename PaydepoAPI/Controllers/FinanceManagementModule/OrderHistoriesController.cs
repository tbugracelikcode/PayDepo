using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Models.FinanceManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.FinanceManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrderHistoriesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public OrderHistoriesController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<OrderHistories>>> GetList()
        {
            return await _context.OrderHistories.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<OrderHistories>> Get(Guid id)
        {
            var currency = await _context.OrderHistories.FindAsync(id);
            if (currency == null) return NotFound();
            return currency;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<OrderHistories>> Create(OrderHistories currency)
        {
            currency.Id = GuidGenerator.CreateGuid();
            _context.OrderHistories.Add(currency);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = currency.Id }, currency);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, OrderHistories currency)
        {
            if (id != currency.Id) return BadRequest();

            _context.Entry(currency).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.OrderHistories.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var currency = await _context.OrderHistories.FindAsync(id);
            if (currency == null) return NotFound();

            _context.OrderHistories.Remove(currency);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        //BULK INSERT
        [HttpPost("bulk-insert")]
        public async Task<IActionResult> BulkInsert([FromBody] List<OrderHistories> orders)
        {
            foreach (var order in orders)
            {
                order.Id = GuidGenerator.CreateGuid();
            }

            _context.OrderHistories.AddRange(orders);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
