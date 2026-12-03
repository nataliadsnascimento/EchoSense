package com.echosense.exception;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

  @ExceptionHandler(ResourceNotFoundException.class)
  public ResponseEntity<StandardError> resourceNotFound(
      ResourceNotFoundException e, HttpServletRequest request) {
    return montarResposta(HttpStatus.NOT_FOUND, "Resource not found", e.getMessage(), request);
  }

  @ExceptionHandler(ConflictException.class)
  public ResponseEntity<StandardError> conflict(
      ConflictException e, HttpServletRequest request) {
    return montarResposta(HttpStatus.CONFLICT, "Conflict", e.getMessage(), request);
  }

  @ExceptionHandler(BadCredentialsException.class)
  public ResponseEntity<StandardError> badCredentials(
      BadCredentialsException e, HttpServletRequest request) {
    return montarResposta(HttpStatus.UNAUTHORIZED, "Unauthorized", "E-mail ou senha inválidos", request);
  }

  @ExceptionHandler(MethodArgumentNotValidException.class)
  public ResponseEntity<StandardError> validation(
      MethodArgumentNotValidException e, HttpServletRequest request) {
    String mensagem = e.getBindingResult().getFieldErrors().stream()
        .map(f -> f.getField() + ": " + f.getDefaultMessage())
        .collect(Collectors.joining("; "));
    return montarResposta(HttpStatus.BAD_REQUEST, "Validation error", mensagem, request);
  }

  @ExceptionHandler(ResponseStatusException.class)
  public ResponseEntity<StandardError> responseStatus(
      ResponseStatusException e, HttpServletRequest request) {
    HttpStatus status = HttpStatus.valueOf(e.getStatusCode().value());
    String mensagem = e.getReason() != null ? e.getReason() : status.getReasonPhrase();
    return montarResposta(status, status.getReasonPhrase(), mensagem, request);
  }

  private ResponseEntity<StandardError> montarResposta(
      HttpStatus status, String erro, String mensagem, HttpServletRequest request) {
    StandardError error = new StandardError(
        Instant.now(), status.value(), erro, mensagem, request.getRequestURI());
    return ResponseEntity.status(status).body(error);
  }
}
