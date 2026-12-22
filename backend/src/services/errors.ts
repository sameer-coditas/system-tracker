export type FieldErrors = Record<string, string>;

export class HttpError extends Error {
  constructor(readonly status: number, message: string, readonly fields?: FieldErrors, readonly extra?: Record<string, unknown>) {
    super(message);
  }
}

export const validationError = (fields: FieldErrors) => new HttpError(400, "Validation failed", fields);
export const notFound = () => new HttpError(404, "Not found");
