import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../users/user.schema';

export const ROLES_KEY = 'roles';

// Debug logging decorator
export const Roles = (...roles: UserRole[]) => {
  console.log('[Roles decorator] Setting roles:', roles);
  return SetMetadata(ROLES_KEY, roles);
};
