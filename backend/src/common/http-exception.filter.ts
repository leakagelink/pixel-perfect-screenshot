import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Response } from "express";

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const response = host.switchToHttp().getResponse<Response>();
    const code = exception instanceof HttpException ? undefined : (exception as { code?: string } | null)?.code;
    const known = code === "P2025" ? { status: 404, message: "This record was not found" } : code === "P2002" ? { status: 409, message: "This already exists" } : null;
    if (!known && !(exception instanceof HttpException)) console.error(exception);
    const status = known?.status ?? (exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR);
    const payload = known?.message ?? (exception instanceof HttpException ? exception.getResponse() : "Internal server error");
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
