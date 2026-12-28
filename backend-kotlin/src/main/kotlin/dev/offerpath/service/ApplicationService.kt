package dev.offerpath.service

import dev.offerpath.dto.ApplicationRequest
import dev.offerpath.dto.ApplicationResponse
import dev.offerpath.entity.Application
import dev.offerpath.exception.ApiError
import dev.offerpath.repository.ApplicationRepository
import dev.offerpath.repository.UserRepository
import jakarta.persistence.EntityManager
import org.springframework.stereotype.Service
import org.springframework.transaction.annotation.Transactional

@Service
@Transactional(readOnly = true)
open class ApplicationService(
    private val jobs: ApplicationRepository,
    private val users: UserRepository,
    private val em: EntityManager
) {
    open fun list(owner: Int, title: String?): List<ApplicationResponse> {
        val rows = if (title == null) jobs.findAllByUserIdOrderById(owner)
                   else jobs.findAllByUserIdAndJobTitleOrderById(owner, title)
        return rows.map { it.response() }
    }

    private fun owned(owner: Int, id: Int) = jobs.findByIdAndUserId(id, owner)
        ?: throw ApiError(404, "Application not found")

    open fun get(owner: Int, id: Int) = owned(owner, id).response()

    @Transactional
    open fun create(owner: Int, body: ApplicationRequest): ApplicationResponse {
        val job = Application()
        job.user = users.getReferenceById(owner)
        job.assign(body, full = true)
        jobs.saveAndFlush(job)
        em.refresh(job) // Read MySQL's date_applied default.
        return job.response()
    }

    @Transactional
    open fun update(owner: Int, id: Int, body: ApplicationRequest, full: Boolean): ApplicationResponse {
        val job = owned(owner, id)
        job.assign(body, full)
        jobs.flush()
        return job.response()
    }

    @Transactional
    open fun delete(owner: Int, id: Int) = jobs.delete(owned(owner, id))

    private fun Application.assign(body: ApplicationRequest, full: Boolean) {
        if (full && listOf(body.company, body.jobTitle, body.location, body.jobUrl,
                body.source, body.jobDescription, body.status).any { it == null }) {
            throw ApiError(422, "All application fields are required")
        }
        body.company?.let { company = it }
        body.jobTitle?.let { jobTitle = it }
        body.location?.let { location = it }
        body.jobUrl?.let { jobUrl = it }
        body.source?.let { source = it }
        body.jobDescription?.let { jobDescription = it }
        body.status?.let { status = it }
    }

    private fun Application.response() = ApplicationResponse(
        requireNotNull(id), company, jobTitle, location, jobUrl, source, jobDescription,
        status, dateApplied, updatedAt
    )
}
