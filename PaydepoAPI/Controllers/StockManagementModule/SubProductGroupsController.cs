using Microsoft.AspNetCore.Mvc;
using PaydepoAPI.Data;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Models.StockManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.StockManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class SubProductGroupsController : ControllerBase
    {
        private readonly AppDbContext _context;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public SubProductGroupsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SubProductGroups>>> GetList()
        {
            return await _context.SubProductGroups.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<SubProductGroups>> Get(Guid id)
        {
            var SubProductGroup = await _context.SubProductGroups.FindAsync(id);
            if (SubProductGroup == null) return NotFound();
            return SubProductGroup;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<SubProductGroups>> Create(SubProductGroups SubProductGroup)
        {
            SubProductGroup.Id = GuidGenerator.CreateGuid();
            _context.SubProductGroups.Add(SubProductGroup);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = SubProductGroup.Id }, SubProductGroup);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, SubProductGroups SubProductGroup)
        {
            if (id != SubProductGroup.Id) return BadRequest();

            _context.Entry(SubProductGroup).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.SubProductGroups.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var SubProductGroup = await _context.SubProductGroups.FindAsync(id);
            if (SubProductGroup == null) return NotFound();

            _context.SubProductGroups.Remove(SubProductGroup);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
