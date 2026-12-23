import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response } from "express";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const payload = exception instanceof HttpException ? exception.getResponse() : "Internal server error";
    const message =
      typeof payload === "string"
        ? payload
        : typeof payload === "object" && payload && "message" in payload
          ? Array.isArray((payload as { message: unknown }).message)
            ? ((payload as { message: string[] }).message.join(", "))
            : String((payload as { message: unknown }).message)
          : "Request failed";
    response.status(status).json({ statusCode: status, message, error: HttpStatus[status] ?? "Error" });
  }
}
