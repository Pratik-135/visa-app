import {
  CanActivate,
  ExecutionContext,
  HttpException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROUTE_PERMS } from 'src/constants/perms';
import { PERMISSIONS_KEY } from './permission.decorator';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(private reflector: Reflector) {}
  async canActivate(context: ExecutionContext) {
    const routePerms = this.reflector.get<string[]>(
      PERMISSIONS_KEY,
      context.getHandler(),
    );
    if (!routePerms?.length)
      throw new HttpException(
        'You are not allowed to perform this action!',
        403,
      );

    if (routePerms.includes(ROUTE_PERMS.PUBLIC_READ)) return true;
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    const userPerms = user.perms;
    if (userPerms.includes(ROUTE_PERMS.MANAGE_ALL)) return true;

    const hasPermission = userPerms.some((perm: string) =>
      routePerms.includes(perm),
    );
    if (!hasPermission)
      throw new HttpException(
        'You are not allowed to perform this action!',
        403,
      );

    return true;
  }
}
