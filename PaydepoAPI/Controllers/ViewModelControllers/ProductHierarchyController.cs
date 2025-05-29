using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;
using PaydepoAPI.ViewModels;

namespace PaydepoAPI.Controllers.ViewModelControllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductHierarchyController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProductHierarchyController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<ActionResult<List<ProductCategoryViewModel>>> GetHierarchy()
        {
            var categories = await _context.ProductCategories
                .Select(pc => new ProductCategoryViewModel
                {
                    Id = pc.Id,
                    Code = pc.Code,
                    Name = pc.Name,
                    ProductGroups = _context.ProductGroups
                        .Where(pg => pg.ProductCategoryId == pc.Id)
                        .Select(pg => new ProductGroupViewModel
                        {
                            Id = pg.Id,
                            Code = pg.Code,
                            Name = pg.Name,
                            SubProductGroups = _context.SubProductGroups
                                .Where(spg => spg.ProductGroupId == pg.Id)
                                .Select(spg => new SubProductGroupViewModel
                                {
                                    Id = spg.Id,
                                    Name = spg.Name,
                                    Code = spg.Code,
                                    Products = _context.Products
                                        .Where(p => p.SubProductGroupId == spg.Id)
                                        .Select(p => new ProductViewModel
                                        {
                                            Id = p.Id,
                                            Code = p.Code,
                                            Name = p.Name,
                                            ImagePath_ = p.ImagePath_,
                                            SellerPrice = p.SellerPrice,
                                            Stock = _context.GrandTotalStockMovements
                                           .Where(g => g.ProductId == p.Id)
                                           .Sum(g => g.Quantity)
                                        }).ToList()
                                }).ToList()
                        }).ToList()
                }).ToListAsync();

            return Ok(categories);
        }
    }
}
