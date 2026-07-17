using Microsoft.AspNetCore.Mvc;

namespace TdhSport.Mvc.Controllers;

public class HomeController : Controller
{
    public IActionResult Index() => View();
    public IActionResult Error() => View();
}
