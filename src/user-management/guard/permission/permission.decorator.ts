import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

// It allows us to define the permissions required to access route.
export const Permissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
