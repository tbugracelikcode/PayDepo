using Microsoft.AspNetCore.Mvc;
using PaydepoAPI.Data;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Models.FinanceManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.FinanceManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class CurrentAccountCardsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();
        public CurrentAccountCardsController(AppDbContext context)
        {
            _context = context;
        }

        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CurrentAccountCards>>> GetList()
        {
            return await _context.CurrentAccountCards.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<CurrentAccountCards>> Get(Guid id)
        {
            var CurrentAccountCard = await _context.CurrentAccountCards.FindAsync(id);
            if (CurrentAccountCard == null) return NotFound();
            return CurrentAccountCard;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<CurrentAccountCards>> Create(CurrentAccountCards CurrentAccountCard)
        {
            #region User Local Warehouse Setting Process

            var westCities = new[]
    {
        "İzmir", "Muğla", "Manisa", "Aydın", "Balıkesir", "Çanakkale", "Bursa",
  "Kütahya", "Uşak", "Afyonkarahisar", "Tekirdağ", "Edirne", "Kırklareli", "Yalova",
  "İstanbul", "Kocaeli", "Sakarya", "Bilecik",
    };

            var eastCities = new[]
            {
        "Van", "Ağrı", "Iğdır", "Bitlis", "Hakkari", "Erzurum", "Erzincan",
  "Kars", "Ardahan", "Muş", "Bingöl", "Tunceli", "Elazığ", "Malatya",
  "Şanlıurfa", "Diyarbakır", "Mardin", "Batman", "Siirt", "Şırnak", "Adıyaman",
    };

            var northCities = new[]
            {
       "Trabzon", "Rize", "Giresun", "Ordu", "Samsun", "Sinop", "Zonguldak",
  "Bartın", "Karabük", "Amasya", "Tokat", "Bayburt", "Gümüşhane", "Çorum",
  "Kastamonu", "Artvin", "Bolu", "Düzce",
    };

            var southCities = new[]
            {
        "Adana", "Mersin", "Hatay", "Kahramanmaraş", "Osmaniye", "Gaziantep", "Kilis",
  "Nevşehir", "Niğde", "Aksaray", "Karaman", "Konya", "Kayseri",
  "Ankara", "Kırıkkale", "Yozgat", "Kırşehir", "Sivas", "Eskişehir", "Çankırı",
    };

            string regionCode = "B";

            if (eastCities.Contains(CurrentAccountCard.City))
                regionCode = "D";
            else if (northCities.Contains(CurrentAccountCard.City))
                regionCode = "K";
            else if (southCities.Contains(CurrentAccountCard.City))
                regionCode = "G";

            var warehouse = await _context.Warehouses
       .Where(w => w.Code == regionCode && w.IsPrivate == false)
       .FirstOrDefaultAsync();

            if (warehouse != null)
            {
                CurrentAccountCard.LocalWarehouseId = warehouse.Id;
            }

            #endregion

            CurrentAccountCard.Id = GuidGenerator.CreateGuid();
            CurrentAccountCard.IsSalesPurchasePermitted = false;

            _context.CurrentAccountCards.Add(CurrentAccountCard);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = CurrentAccountCard.Id }, CurrentAccountCard);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, CurrentAccountCards CurrentAccountCard)
        {
            if (id != CurrentAccountCard.Id) return BadRequest();

            _context.Entry(CurrentAccountCard).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.CurrentAccountCards.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var CurrentAccountCard = await _context.CurrentAccountCards.FindAsync(id);
            if (CurrentAccountCard == null) return NotFound();

            _context.CurrentAccountCards.Remove(CurrentAccountCard);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // Kullanıcı adı veya e-posta mevcut mu kontrolü
        [HttpGet("check-duplicate")]
        public async Task<IActionResult> CheckDuplicate([FromQuery] string userName, [FromQuery] string email)
        {
            var isDuplicate = await _context.CurrentAccountCards
                .AnyAsync(c => c.UserName == userName || c.EMail == email);

            return Ok(new { exists = isDuplicate });
        }

    }
}
