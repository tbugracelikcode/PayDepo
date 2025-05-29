using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PaydepoAPI.Data;

namespace PaydepoAPI.Controllers.Global;

[Route("api/[controller]")]
[ApiController]
public class SearchController : ControllerBase
{
    private readonly AppDbContext _context;

    public SearchController(AppDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<IActionResult> GetSearchItems()
    {
        var categories = await _context.ProductCategories
            .Select(c => new
            {
                type = "category",
                id = c.Id,
                name = c.Name,
                breadcrumb = c.Name
            }).ToListAsync();

        var groups = await (from g in _context.ProductGroups
                            join c in _context.ProductCategories on g.ProductCategoryId equals c.Id
                            select new
                            {
                                type = "group",
                                id = g.Id,
                                name = g.Name,
                                breadcrumb = c.Name + " > " + g.Name
                            }).ToListAsync();

        var subGroups = await (from sg in _context.SubProductGroups
                               join g in _context.ProductGroups on sg.ProductGroupId equals g.Id
                               join c in _context.ProductCategories on g.ProductCategoryId equals c.Id
                               select new
                               {
                                   type = "subgroup",
                                   id = sg.Id,
                                   name = sg.Name,
                                   breadcrumb = c.Name + " > " + g.Name + " > " + sg.Name
                               }).ToListAsync();

        var products = await (from p in _context.Products
                              join sg in _context.SubProductGroups on p.SubProductGroupId equals sg.Id
                              join g in _context.ProductGroups on sg.ProductGroupId equals g.Id
                              join c in _context.ProductCategories on g.ProductCategoryId equals c.Id
                              select new
                              {
                                  type = "product",
                                  id = p.Id,
                                  name = p.Name,
                                  code = p.Code,
                                  breadcrumb = c.Name + " > " + g.Name + " > " + sg.Name,
                                  imagePath_ = p.ImagePath_,
                                  sellerPrice = p.SellerPrice,

                              }).ToListAsync();

        var result = categories.Cast<object>()
            .Concat(groups)
            .Concat(subGroups)
            .Concat(products)
            .ToList();

        return Ok(result);
    }

}
