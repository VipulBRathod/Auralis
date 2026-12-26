export class AppError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function validationError(message, details) {
  return new AppError(400, "VALIDATION_ERROR", message, details);
}

export function authenticationError(message = "Authentication required") {
  return new AppError(401, "AUTHENTICATION_REQUIRED", message);
}

export function invalidCredentialsError() {
  return new AppError(401, "INVALID_CREDENTIALS", "Invalid email or password");
}

export function conflictError(code, message) {
  return new AppError(409, code, message);
}
