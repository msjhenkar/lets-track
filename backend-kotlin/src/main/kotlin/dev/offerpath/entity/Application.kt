package dev.offerpath.entity

import dev.offerpath.enums.ApplicationStatus
import jakarta.persistence.*
import org.hibernate.annotations.DynamicUpdate
import org.hibernate.annotations.SourceType
import org.hibernate.annotations.UpdateTimestamp
import java.time.LocalDateTime

@Entity
@DynamicUpdate
@Table(name = "applications")
open class Application {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    open var id: Int? = null

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, updatable = false)
    open lateinit var user: User

    @Column(nullable = false, length = 100)
    open var company = ""

    @Column(name = "job_title", nullable = false, length = 225)
    open var jobTitle = ""

    @Column(nullable = false, length = 100)
    open var location = ""

    @Column(name = "job_url", nullable = false, length = 500)
    open var jobUrl = ""

    @Column(length = 100)
    open var source: String? = null

    @Column(name = "job_description", columnDefinition = "TEXT")
    open var jobDescription: String? = null

    @Column(columnDefinition = "TEXT")
    open var notes: String? = null

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    open lateinit var status: ApplicationStatus

    @Column(name = "date_applied", insertable = false, updatable = false)
    open var dateApplied: LocalDateTime? = null

    @UpdateTimestamp(source = SourceType.DB)
    @Column(name = "updated_at")
    open var updatedAt: LocalDateTime? = null
}
