using Microsoft.AspNetCore.Mvc;
using TdhSport.Mvc.Data;

namespace TdhSport.Mvc.Controllers;

public class ProductsController : Controller
{
    private readonly TdhDbContext _db;
    public ProductsController(TdhDbContext db) => _db = db;

    public IActionResult Index() => View();
}
