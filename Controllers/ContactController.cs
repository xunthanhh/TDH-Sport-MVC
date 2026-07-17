using Microsoft.AspNetCore.Mvc;
using TdhSport.Mvc.Models;

namespace TdhSport.Mvc.Controllers;

public class ContactController : Controller
{
    public IActionResult Index() => View();

    [HttpPost]
    [ValidateAntiForgeryToken]
    public IActionResult Index(ContactViewModel model)
    {
        if (!ModelState.IsValid) return View(model);
        // TODO: save to _db.ContactMessages
        TempData["ContactSuccess"] = true;
        return RedirectToAction(nameof(Index));
    }
}
