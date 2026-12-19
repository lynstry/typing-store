export type FieldErrors = Record<string, string[]>

/** status 0 means the backend was not reached at all (not configured, network error, timeout). */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fieldErrors: FieldErrors = {},
    options?: { cause?: unknown }
  ) {
    super(message, options)
    this.name = "ApiError"
  }

  get isUnavailable() {
    return this.status === 0 || this.status >= 500
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
