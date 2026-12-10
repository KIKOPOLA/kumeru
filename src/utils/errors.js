// Expected failures (validation, conflicts, not found) that are safe to show to users.
export class ServiceError extends Error {
  constructor(message, { status = 400, fieldErrors } = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export const isUniqueViolation = (error) => error?.code === "P2002";
export const isNotFound = (error) => error?.code === "P2025";
