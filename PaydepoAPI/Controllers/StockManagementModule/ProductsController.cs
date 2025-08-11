using System.Globalization;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.Dto;
using PaydepoAPI.Models.StockManagementModule;
using PaydepoAPI.Models.WarehouseManagementModule;
using PaydepoAPI.Utilities.Guids;
using PaydepoAPI.ViewModels;

namespace PaydepoAPI.Controllers.StockManagementModule
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly HttpClient _httpClient;
        public IGuidGenerator GuidGenerator { get; set; } = new SequentialGuidGenerator();
        private readonly IConfiguration _configuration;

        public ProductsController(AppDbContext context, IConfiguration configuration)
        {
            _context = context;
            _httpClient = new HttpClient();
            _configuration = configuration;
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

        [HttpPatch("{id:guid}/update-image-path")]
        public async Task<IActionResult> UpdateImagePath(Guid id, [FromBody] UpdateImagePathDto dto)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound();

            product.ImagePath_ = dto.ImagePath;
            _context.Products.Update(product);
            await _context.SaveChangesAsync();

            return Ok(new { success = true });
        }

        [HttpDelete("{id:guid}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var product = await _context.Products.FindAsync(id);
            if (product == null) return NotFound();

            var productLines = await _context.ProductLines
                .Where(pl => pl.ProductId == id && !pl.IsDeleted)
                .ToListAsync();

            foreach (var line in productLines)
            {
                line.IsDeleted = true;
                _context.ProductLines.Update(line);
            }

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
                    Stock = _context.ProductLines.Where(pl => pl.ProductId == p.Id && !pl.IsDeleted).Sum(pl => pl.Quantity),
                    RegionalStock = (from pl in _context.ProductLines
                                     join w in _context.Warehouses on pl.WarehouseId equals w.Id
                                     where pl.ProductId == p.Id && w.Code == regionCode && !w.IsPrivate && !pl.IsDeleted
                                     select pl.Quantity).Sum(),
                    MainStock = (from pl in _context.ProductLines
                                 join w in _context.Warehouses on pl.WarehouseId equals w.Id
                                 where pl.ProductId == p.Id && w.Code != regionCode && !w.IsPrivate && !pl.IsDeleted
                                 select pl.Quantity).Sum(),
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

            // BRAND EKLEME

            if (dto.BrandToInsert != null)
            {
                dto.BrandToInsert.Id = GuidGenerator.CreateGuid();
                await _context.Brands.AddAsync(dto.BrandToInsert);
                await _context.SaveChangesAsync();
                dto.BrandId = dto.BrandToInsert.Id;
            }



            // CATEGORY EKLEME

            if (dto.CategoryToInsert != null)
            {
                dto.CategoryToInsert.Id = GuidGenerator.CreateGuid();
                await _context.ProductCategories.AddAsync(dto.CategoryToInsert);
                await _context.SaveChangesAsync();
                dto.ProductCategoryId = dto.CategoryToInsert.Id;
            }



            // GROUP EKLEME

            if (dto.GroupToInsert != null)
            {
                dto.GroupToInsert.Id = GuidGenerator.CreateGuid();
                dto.GroupToInsert.ProductCategoryId = dto.ProductCategoryId;
                await _context.ProductGroups.AddAsync(dto.GroupToInsert);
                await _context.SaveChangesAsync();
                dto.ProductGroupId = dto.GroupToInsert.Id;
            }



            // SUBGROUP EKLEME

            if (dto.SubGroupToInsert != null)
            {
                dto.SubGroupToInsert.Id = GuidGenerator.CreateGuid();
                dto.SubGroupToInsert.ProductGroupId = dto.ProductGroupId;
                await _context.SubProductGroups.AddAsync(dto.SubGroupToInsert);
                await _context.SaveChangesAsync();
                dto.SubProductGroupId = dto.SubGroupToInsert.Id;
            }



            // VAR OLAN ÜRÜN VAR MI?
            var existingProduct = !dto.IsNewProduct && dto.ExistingProductId != null
                ? await _context.Products.FirstOrDefaultAsync(p => p.Id == dto.ExistingProductId)
                : await _context.Products.FirstOrDefaultAsync(p => p.Name.ToLower() == dto.ProductName.ToLower());

            var newProductId = GuidGenerator.CreateGuid();
            Guid productId;

            if (existingProduct == null)
            {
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
                    ImagePath_ = null,
                    Code = dto.ProductCode,
                    TopLimitPrice = dto.TopLimitPrice,
                    BottomLimitPrice = dto.BottomLimitPrice
                };

                await _context.Products.AddAsync(newProduct);
                productId = newProductId;
            }
            else
            {
                productId = existingProduct.Id;

                // GÖRSEL GÜNCELLEME
                if (!string.IsNullOrEmpty(dto.ImagePath) && dto.ImagePath.StartsWith("/global/images/products/"))
                {
                    existingProduct.ImagePath_ = dto.ImagePath;
                    _context.Products.Update(existingProduct);
                }
            }

            // KATEGORİ VAR MI KONTROLÜ
            var category = await _context.ProductCategories.FirstOrDefaultAsync(c => c.Id == dto.ProductCategoryId);
            if (category == null)
                return BadRequest("Kategori bulunamadı.");

            // KAR ORANI HESABI
            var profitPercentage = category.ProfitPercentage;
            var sellingPrice = dto.SellerPrice + (dto.SellerPrice * profitPercentage / 100);

            // PRODUCT LINE EKLE
            var productLine = new ProductLines
            {
                Id = GuidGenerator.CreateGuid(),
                ProductId = productId,
                ProductCategoryId = dto.ProductCategoryId,
                CurrentAccountCardId = dto.CurrentAccountCardId,
                WarehouseId = dto.LocalWarehouseId,
                Quantity = dto.Quantity,
                SellerPrice = dto.SellerPrice,
                SellingPrice = sellingPrice,
                AddProductDate = DateTime.UtcNow,
                IsDeleted = false
            };

            await _context.ProductLines.AddAsync(productLine);
            await _context.SaveChangesAsync();

            return Ok(new { productId });
        }



        [HttpGet("{id:guid}/lines")]
        public async Task<IActionResult> GetProductLines(Guid id)
        {
            var lines = await _context.ProductLines
                .Where(pl => pl.ProductId == id && !pl.IsDeleted && pl.Quantity > 0)
                .OrderBy(pl => pl.SellerPrice)
                .ToListAsync();

            return Ok(lines);
        }

        [HttpPatch("/api/ProductLines/{id:guid}")]
        public async Task<IActionResult> UpdateProductLine(Guid id, [FromBody] ProductLines updated)
        {
            var existing = await _context.ProductLines.FirstOrDefaultAsync(pl => pl.Id == id);
            if (existing == null) return NotFound();

            existing.Quantity = updated.Quantity;
            existing.IsDeleted = updated.IsDeleted;

            _context.ProductLines.Update(existing);
            await _context.SaveChangesAsync();

            return Ok(existing);
        }

        [HttpGet("lines/by-user/{userId:guid}")]
        public async Task<IActionResult> GetUserProductLines(
            Guid userId,
            [FromQuery] string dateRange = "1m",
            [FromQuery] bool includeZeroQuantity = true)
        {
            var query = _context.ProductLines
                .Where(pl => pl.CurrentAccountCardId == userId);

            if (dateRange != "all")
            {
                int months = dateRange switch
                {
                    "3m" => 3,
                    "6m" => 6,
                    "1y" => 12,
                    _ => 1
                };
                var cutoff = DateTime.UtcNow.AddMonths(-months);
                query = query.Where(pl => pl.AddProductDate >= cutoff);
            }

            if (!includeZeroQuantity)
            {
                query = query.Where(pl => pl.Quantity > 0);
            }

            var result = await query
                .OrderByDescending(pl => pl.AddProductDate)
                .ToListAsync();

            return Ok(result);
        }



        #region AI Codes

        [HttpPost("analyze-product")]
        public async Task<IActionResult> AnalyzeProductWithAI([FromBody] AnalyzeProductRequestDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.ProductName))
                return BadRequest("Ürün adı boş olamaz.");

            var categories = await _context.ProductCategories.ToListAsync();
            var groups = await _context.ProductGroups.ToListAsync();
            var subGroups = await _context.SubProductGroups.ToListAsync();
            var brands = await _context.Brands.ToListAsync();

            var (realBottom, realTop, resolvedName) = await GetPriceRangeFromMarketAsync(dto.ProductName);
            Console.WriteLine($"📦 Resolved Name: {resolvedName}");

            var usedProductName = resolvedName ?? dto.ProductName;
            var prompt = BuildPrompt(usedProductName, categories, groups, subGroups, brands);

            var openAiKey = _configuration["OpenAI:ApiKey"];
            var aiData = await CallOpenAI(prompt, openAiKey);

            if (aiData == null)
                return StatusCode(500, "OpenAI'dan yanıt alınamadı.");

            var result = new AnalyzeProductResponseDto
            {
                Name = usedProductName,
                ProductModel = usedProductName,
                Description_ = $"{usedProductName} model bir teknolojik üründür.",
                BottomLimitPrice = realBottom,
                TopLimitPrice = realTop,
                GroupOfSubGroup = aiData.Value.GetProperty("groupOfSubGroup").GetString() ?? "",
                CategoryOfGroup = aiData.Value.GetProperty("categoryOfGroup").GetString() ?? ""
            };

            var toInsert = aiData.Value.GetProperty("toInsert");

            // BRAND
            var brandName = aiData.Value.GetProperty("brand").GetString();
            var brand = brands.FirstOrDefault(b => b.Name.ToLower() == brandName?.ToLower());
            if (brand != null)
            {
                result.BrandId = brand.Id;
            }
            else if (toInsert.GetProperty("brand").GetBoolean())
            {
                var newBrandId = GuidGenerator.CreateGuid();
                result.BrandToInsert = new Brands
                {
                    Id = newBrandId,
                    Name = brandName!,
                    Code = (brands.Count + 1).ToString("D3"),
                    Description_ = brandName!
                };
                result.BrandId = newBrandId;
            }

            // CATEGORY
            var categoryName = aiData.Value.GetProperty("productcategory").GetString();
            var category = categories.FirstOrDefault(c => c.Name.ToLower() == categoryName?.ToLower());
            if (category != null)
            {
                result.ProductCategoryId = category.Id;
            }
            else if (toInsert.GetProperty("productcategory").GetBoolean())
            {
                var newCategoryId = GuidGenerator.CreateGuid();
                result.CategoryToInsert = new ProductCategories
                {
                    Id = newCategoryId,
                    Name = categoryName!,
                    Code = (categories.Count + 1).ToString("D3"),
                    Description_ = categoryName!,
                    ProfitPercentage = 0
                };
                result.ProductCategoryId = newCategoryId;
            }

            // GROUP
            var groupName = aiData.Value.GetProperty("productgroup").GetString();
            var group = groups.FirstOrDefault(g => g.Name.ToLower() == groupName?.ToLower());
            if (group != null)
            {
                result.ProductGroupId = group.Id;
            }
            else if (toInsert.GetProperty("productgroup").GetBoolean())
            {
                var newGroupId = GuidGenerator.CreateGuid();
                var categoryId = result.ProductCategoryId ?? result.CategoryToInsert!.Id;
                result.GroupToInsert = new ProductGroups
                {
                    Id = newGroupId,
                    Name = groupName!,
                    Code = (groups.Count + 1).ToString("D3"),
                    Description_ = groupName!,
                    ProductCategoryId = categoryId
                };
                result.ProductGroupId = newGroupId;
            }

            // SUBGROUP
            var subGroupName = aiData.Value.GetProperty("subproductgroup").GetString();
            var subGroup = subGroups.FirstOrDefault(sg => sg.Name.ToLower() == subGroupName?.ToLower());
            if (subGroup != null)
            {
                result.SubProductGroupId = subGroup.Id;
            }
            else if (toInsert.GetProperty("subproductgroup").GetBoolean())
            {
                var newSubGroupId = GuidGenerator.CreateGuid();
                var groupId = result.ProductGroupId ?? result.GroupToInsert!.Id;
                result.SubGroupToInsert = new SubProductGroups
                {
                    Id = newSubGroupId,
                    Name = subGroupName!,
                    Code = (subGroups.Count + 1).ToString("D3"),
                    ProductGroupId = groupId,
                    GroupAbbreviation = new string(subGroupName
                        .Split(' ', StringSplitOptions.RemoveEmptyEntries)
                        .Select(w => char.ToUpper(w[0])).ToArray())
                };
                result.SubProductGroupId = newSubGroupId;
            }

            return Ok(result);
        }

        private async Task<JsonElement?> CallOpenAI(string prompt, string apiKey)
        {
            var client = new HttpClient();
            client.DefaultRequestHeaders.Add("Authorization", $"Bearer {apiKey}");
            client.DefaultRequestHeaders.Add("Accept", "application/json");

            var body = new
            {
                model = "gpt-4",
                messages = new[]
                {
            new { role = "system", content = "Sen bir ürün sınıflandırma ve tahmin uzmanısın." },
            new { role = "user", content = prompt }
        },
                temperature = 0.4
            };

            var content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");
            var response = await client.PostAsync("https://api.openai.com/v1/chat/completions", content);
            var responseString = await response.Content.ReadAsStringAsync();

            Console.WriteLine("🧠 OpenAI response:");
            Console.WriteLine(responseString);

            if (!response.IsSuccessStatusCode)
                return null;

            var doc = JsonDocument.Parse(responseString);
            var messageContent = doc.RootElement
                .GetProperty("choices")[0]
                .GetProperty("message")
                .GetProperty("content")
                .GetString();

            if (string.IsNullOrWhiteSpace(messageContent)) return null;

            var parsed = JsonDocument.Parse(messageContent);
            return parsed.RootElement;
        }

        private string BuildPrompt(string productName, List<ProductCategories> categories, List<ProductGroups> groups, List<SubProductGroups> subGroups, List<Brands> brands)
        {
            string cat = string.Join(", ", categories.Select(x => $"\"{x.Name}\""));
            string grp = string.Join(", ", groups.Select(x => $"\"{x.Name}\""));
            string sub = string.Join(", ", subGroups.Select(x => $"\"{x.Name}\""));
            string br = string.Join(", ", brands.Select(x => $"\"{x.Name}\""));

            return @$"
Sen bir ürün sınıflandırma, fiyat analiz ve güncel pazar araştırması uzmanısın.

Mevcut sistemdeki veriler:
- Kategoriler: [{cat}]
- Ürün Grupları: [{grp}]
- Alt Ürün Grupları: [{sub}]
- Markalar: [{br}]

Ürün adı: ""{productName}""

Görev:
Bu ürünün internetteki en güncel pazar fiyatlarını dikkate al. Özellikle Türkiye'deki bilinen siteler (Vatan, Hepsiburada, Trendyol, N11 gibi) temel alınarak gerçekçi fiyat aralığı belirle.

ÇIKTI:
Aşağıdaki formatta **sadece geçerli bir JSON** objesi döndür. Açıklama yazma, sadece JSON ver:

{{
  ""name"": """",
  ""productmodel"": """",
  ""description_"": """",
  ""bottomlimitprice"": """", 
  ""toplimitprice"": """",    
  ""brand"": """",
  ""productcategory"": """",
  ""productgroup"": """",
  ""subproductgroup"": """",
  ""toInsert"": {{
    ""brand"": true/false,
    ""productcategory"": true/false,
    ""productgroup"": true/false,
    ""subproductgroup"": true/false
  }},
  ""groupOfSubGroup"": ""xxx"",
  ""categoryOfGroup"": ""yyy""
}}";
        }

        private async Task<string?> TryResolveProductCodeToName(string productCode)
        {
            var apiKey = _configuration["SerpApi:ApiKey"];
            var url = $"https://serpapi.com/search.json?q={Uri.EscapeDataString(productCode)}&hl=tr&gl=tr&api_key={apiKey}&engine=google_shopping";

            using var client = new HttpClient();
            var response = await client.GetStringAsync(url);
            Console.WriteLine($"🔍 SerpAPI name resolve response for [{productCode}]:");
            Console.WriteLine(response);

            var json = JsonDocument.Parse(response);

            if (!json.RootElement.TryGetProperty("shopping_results", out var results))
                return null;

            foreach (var item in results.EnumerateArray())
            {
                var title = item.GetProperty("title").GetString();
                if (!string.IsNullOrWhiteSpace(title) && !title.ToLower().Contains("kılıf"))
                    return title;
            }

            return null;
        }

        private async Task<(decimal bottomLimit, decimal topLimit, string? resolvedName)> GetPriceRangeFromMarketAsync(string productName)
        {
            var queries = new List<string> { productName };
            string? resolvedName = null;

            if (Regex.IsMatch(productName, @"[A-Za-z]+\d+"))
            {
                resolvedName = await TryResolveProductCodeToName(productName);
                if (!string.IsNullOrWhiteSpace(resolvedName))
                    queries.Insert(0, resolvedName);
            }

            var cleanedName = productName.ToLower();
            queries.Add(Regex.Replace(cleanedName, @"\b\d+gb\b", "", RegexOptions.IgnoreCase).Trim());
            queries.Add(Regex.Replace(cleanedName, @"\b\d+tb\b", "", RegexOptions.IgnoreCase).Trim());
            queries.Add(Regex.Replace(cleanedName, @"\d+", "", RegexOptions.IgnoreCase).Trim());

            foreach (var query in queries.Distinct())
            {
                Console.WriteLine($"🔎 Searching market prices with query: {query}");

                var apiKey = _configuration["SerpApi:ApiKey"];
                var url = $"https://serpapi.com/search.json?q={Uri.EscapeDataString(query)}&hl=tr&gl=tr&api_key={apiKey}&engine=google_shopping";

                using var client = new HttpClient();
                var response = await client.GetStringAsync(url);
                Console.WriteLine($"📄 SerpAPI raw response for query [{query}]:\n{response}");

                var json = JsonDocument.Parse(response);
                if (!json.RootElement.TryGetProperty("shopping_results", out var shoppingResults))
                    continue;

                var keywords = query.ToLower()
                    .Split(new[] { ' ', '+', '-', ',', '/' }, StringSplitOptions.RemoveEmptyEntries)
                    .Where(k => k.Length > 2)
                    .ToList();

                var prices = shoppingResults
                    .EnumerateArray()
                    .Where(item =>
                    {
                        var title = item.GetProperty("title").GetString()?.ToLower() ?? "";
                        var source = item.GetProperty("source").GetString()?.ToLower() ?? "";

                        var titleMatch = keywords.All(k => title.Contains(k));
                        var validSource =
                            source.Contains("hepsiburada") || source.Contains("n11") || source.Contains("trendyol") ||
                            source.Contains("vatan") || source.Contains("teknosa") || source.Contains("akakce") ||
                            source.Contains("karebilgisayar");

                        var isAccessory = title.Contains("kılıf") || title.Contains("aksesuar");

                        return titleMatch && validSource && !isAccessory;
                    })
                    .Select(item => item.GetProperty("price").GetString())
                    .Select(priceStr => ExtractDecimal(priceStr))
                    .Where(p => p > 0)
                    .ToList();

                if (prices.Any())
                {
                    var avg = prices.Average();
                    var stdDev = Math.Sqrt(prices.Average(v => Math.Pow((double)(v - avg), 2)));
                    var filtered = prices.Where(p => Math.Abs((double)(p - avg)) <= 2 * stdDev).ToList();

                    return (filtered.Min(), filtered.Max(), resolvedName ?? query);
                }
            }

            return (0, 0, resolvedName);
        }

        private decimal ExtractDecimal(string price)
        {
            if (string.IsNullOrWhiteSpace(price)) return 0;
            var cleaned = Regex.Replace(price, @"[^\d.,]", "");
            cleaned = cleaned.Replace(".", "").Replace(",", ".").Trim();

            if (decimal.TryParse(cleaned, NumberStyles.Any, CultureInfo.InvariantCulture, out var result))
                return result;

            Console.WriteLine($"❌ Fiyat parse edilemedi: {price}");
            return 0;
        }



        #endregion


    }
}
