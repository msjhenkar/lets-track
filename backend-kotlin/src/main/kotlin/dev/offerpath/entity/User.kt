package dev.offerpath.entity

import jakarta.persistence.*
import java.time.LocalDateTime

@Entity
@Table(name = "users")
open class User(
    @Column(nullable = false, length = 100)
    open var name: String = "",
    @Column(nullable = false, unique = true, length = 100)
    open var email: String = "",
    @Column(name = "hashed_password", nullable = false)
    open var hashedPassword: String = ""
) {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    open var id: Int? = null

    @Column(name = "create_at", insertable = false, updatable = false)
    open var createdAt: LocalDateTime? = null
}
