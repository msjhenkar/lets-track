package dev.offerpath.repository

import dev.offerpath.entity.Application
import org.springframework.data.jpa.repository.JpaRepository

interface ApplicationRepository : JpaRepository<Application, Int> {
    fun findByIdAndUserId(id: Int, userId: Int): Application?
    fun findAllByUserIdOrderById(userId: Int): List<Application>
    fun findAllByUserIdAndJobTitleOrderById(userId: Int, jobTitle: String): List<Application>
}
