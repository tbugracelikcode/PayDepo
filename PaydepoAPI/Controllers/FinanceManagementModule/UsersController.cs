using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Models.FinanceManagementModule;
using PaydepoAPI.Utilities.Guids;

namespace PaydepoAPI.Controllers.FinanceManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;

        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();
        public UsersController(AppDbContext context)
        {
            _context = context;
        }
        // GETLIST
        [HttpGet]
        public async Task<ActionResult<IEnumerable<Users>>> GetList()
        {
            return await _context.Users.ToListAsync();
        }

        // SELECT
        [HttpGet("{id:guid}")]
        public async Task<ActionResult<Users>> Get(Guid id)
        {
            var User = await _context.Users.FindAsync(id);
            if (User == null) return NotFound();
            return User;
        }

        // INSERT
        [HttpPost]
        public async Task<ActionResult<Users>> Create(Users User)
        {
            #region User Local Warehouse Setting Process

            var westCities = new[]
    {
        "İzmir", "Muğla", "Manisa", "Aydın", "Balıkesir", "Çanakkale", "Bursa",
  "Kütahya", "Uşak", "Afyonkarahisar", "Tekirdağ", "Edirne", "Kırklareli", "Yalova",
  "İstanbul", "Kocaeli", "Sakarya", "Bilecik","Denizli",
    };

            var eastCities = new[]
            {
        "Van", "Ağrı", "Iğdır", "Bitlis", "Hakkari", "Erzurum", "Erzincan",
  "Kars", "Ardahan", "Muş", "Bingöl", "Tunceli", "Elazığ", "Malatya",
  "Şanlıurfa", "Diyarbakır", "Mardin", "Batman", "Siirt", "Şırnak", "Adıyaman",
    "Gaziantep", "Kilis"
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
  "Ankara", "Kırıkkale", "Yozgat", "Kırşehir", "Sivas", "Eskişehir", "Çankırı","Antalya", "Burdur", "Isparta",
    };

            string regionCode = "B";

            if (eastCities.Contains(User.City))
                regionCode = "D";
            else if (northCities.Contains(User.City))
                regionCode = "K";
            else if (southCities.Contains(User.City))
                regionCode = "G";

            var warehouse = await _context.Warehouses
       .Where(w => w.Code == regionCode && w.IsPrivate == false)
       .FirstOrDefaultAsync();

            if (warehouse != null)
            {
                User.LocalWarehouseId = warehouse.Id;
            }

            #endregion

            User.Id = GuidGenerator.CreateGuid();

            _context.Users.Add(User);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = User.Id }, User);
        }

        // UPDATE
        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, Users User)
        {
            if (id != User.Id) return BadRequest();

            _context.Entry(User).State = EntityState.Modified;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Users.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        // DELETE
        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var User = await _context.Users.FindAsync(id);
            if (User == null) return NotFound();

            _context.Users.Remove(User);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // Kullanıcı adı veya email eşleşme kontrolü
        [HttpGet("check-duplicate")]
        public async Task<IActionResult> CheckDuplicate([FromQuery] string userName, [FromQuery] string email)
        {
            var isDuplicate = await _context.Users.AnyAsync(u => u.UserName == userName || u.EMail == email);
            return Ok(new { exists = isDuplicate });
        }

    }
}
