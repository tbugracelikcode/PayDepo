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

            var newProductId = GuidGenerator.CreateGuid();

            if (existingProduct == null)
            {
                #region Top - Bottom Limit Calculation

                decimal topLimitPrice = 0;
                decimal bottomLimitPrice = 0;

                if (dto.SellerPrice <= 100)
                {
                    bottomLimitPrice = dto.SellerPrice - 10;
                    topLimitPrice = dto.SellerPrice + 10;
                }

                else if (dto.SellerPrice >= 101 && dto.SellerPrice <= 1000)
                {
                    bottomLimitPrice = dto.SellerPrice - 100;
                    topLimitPrice = dto.SellerPrice + 100;
                }

                else if (dto.SellerPrice >= 1001 && dto.SellerPrice <= 100000)
                {
                    bottomLimitPrice = dto.SellerPrice - 1000;
                    topLimitPrice = dto.SellerPrice + 1000;
                }
                else
                {
                    bottomLimitPrice = dto.SellerPrice - 10000;
                    topLimitPrice = dto.SellerPrice + 10000;
                }

                #endregion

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
                    SellerPrice = dto.SellerPrice,
                    Code = dto.ProductCode,
                    TopLimitPrice = topLimitPrice,
                    BottomLimitPrice = bottomLimitPrice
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
            return Ok(new { productId = existingProduct?.Id ?? newProductId });
        }

       
    }
}
