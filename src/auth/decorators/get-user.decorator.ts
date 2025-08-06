import {
  createParamDecorator,
  ExecutionContext,
  InternalServerErrorException,
} from '@nestjs/common';

export const GetUser = createParamDecorator(
  (data: string, ctx: ExecutionContext) => {
    const req = ctx.switchToHttp().getRequest();
    if (!data) {
      const user = req.user;
      if (!user)
        throw new InternalServerErrorException('User not found (request)');
      return user;
    }
    if (data === 'email') {
      const userEmail = req.user.email;
      return userEmail;
    }
  },
);
