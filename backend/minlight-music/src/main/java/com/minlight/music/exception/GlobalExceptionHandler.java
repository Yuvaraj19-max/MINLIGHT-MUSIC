package com.minlight.music.exception;

import com.minlight.music.dto.ApiResponse;
import jakarta.validation.ConstraintViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.LinkedHashMap;
import java.util.Map;

@RestControllerAdvice
public class GlobalExceptionHandler {
    private ResponseEntity<ApiResponse<Map<String, String>>> error(HttpStatus status, String message, Map<String, String> details) {
        return ResponseEntity.status(status).body(ApiResponse.failure(message, details));
    }
    @ExceptionHandler(EmailAlreadyExistsException.class)
    public ResponseEntity<ApiResponse<Map<String,String>>> email(EmailAlreadyExistsException ex) { return error(HttpStatus.CONFLICT, ex.getMessage(), Map.of()); }
    @ExceptionHandler(InvalidCredentialsException.class)
    public ResponseEntity<ApiResponse<Map<String,String>>> credentials(InvalidCredentialsException ex) { return error(HttpStatus.UNAUTHORIZED, ex.getMessage(), Map.of()); }
    @ExceptionHandler(AccountDisabledException.class)
    public ResponseEntity<ApiResponse<Map<String,String>>> disabled(AccountDisabledException ex) { return error(HttpStatus.FORBIDDEN, ex.getMessage(), Map.of()); }
    @ExceptionHandler(PasswordMismatchException.class)
    public ResponseEntity<ApiResponse<Map<String,String>>> password(PasswordMismatchException ex) { return error(HttpStatus.BAD_REQUEST, ex.getMessage(), Map.of()); }
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Map<String,String>>> illegal(IllegalArgumentException ex) { return error(HttpStatus.BAD_REQUEST, ex.getMessage(), Map.of()); }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Map<String,String>>> validation(MethodArgumentNotValidException ex) {
        Map<String,String> fields = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(e -> fields.put(e.getField(), e.getDefaultMessage()));
        return error(HttpStatus.BAD_REQUEST, "Validation failed", fields);
    }
    @ExceptionHandler({ConstraintViolationException.class, MethodArgumentTypeMismatchException.class, MissingServletRequestParameterException.class})
    public ResponseEntity<ApiResponse<Map<String,String>>> badParameters(Exception ex) { return error(HttpStatus.BAD_REQUEST, "Invalid request parameter", Map.of("reason", ex.getMessage())); }
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Map<String,String>>> unexpected(Exception ex) { return error(HttpStatus.INTERNAL_SERVER_ERROR, "An unexpected error occurred", Map.of()); }
}
