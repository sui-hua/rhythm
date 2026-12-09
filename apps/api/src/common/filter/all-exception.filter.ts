import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';
import { Request, Response } from 'express';
import { ZodSerializationException, ZodValidationException } from 'nestjs-zod';
import { ZodError } from 'zod';
import { Prisma } from '../../generated/prisma/client.js';

/**
 * 全局异常过滤器
 */
@Catch()
export class AllExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionFilter.name);

  /**
   * 捕获并处理异常
   */
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // 解析状态码和提示信息
    const { status, message } = this.resolve(exception);

    // 5xx 记录完整堆栈，4xx 记 warn
    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(`${request.method} ${request.url} ${status} ${message}`);
    }

    // 输出统一错误响应
    response.status(status).json({
      code: status,
      message,
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }

  /**
   * 映射异常为 HTTP 状态码与提示文案
   */
  private resolve(exception: unknown): { status: number; message: string } {
    // Zod 异常（需先于 HttpException 判断）
    if (exception instanceof ZodValidationException) {
      const zodError = exception.getZodError();
      const message =
        zodError instanceof ZodError ? (zodError.issues[0]?.message ?? '参数校验失败') : '参数校验失败';
      return { status: HttpStatus.BAD_REQUEST, message };
    }

    // 响应序列化异常
    if (exception instanceof ZodSerializationException) {
      const zodError = exception.getZodError();
      this.logger.error('响应序列化失败', zodError instanceof ZodError ? zodError.issues : zodError);
      return { status: HttpStatus.INTERNAL_SERVER_ERROR, message: '响应数据格式异常' };
    }

    // HTTP 异常
    if (exception instanceof HttpException) {
      return { status: exception.getStatus(), message: this.extractMessage(exception) };
    }

    // Prisma 异常
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      switch (exception.code) {
        case 'P2002':
          return { status: HttpStatus.CONFLICT, message: '数据已存在' };
        case 'P2025':
          return { status: HttpStatus.NOT_FOUND, message: '数据不存在' };
      }
    }

    // 未知异常
    return { status: HttpStatus.INTERNAL_SERVER_ERROR, message: '服务器内部错误' };
  }

  /**
   * 提取 HttpException 错误信息
   */
  private extractMessage(exception: HttpException): string {
    const res = exception.getResponse();

    // 字符串响应直接返回
    if (typeof res === 'string') return res;

    // 对象响应取 message，否则回退默认信息
    const msg = (res as { message?: unknown }).message;
    return typeof msg === 'string' ? msg : exception.message;
  }
}
