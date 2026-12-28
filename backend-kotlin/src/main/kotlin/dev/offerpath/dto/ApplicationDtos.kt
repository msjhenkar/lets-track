package dev.offerpath.dto

import dev.offerpath.enums.ApplicationStatus
import jakarta.validation.constraints.Size
import java.time.LocalDateTime

data class ApplicationRequest(
    @field:Size(max = 100) val company: String? = null,
    @field:Size(max = 225) val jobTitle: String? = null,
    @field:Size(max = 100) val location: String? = null,
    @field:Size(max = 500) val jobUrl: String? = null,
    @field:Size(max = 100) val source: String? = null,
    val jobDescription: String? = null,
    val status: ApplicationStatus? = null
)

data class ApplicationResponse(
    val id: Int,
    val company: String,
    val jobTitle: String,
    val location: String,
    val jobUrl: String,
    val source: String?,
    val jobDescription: String?,
    val status: ApplicationStatus,
    val dateApplied: LocalDateTime?,
    val updatedAt: LocalDateTime?
)
