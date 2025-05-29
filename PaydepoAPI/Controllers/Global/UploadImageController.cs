using Microsoft.AspNetCore.Mvc;
using PaydepoAPI.Dto;

namespace PaydepoAPI.Controllers.Global
{
    [ApiController]
    [Route("api/[controller]")]
    public class UploadImageController : ControllerBase
    {
        // 1. UploadImageController.cs

        [HttpPost]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadImage(
            [FromForm] UploadImageDto dto,
            [FromQuery] Guid? productId
        )
        {
            if (dto.File == null || dto.File.Length == 0)
                return BadRequest("Dosya seçilmedi.");

            string relativePath;

            if (productId.HasValue)
            {
                var productFolder = Path.Combine("wwwroot", "global", "images", "products", productId.ToString());
                if (!Directory.Exists(productFolder))
                    Directory.CreateDirectory(productFolder);

                // Klasördeki tüm önceki görselleri sil
                foreach (var file in Directory.GetFiles(productFolder))
                {
                    System.IO.File.Delete(file);
                }

                var fileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.File.FileName)}";
                var fullPath = Path.Combine(productFolder, fileName);

                using (var stream = new FileStream(fullPath, FileMode.Create))
                {
                    await dto.File.CopyToAsync(stream);
                }

                relativePath = $"/global/images/products/{productId}/{fileName}";
                return Ok(new { fileName = relativePath });
            }
            else
            {
                var tempFolder = Path.Combine("wwwroot", "global", "images", "temp");
                if (!Directory.Exists(tempFolder))
                    Directory.CreateDirectory(tempFolder);

                var uniqueFileName = $"{Guid.NewGuid()}{Path.GetExtension(dto.File.FileName)}";
                var fullPath = Path.Combine(tempFolder, uniqueFileName);

                using (var stream = new FileStream(fullPath, FileMode.Create))
                {
                    await dto.File.CopyToAsync(stream);
                }

                relativePath = $"/global/images/temp/{uniqueFileName}";
                return Ok(new { fileName = relativePath });
            }
        }

    }
}
