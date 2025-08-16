import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export interface CurrentUserInterface {
  id: number;
  uuid: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  roleId: number | null;
  perms: string[] | null;
}

export const CurrentUser = createParamDecorator(
  (data: undefined, ctx: ExecutionContext): CurrentUserInterface => {
    const request = ctx.switchToHttp().getRequest();
    // if (data) {
    //   return request.user[data];
    // }
    return request.user;
  },
);

export const CU = CurrentUser;
export interface CUI extends CurrentUserInterface {}
