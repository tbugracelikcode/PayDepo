using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Dto;

namespace PaydepoAPI.Controllers.Global
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
        {
            // 1. Bayii kullanıcı kontrolü
            var bayiiUser = await _context.CurrentAccountCards
                .FirstOrDefaultAsync(u =>
                    ((u.UserName != null && u.UserName == request.Identifier) ||
                     (u.EMail != null && u.EMail == request.Identifier)) &&
                    u.UserPassword == request.Password
                );

            if (bayiiUser != null)
            {
                return Ok(new
                {
                    id = bayiiUser.Id,
                    name = bayiiUser.Name,
                    email = bayiiUser.EMail,
                    userName = bayiiUser.UserName,
                    type = "bayii"
                });
            }

            // 2. Normal kullanıcı kontrolü
            var normalUser = await _context.Users
                .FirstOrDefaultAsync(u =>
                    ((u.UserName != null && u.UserName == request.Identifier) ||
                     (u.EMail != null && u.EMail == request.Identifier)) &&
                    u.UserPassword == request.Password
                );

            if (normalUser != null)
            {
                return Ok(new
                {
                    id = normalUser.Id,
                    name = normalUser.Name + " " + normalUser.SurName,
                    email = normalUser.EMail,
                    userName = normalUser.UserName,
                    type = "user"
                });
            }

            return Unauthorized(new { message = "Geçersiz kullanıcı adı veya şifre." });
        }


    }
}
