using Microsoft.AspNetCore.Mvc;

namespace TdhSport.Mvc.Controllers;

public class FootballController : Controller
{
    public IActionResult Index() => View();
}
