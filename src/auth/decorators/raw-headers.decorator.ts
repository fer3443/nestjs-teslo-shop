import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const RawHeaders = createParamDecorator(
  (data, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    const rawHeaders = req.rawHeaders;
    if (!data) {
      return rawHeaders;
    }
    if (data === 'token') {
      const token = rawHeaders[1].split(' ')[1];
      return token;
    }
  },
);
