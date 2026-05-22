import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '../../users/user.schema';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    console.log('[RolesGuard] Required roles:', requiredRoles);
    
    if (!requiredRoles) {
      return true;
    }
    
    const request = context.switchToHttp().getRequest();
    console.log('[RolesGuard] Request user:', request.user);
    console.log('[RolesGuard] Request headers:', request.headers.authorization);
    
    const { user } = request;
    
    if (!user) {
      console.log('[RolesGuard] No user found in request');
      return false;
    }
    
    const hasRole = requiredRoles.some((role) => user?.role === role);
    console.log('[RolesGuard] Has role:', hasRole);
    
    return hasRole;
  }
}
