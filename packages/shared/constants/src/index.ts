export const HTTP_STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

export const ERROR_MESSAGES = {
  UNAUTHORIZED: 'Unauthorized',
  FORBIDDEN: 'Forbidden',
  NOT_FOUND: 'Not Found',
  INVALID_INPUT: 'Invalid input',
  INTERNAL_ERROR: 'Internal server error',
} as const;

export const JWT_CONSTANTS = {
  BEARER_PREFIX: 'Bearer ',
  AUTH_HEADER: 'Authorization',
} as const;
