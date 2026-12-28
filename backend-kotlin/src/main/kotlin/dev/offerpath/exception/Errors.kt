package dev.offerpath.exception

import org.springframework.http.ResponseEntity
import org.springframework.http.converter.HttpMessageNotReadableException
import org.springframework.web.bind.MethodArgumentNotValidException
import org.springframework.web.bind.annotation.*
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException

class ApiError(val code: Int, val detail: String) : RuntimeException(detail)

@RestControllerAdvice
class Errors {
    @ExceptionHandler(ApiError::class)
    fun error(e: ApiError) = ResponseEntity.status(e.code).body(mapOf("detail" to e.detail))

    @ExceptionHandler(MethodArgumentNotValidException::class, HttpMessageNotReadableException::class,
        MethodArgumentTypeMismatchException::class)
    fun invalid() = error(ApiError(422, "Invalid request"))
}
