import { Injectable } from '@nestjs/common';
import { UUID } from 'crypto';
import { PrismaService } from 'src/app-prisma/prisma.service';
import {
  AssignRoleDto,
  CreateUserDto,
  UpdateUserDto,
  VerifyAgentRoleDto,
} from './dto';
import { LOGIN_SERVICE_ENUM, PERPAGE_ITEMS, USER_ROLES } from 'src/constants';
import { paginate } from 'src/utils/paginate';
import { PaginationDto } from 'src/common/common.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { EVENTS } from 'src/constants/events';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { CountryService } from 'src/country/country.service';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private eventEmitter: EventEmitter2,
    private readonly ewalletBalanceService: EwalletBalanceSerivce,
    private readonly countryService: CountryService,
  ) {}

  async verifyAgentRole(dto: VerifyAgentRoleDto) {
    const user = await this.findOne(dto.userId as UUID);
    if (!user) throw new Error('User not found');
    const agent = await this.getRoleByName(USER_ROLES.AGENT);
    if (!agent) throw new Error('Agent role not found! Contact admin.');
    const agentInfo = await this.findAgentUserId(dto.userId);
    if (!agentInfo)
      throw new Error('Agent information not found for this user');
    await this.assignRoleToUser({
      roleId: agent.id,
      userId: dto.userId,
    });
    return this.updateAgentStatusByUserId(dto.userId, true);
  }

  async assignRoleToUser(dto: AssignRoleDto) {
    const role = await this.prisma.role.findUnique({
      where: { id: dto.roleId },
    });
    console.log('Assigning role:', role);
    if (!role) throw new Error('Role not found');
    return this.prisma.user.update({
      where: { uuid: dto.userId },
      data: {
        roleId: +dto.roleId,
      },
    });
  }

  async create(dto: CreateUserDto) {
    const { roleId, ...rest } = dto;
    const rData = await this.prisma.user.create({
      data: {
        ...rest,
        role: { connect: { id: roleId } },
      },
    });
    this.eventEmitter.emit(EVENTS.USER_CREATED);
    return rData;
  }

  async upsertUsingUsername(dto: any) {
    const rData = await this.prisma.user.upsert({
      where: { username: dto.username },
      create: dto,
      update: dto,
    });
    this.eventEmitter.emit(EVENTS.USER_CREATED);
    return rData;
  }

  updateOtpAndChallenge(username: string, otp: string, challenge: string) {
    return this.prisma.user.update({
      where: { username },
      data: { otp, challenge },
    });
  }

  getByUsername(username: string) {
    return this.prisma.user.findUnique({ where: { username } });
  }

  getByUsernameAndService(username: string, service: LOGIN_SERVICE_ENUM) {
    return this.prisma.user.findUnique({ where: { username, service } });
  }

  async findAll(query: PaginationDto & { roleId?: number; roleName?: string }) {
    const { page, perPage, search, roleId } = query;

    const filter: any = {};
    if (search) {
      filter.name = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (roleId) {
      filter.roleId = roleId;
    }

    const baseQuery = {
      where: filter,
      orderBy: { createdAt: 'desc' as const },
      select: {
        name: true,
        email: true,
        gender: true,
        phone: true,
        uuid: true,
        createdAt: true,
        role: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    };

    // If no pagination params provided, return all data without pagination
    const isPageValid = typeof page === 'number' && page > 0;
    const isPerPageValid = typeof perPage === 'number' && perPage > 0;

    if (!isPageValid && !isPerPageValid) {
      const data = await this.prisma.user.findMany(baseQuery);
      return {
        data,
        meta: {
          totalItems: data.length,
          totalPages: 1,
          currentPage: 1,
          perPage: data.length,
        },
      };
    }

    // Else paginate normally
    const rData = await paginate(this.prisma.user, baseQuery, {
      page: page || 1,
      perPage: perPage || PERPAGE_ITEMS,
    });

    return rData;
  }

  async findOne(uuid: UUID) {
    const user = await this.prisma.user.findUnique({
      where: { uuid },
      select: {
        uuid: true,
        name: true,
        email: true,
        phone: true,
        gender: true,
        roleId: true,
        createdAt: true,
        extras: true,
      },
    });

    if (!user) throw new Error('User not found');
    const role = await this.getRoleById(user.roleId);
    const agentInfo = await this.findAgentUserId(uuid);

    return { ...user, agentInfo, role };
  }

  async getMe(uuid: UUID) {
    const user = await this.findOne(uuid);
    const role = await this.getRoleById(user.roleId);
    const eWalletBalance = await this.prisma.eWalletBalance.findUnique({
      where: { userId: uuid },
    });

    let agentStatus = null;

    if (role.name !== USER_ROLES.AGENT) {
      if (user.agentInfo && user.agentInfo.isVerified === false) {
        agentStatus = 'pending';
      }
    }

    // Extract countryId from extras and fetch country data
    let country = null;
    const extras = user.extras as any;
    if (extras?.countryId) {
      try {
        country = await this.countryService.findOne(extras.countryId);
      } catch (error) {
        console.warn(
          `Failed to fetch country data for countryId: ${extras.countryId}`,
          error,
        );
        // Continue without country data if fetch fails
      }
    }

    // Remove extras from response and add country
    const { extras: _, ...userWithoutExtras } = user;

    return {
      ...userWithoutExtras,
      perms: role.permissions,
      roleName: role.name,
      agentStatus,
      eWalletBalance: eWalletBalance,
      country,
    };
  }

  update(uuid: UUID, payload: UpdateUserDto) {
    return this.prisma.user.update({ where: { uuid }, data: payload });
  }

  //===================ROLES===================
  async listRoles() {
    return this.prisma.role.findMany();
  }

  getRoleById(id: number) {
    return this.prisma.role.findUnique({ where: { id } });
  }

  getRoleByName(name: string) {
    return this.prisma.role.findUnique({ where: { name } });
  }

  // ===================AGENT===================
  findAgentUserId(userId: string) {
    return this.prisma.agentInfo.findUnique({
      where: { userId },
    });
  }

  async findIsAgent(userId: string) {
    const agent = await this.findAgentUserId(userId);
    if (!agent) return false;
    return agent.isVerified;
  }

  updateAgentStatusByUserId(userId: string, isVerified: boolean) {
    return this.prisma.agentInfo.update({
      where: { userId },
      data: { isVerified },
    });
  }
}
