import { Injectable } from '@nestjs/common';
import { TXN_STATUS } from '@prisma/client';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { CreateTransactionDto, PaginationDto } from 'src/common/common.dto';
import { PERPAGE_ITEMS } from 'src/constants';
import { paginate } from 'src/utils/paginate';

@Injectable()
export class TransactionService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateTransactionDto) {
    return this.prisma.transaction.create({
      data: {
        ...dto,
        status: dto.status as TXN_STATUS,
      },
    });
  }

  async findAll(query: PaginationDto, userId?: string) {
    const { page, perPage, search } = query;
    const filter: any = {};

    if (search) {
      filter.txnSource = {
        contains: search,
        mode: 'insensitive',
      };
    }

    if (userId) {
      filter.customerId = userId; // or filter.userId = userId depending on your schema
    }

    return paginate(
      this.prisma.transaction,
      {
        where: filter,
        orderBy: { createdAt: 'desc' },
        include: {
          Submission: {
            select: {
              firstName: true,
              lastName: true,
              phone: true,
              applyingFrom: true,
              applyingTo: true,
            },
          },
          Customer: {
            select: {
              name: true,
              phone: true,
            },
          },
        },
      },
      {
        page: page || 1,
        perPage: perPage || PERPAGE_ITEMS,
      },
    );
  }

  findOne(uuid: string) {
    return this.prisma.transaction.findUnique({
      where: { uuid },
    });
  }

  getByTxnId(txnId: string) {
    return this.prisma.transaction.findUnique({
      where: { txnId },
    });
  }
}
