using Microsoft.AspNetCore.Mvc;
using TdhSport.Mvc.Models;

namespace TdhSport.Mvc.Controllers;

public class AccountController : Controller
{
    public IActionResult Login() => View();

    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult Login(LoginViewModel model)
    {
        if (!ModelState.IsValid) return View(model);
        // TODO: authenticate against _db.Users
        return RedirectToAction("Index", "Home");
    }
}
