package dev.offerpath.controller

import dev.offerpath.dto.*
import dev.offerpath.service.AuthService
import dev.offerpath.service.ApplicationService
import jakarta.servlet.http.HttpServletRequest
import jakarta.validation.Valid
import org.springframework.web.bind.annotation.*

@RestController
@RequestMapping("/applications")
class ApplicationController(private val jobs: ApplicationService, private val auth: AuthService,
                            private val request: HttpServletRequest) {
    private fun owner() = auth.current(request.getHeader("Authorization")).id

    @PostMapping
    fun create(@Valid @RequestBody body: ApplicationRequest) = jobs.create(owner(), body)

    @GetMapping
    fun list(@RequestParam("job_title") title: String?) = jobs.list(owner(), title)

    @GetMapping("/{id}")
    fun get(@PathVariable id: Int) = jobs.get(owner(), id)

    @PutMapping("/{id}")
    fun replace(@PathVariable id: Int, @Valid @RequestBody body: ApplicationRequest) =
        jobs.update(owner(), id, body, full = true)

    @PatchMapping("/{id}")
    fun patch(@PathVariable id: Int, @Valid @RequestBody body: ApplicationRequest) =
        jobs.update(owner(), id, body, full = false)

    @DeleteMapping("/{id}")
    fun delete(@PathVariable id: Int): Map<String, String> {
        jobs.delete(owner(), id)
        return mapOf("message" to "Application deleted successfully")
    }
}
