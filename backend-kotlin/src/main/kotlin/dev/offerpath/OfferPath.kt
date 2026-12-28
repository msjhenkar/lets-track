package dev.offerpath

import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication

@SpringBootApplication(proxyBeanMethods = false)
class OfferPath

fun main(args: Array<String>) {
    runApplication<OfferPath>(*args)
}
