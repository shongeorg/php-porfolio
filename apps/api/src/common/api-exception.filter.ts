import { Catch, type ArgumentsHost, type ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import type { FastifyReply } from "fastify";
import { ApiException, type ApiErrorBody } from "./api.exception";

@Catch()
export class ApiExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const reply = host.switchToHttp().getResponse<FastifyReply>();

    if (exception instanceof ApiException) {
      reply.status(exception.getStatus()).send(exception.body);
      return;
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const response = exception.getResponse();
      const message =
        typeof response === "string"
          ? response
          : (response as { message?: string | string[] }).message ?? exception.message;
      const body: ApiErrorBody = {
        error: status === HttpStatus.NOT_FOUND ? "not_found" : "error",
        message: Array.isArray(message) ? message.join(" ") : message,
      };
      reply.status(status).send(body);
      return;
    }

    console.error(exception);
    reply.status(HttpStatus.INTERNAL_SERVER_ERROR).send({
      error: "internal_error",
      message: "Внутрішня помилка сервера.",
    });
  }
}
