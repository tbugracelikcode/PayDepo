using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Dto;
using PaydepoAPI.Models.StockManagementModule;
using PaydepoAPI.Models.WarehouseManagementModule;
using PaydepoAPI.Utilities.Guids;
using PaydepoAPI.ViewModels;
using System.Text;
using System.Text.Json;

namespace PaydepoAPI.Controllers.StockManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly HttpClient _httpClient;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();

        public ProductsController(AppDbContext context)
        {
            _context = context;
            _httpClient = new HttpClient();
        }

        [HttpGet]
        public async Task<ActionResult<IEnumerable<Products>>> GetList()
        {
            return await _context.Products.ToListAsync();
        }

        [HttpGet("{id:guid}")]
        public async Task<ActionResult<Products>> Get(Guid id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound();
            return product;
        }

        [HttpPost]
        public async Task<ActionResult<Products>> Create(Products product)
        {
            product.Id = GuidGenerator.CreateGuid();
            _context.Products.Add(product);
            await _context.SaveChangesAsync();
            return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
        }

        [HttpPut("{id:guid}")]
        public async Task<IActionResult> Update(Guid id, Products product)
        {
            if (id != product.Id) return BadRequest();
            _context.Entry(product).State = EntityState.Modified;

            try { await _context.SaveChangesAsync(); }
            catch (DbUpdateConcurrencyException)
            {
                if (!_context.Products.Any(e => e.Id == id)) return NotFound();
                else throw;
            }

            return NoContent();
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound();

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        [HttpGet("{id:guid}/stock")]
        public async Task<ActionResult<ProductWithStockViewModel>> GetWithStockQuantity(Guid id, [FromQuery] string regionCode = "B")
        {
            var product = await _context.Products
                .Where(p => p.Id == id)
                .Select(p => new ProductWithStockViewModel
                {
                    Id = p.Id,
                    Code = p.Code,
                    Name = p.Name,
                    ProductModel = p.ProductModel,
                    Description_ = p.Description_,
                    ImagePath_ = p.ImagePath_,
                    SellerPrice = p.SellerPrice,
                    Stock = _context.GrandTotalStockMovements.Where(s => s.ProductId == p.Id).Sum(s => s.Quantity),
                    RegionalStock = (from sm in _context.GrandTotalStockMovements
                                     join w in _context.Warehouses on sm.WarehouseId equals w.Id
                                     where sm.ProductId == p.Id && w.Code == regionCode && !w.IsPrivate
                                     select sm.Quantity).Sum(),
                    MainStock = (from sm in _context.GrandTotalStockMovements
                                 join w in _context.Warehouses on sm.WarehouseId equals w.Id
                                 where sm.ProductId == p.Id && w.Code != regionCode && !w.IsPrivate
                                 select sm.Quantity).Sum(),
                    ProductCategoryName = _context.ProductCategories.Where(c => c.Id == p.ProductCategoryId).Select(c => c.Name).FirstOrDefault(),
                    ProductGroupName = _context.ProductGroups.Where(g => g.Id == p.ProductGroupId).Select(g => g.Name).FirstOrDefault(),
                    SubProductGroupName = _context.SubProductGroups.Where(sg => sg.Id == p.SubProductGroupId).Select(sg => sg.Name).FirstOrDefault()
                }).FirstOrDefaultAsync();

            if (product == null) return NotFound();
            return Ok(product);
        }

        [HttpPost("add-or-update")]
        public async Task<IActionResult> AddOrUpdateProduct([FromBody] AddOrUpdateProductDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.ProductName))
                return BadRequest("Eksik ürün bilgisi.");

            var existingProduct = !dto.IsNewProduct && dto.ExistingProductId != null
                ? await _context.Products.FirstOrDefaultAsync(p => p.Id == dto.ExistingProductId)
                : await _context.Products.FirstOrDefaultAsync(p => p.Name.ToLower() == dto.ProductName.ToLower());

            if (existingProduct == null)
            {
                // Yeni ürün oluşturuluyor
                var newProductId = Guid.NewGuid();

                // Geçici imagePath geldiyse taşıma işlemi yapılacak
                string finalImagePath = null;

                if (!string.IsNullOrEmpty(dto.ImagePath) && dto.ImagePath.StartsWith("temp/"))
                {
                    var sourcePath = Path.Combine("wwwroot", "global", "images", dto.ImagePath); // örn: temp/abc.jpg
                    var productFolder = Path.Combine("wwwroot", "global", "images", newProductId.ToString());
                    var destPath = Path.Combine(productFolder, "image.jpg");

                    try
                    {
                        if (!Directory.Exists(productFolder))
                            Directory.CreateDirectory(productFolder);

                        System.IO.File.Move(sourcePath, destPath);
                        finalImagePath = $"{newProductId}/image.jpg";
                    }
                    catch (Exception ex)
                    {
                        return BadRequest($"Görsel taşıma hatası: {ex.Message}");
                    }
                }

                var newProduct = new Products
                {
                    Id = newProductId,
                    Name = dto.ProductName,
                    BrandId = dto.BrandId,
                    ProductModel = dto.ProductModel,
                    ProductCategoryId = dto.ProductCategoryId,
                    ProductGroupId = dto.ProductGroupId,
                    SubProductGroupId = dto.SubProductGroupId,
                    Description_ = dto.Description,
                    ImagePath_ = string.IsNullOrEmpty(finalImagePath) ? null : $"/global/images/products/{newProductId}/{Path.GetFileName(finalImagePath)}",
                    SellerPrice = dto.SellerPrice,
                    Code = dto.ProductCode
                };

                await _context.Products.AddAsync(newProduct);

                var newStock = new GrandTotalStockMovements
                {
                    Id = Guid.NewGuid(),
                    ProductId = newProductId,
                    ProductCategoryId = dto.ProductCategoryId,
                    ProductGroupId = dto.ProductGroupId,
                    WarehouseId = dto.LocalWarehouseId,
                    Quantity = dto.Quantity
                };

                await _context.GrandTotalStockMovements.AddAsync(newStock);
            }
            else
            {
                if (!string.IsNullOrEmpty(dto.ImagePath) && dto.ImagePath.StartsWith("/global/images/products/"))
                {
                    existingProduct.ImagePath_ = dto.ImagePath;
                    _context.Products.Update(existingProduct);
                }


                var stock = await _context.GrandTotalStockMovements
                    .FirstOrDefaultAsync(s => s.ProductId == existingProduct.Id && s.WarehouseId == dto.LocalWarehouseId);

                var currentQuantity = stock?.Quantity ?? 0;
                var totalQuantity = currentQuantity + dto.Quantity;
                var currentPrice = existingProduct.SellerPrice;
                var averagePrice = ((currentPrice * currentQuantity) + (dto.SellerPrice * dto.Quantity)) / totalQuantity;

                existingProduct.SellerPrice = averagePrice;
                _context.Products.Update(existingProduct);

                if (stock != null)
                {
                    stock.Quantity = totalQuantity;
                    _context.GrandTotalStockMovements.Update(stock);
                }
                else
                {
                    var newStock = new GrandTotalStockMovements
                    {
                        Id = Guid.NewGuid(),
                        ProductId = existingProduct.Id,
                        ProductCategoryId = existingProduct.ProductCategoryId,
                        ProductGroupId = existingProduct.ProductGroupId,
                        WarehouseId = dto.LocalWarehouseId,
                        Quantity = dto.Quantity
                    };
                    await _context.GrandTotalStockMovements.AddAsync(newStock);
                }
            }

            await _context.SaveChangesAsync();
            return Ok(new { success = true });
        }


        [HttpGet("ai-image")]
        public async Task<IActionResult> GetAIImagePrompt([FromQuery] string productName)
        {
            if (string.IsNullOrWhiteSpace(productName))
                return BadRequest("Ürün adı gereklidir.");

            var prompt = $"'{productName}' adlı teknoloji ürününe uygun bir görseli aramak için Google görsellerde kullanılabilecek kısa bir açıklama cümlesi öner.";

            var requestBody = new
            {
                model = "gpt-3.5-turbo",
                messages = new[]
                {
                    new { role = "system", content = "Sen bir görsel arama önerisi motorusun." },
                    new { role = "user", content = prompt }
                }
            };

            var content = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");
            _httpClient.DefaultRequestHeaders.Clear();
            _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {Environment.GetEnvironmentVariable("OPENAI_API_KEY")}");

            var response = await _httpClient.PostAsync("https://api.openai.com/v1/chat/completions", content);
            if (!response.IsSuccessStatusCode)
                return StatusCode((int)response.StatusCode, "AI cevabı alınamadı.");

            var json = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);
            var msg = doc.RootElement.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString();

            return Ok(new { prompt = msg });
        }

        [HttpGet("ai-category")]
        public async Task<IActionResult> GetAICategoryGroupSuggestion([FromQuery] string productName)
        {
            if (string.IsNullOrWhiteSpace(productName))
                return BadRequest("Ürün adı gereklidir.");

            var prompt = $$"""
'{{productName}}' adlı ürün için kategori, grup ve alt grup isimlerini JSON formatında şu yapıyla öner: 
{ 
  "categoryName": "...", 
  "groupName": "...", 
  "subGroupName": "..." 
}
""";


            var requestBody = new
            {
                model = "gpt-3.5-turbo",
                messages = new[]
                {
                    new { role = "system", content = "Sen bir e-ticaret veri sınıflayıcısısın." },
                    new { role = "user", content = prompt }
                }
            };

            var content = new StringContent(JsonSerializer.Serialize(requestBody), Encoding.UTF8, "application/json");
            _httpClient.DefaultRequestHeaders.Clear();
            _httpClient.DefaultRequestHeaders.Add("Authorization", $"Bearer {Environment.GetEnvironmentVariable("OPENAI_API_KEY")}");

            var response = await _httpClient.PostAsync("https://api.openai.com/v1/chat/completions", content);
            if (!response.IsSuccessStatusCode)
                return StatusCode((int)response.StatusCode, "AI cevabı alınamadı.");

            var json = await response.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);
            var msg = doc.RootElement.GetProperty("choices")[0].GetProperty("message").GetProperty("content").GetString();

            try
            {
                var nameBased = JsonSerializer.Deserialize<JsonElement>(msg);
                var categoryName = nameBased.GetProperty("categoryName").GetString();
                var groupName = nameBased.GetProperty("groupName").GetString();
                var subGroupName = nameBased.GetProperty("subGroupName").GetString();

                var categoryId = await _context.ProductCategories.Where(x => x.Name == categoryName).Select(x => x.Id).FirstOrDefaultAsync();
                var groupId = await _context.ProductGroups.Where(x => x.Name == groupName).Select(x => x.Id).FirstOrDefaultAsync();
                var subGroupId = await _context.SubProductGroups.Where(x => x.Name == subGroupName).Select(x => x.Id).FirstOrDefaultAsync();

                return Ok(new
                {
                    categoryId,
                    groupId,
                    subGroupId
                });
            }
            catch
            {
                return BadRequest("AI yanıtı çözümlenemedi.");
            }


            return Ok(new { suggestion = msg });
        }
    }
}
