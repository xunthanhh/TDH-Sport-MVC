using Microsoft.AspNetCore.Mvc;

namespace TdhSport.Mvc.Controllers;

public class GymController : Controller
{
    public IActionResult Index() => View();
}
