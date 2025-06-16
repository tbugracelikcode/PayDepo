using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Models.FinanceManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.FinanceManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class AddressesController : ControllerBase
    {
        private readonly AppDbContext _context;

        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public AddressesController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Addresses>>> GetList()
        {
            return await _context.Addresses.ToListAsync();
        }

        // GET
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<Addresses>> Get(Guid id)
        {
            var address = await _context.Addresses.FindAsync(id);
            if (address == null) return NotFound();
            return address;
        }

        // GET BY USER
        [HttpGet("user/{userId:guid}")]
        public async Task<ActionResult<IEnumerable<Addresses>>> GetByUserId(Guid userId)
        {
            return await _context.Addresses
                .Where(a => a.UserId == userId)
                .ToListAsync();
        }

        // GET BY CURRENT ACCOUNT
        [HttpGet("currentaccount/{cardId:guid}")]
        public async Task<ActionResult<IEnumerable<Addresses>>> GetByCurrentAccountId(Guid cardId)
        {
            return await _context.Addresses
                .Where(a => a.CurrentAccountCardId == cardId)
                .ToListAsync();
        }

        // CREATE
        [HttpPost]
        public async Task<ActionResult<Addresses>> Create(Addresses address)
        {
            address.Id = GuidGenerator.CreateGuid();
            _context.Addresses.Add(address);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = address.Id }, address);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, Addresses address)
        {
            if (id != address.Id) return BadRequest();
            _context.Entry(address).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Addresses.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var address = await _context.Addresses.FindAsync(id);
            if (address == null) return NotFound();

            _context.Addresses.Remove(address);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
