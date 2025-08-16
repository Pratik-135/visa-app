import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { CreateAgentDto, UpdateAgentDto } from './dto';
import { PaginationDto } from 'src/common/common.dto';
import { paginate } from 'src/utils/paginate';
import { PERPAGE_ITEMS } from 'src/constants';

@Injectable()
export class AgentService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateAgentDto) {
    return this.prisma.agentInfo.create({
      data: {
        ...dto,
        userId: dto.userId,
      },
    });
  }

  findAll(query: PaginationDto) {
    const { page, perPage, search } = query;
    const filter = {} as any;
    if (search) {
      filter.companyName = {
        contains: search,
        mode: 'insensitive',
      };
    }
    return paginate(
      this.prisma.agentInfo,
      {
        where: filter,
        orderBy: { createdAt: 'desc' },
        include: { User: { select: { name: true } } },
      },
      {
        page: page || 1,
        perPage: perPage || PERPAGE_ITEMS,
      },
    );
  }

  findOne(uuid: string) {
    return this.prisma.agentInfo.findUnique({
      where: { uuid },
    });
  }

  findByUserId(userId: string) {
    return this.prisma.agentInfo.findUnique({
      where: { userId },
    });
  }

  toggleVerification(uuid: string, isVerified: boolean) {
    return this.prisma.agentInfo.update({
      where: { uuid },
      data: { isVerified },
    });
  }

  update(uuid: string, updateAgentDto: UpdateAgentDto) {
    return this.prisma.agentInfo.update({
      where: { uuid },
      data: updateAgentDto,
    });
  }

  async updateMyAgentInfo(userId: string, dto: UpdateAgentDto) {
    const agent = await this.findByUserId(userId);
    if (!agent) {
      throw new Error('Agent info not found for this user');
    }

    return this.prisma.agentInfo.update({
      where: { userId },
      data: dto,
    });
  }
}
