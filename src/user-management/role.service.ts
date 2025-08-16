import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { USER_ROLES } from 'src/constants';
import { AddRoleDto } from './dto';
import { AddPermsDto } from 'src/users/dto';

@Injectable()
export class RoleService {
  constructor(private prisma: PrismaService) {}

  addRole(dto: AddRoleDto) {
    return this.prisma.role.create({
      data: dto,
    });
  }

  async getRoleByName(name: string) {
    return this.prisma.role.findUnique({
      where: { name },
    });
  }

  async getRoleById(id: number) {
    return this.prisma.role.findUnique({
      where: { id },
    });
  }

  async addPermsById(dto: AddPermsDto) {
    const role = await this.getRoleById(dto.roleId);
    if (!role) throw new Error('Role not found');
    const updatedPermissions = Array.from(
      new Set([...role.permissions, ...dto.permissions]),
    );
    return this.prisma.role.update({
      where: { id: dto.roleId },
      data: { permissions: updatedPermissions },
    });
  }

  async upsertUserRole() {
    const row = await this.getRoleByName(USER_ROLES.USER);
    if (row) return row;
    const payload = {
      name: USER_ROLES.USER,
      permissions: [],
    };
    return this.prisma.role.create({
      data: payload,
    });
  }
}
