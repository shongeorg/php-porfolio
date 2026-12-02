import { HttpException, HttpStatus } from "@nestjs/common";

export type ApiErrorBody = {
  error: string;
  message: string;
  errors?: string[];
  values?: Record<string, unknown>;
};

export class ApiException extends HttpException {
  constructor(
    status: HttpStatus,
    private readonly code: string,
    message: string,
    private readonly errors?: string[],
    private readonly values?: Record<string, unknown>,
  ) {
    super(message, status);
  }

  get body(): ApiErrorBody {
    return {
      error: this.code,
      message: this.message,
      ...(this.errors ? { errors: this.errors } : {}),
      ...(this.values ? { values: this.values } : {}),
    };
  }
}

export function unauthorized(): never {
  throw new ApiException(HttpStatus.UNAUTHORIZED, "unauthorized", "Потрібен вхід до адмінки.");
}

export function csrfFailed(): never {
  throw new ApiException(
    HttpStatus.FORBIDDEN,
    "csrf",
    "Сесія форми застаріла. Онови сторінку й спробуй ще раз.",
  );
}

export function notFound(message: string): never {
  throw new ApiException(HttpStatus.NOT_FOUND, "not_found", message);
}

export function unprocessable(errors: string[], values: Record<string, unknown>): never {
  throw new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "validation", "Перевір форму.", errors, values);
}
