package dev.offerpath.controller

import org.springframework.stereotype.Controller
import org.springframework.web.bind.annotation.GetMapping

@Controller
class TrackerController {
    @GetMapping("/tracker", "/tracker/")
    fun tracker() = "redirect:/tracker/index.html"
}
