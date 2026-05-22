import { Controller, Get, Patch, Param, Body, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from './user.schema';
import { ForbiddenException } from '@nestjs/common';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Roles(UserRole.SUPER_ADMIN)
  @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Roles(UserRole.SUPER_ADMIN)
  @Patch(':userId/role')
  async updateRole(
    @Param('userId') userId: string,
    @Body('role') role: UserRole,
    @Request() req: any,
  ) {
    if (role === UserRole.SUPER_ADMIN) {
      throw new ForbiddenException('Cannot assign SUPER_ADMIN role');
    }
    const updated = await this.usersService.updateRole(userId, role);
    if (!updated) {
      throw new ForbiddenException('User not found');
    }
    return updated;
  }
}
