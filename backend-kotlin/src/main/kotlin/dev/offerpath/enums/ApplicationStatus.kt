package dev.offerpath.enums

import com.fasterxml.jackson.annotation.JsonValue

enum class ApplicationStatus(@get:JsonValue val label: String) {
    APPLIED("Applied"), SCREENING("Screening"), INTERVIEW("Interview"),
    OFFER("Offer"), REJECTED("Rejected"), WITHDRAWN("Withdrawn")
}
