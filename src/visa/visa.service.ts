import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { VISA_TYPE } from '@prisma/client';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { EVENTS } from 'src/constants/events';
import { paginate } from 'src/utils/paginate';
import { ListBySourceAndDestinationDto, ListVisaDto } from './dto';
import { CreateVisaDto } from './dto/create-visa.dto';
import { UpdateVisaDto } from './dto/update-visa.dto';
import { uniqueDestinations } from 'src/utils';
import { PERPAGE_ITEMS } from 'src/constants';

@Injectable()
export class VisaService {
  constructor(
    private prisma: PrismaService,
    private eventEmitter: EventEmitter2,
  ) {}

  async create(dto: CreateVisaDto) {
    const rData = await this.prisma.visa.create({
      data: {
        ...dto,
        type: dto.type as VISA_TYPE,
      },
    });
    this.eventEmitter.emit(EVENTS.VISA_CREATED);
    return rData;
  }

  findAll(query: ListVisaDto) {
    const {
      sortBy,
      sortField,
      page,
      perPage,
      sourceCountry,
      destinationCountry,
      country,
    } = query;
    let sortOptions = { createdAt: 'desc' } as any;
    if (sortField) {
      sortOptions = { [sortField]: sortBy || 'asc' };
    }

    const filter = {} as any;
    if (sourceCountry) {
      filter.sourceCountry = {
        contains: sourceCountry,
        mode: 'insensitive',
      };
    }

    if (destinationCountry) {
      filter.destinationCountry = {
        contains: destinationCountry,
        mode: 'insensitive',
      };
    }

    if (country) filter.country = country;
    return paginate(
      this.prisma.visa,
      {
        where: filter,
        orderBy: sortOptions,
      },
      {
        page: page || 1,
        perPage: perPage || PERPAGE_ITEMS,
      },
    );
  }

  listBySourceAndDestination(dto: ListBySourceAndDestinationDto) {
    return this.prisma.visa.findMany({
      where: {
        sourceCountry: dto.sourceCountry,
        destinationCountry: dto.destinationCountry,
        deletedAt: null,
      },
    });
  }

  async listDestinationsBySource(sourceCountry: string) {
    const rData = await this.prisma.visa.findMany({
      where: {
        sourceCountry,
        deletedAt: null,
      },
      orderBy: { destinationCountry: 'asc' },
      select: {
        uuid: true,
        destinationCountry: true,
      },
    });
    if (!rData.length) return [];
    return uniqueDestinations(rData);
  }

  findOne(uuid: string) {
    return this.prisma.visa.findUnique({ where: { uuid } });
  }

  update(uuid: string, dto: UpdateVisaDto) {
    return this.prisma.visa.update({
      where: { uuid },
      data: dto,
    });
  }

  // Toggle soft delete
  async softDelete(uuid: string) {
    const row = await this.findOne(uuid);
    const isDeleted = row.deletedAt !== null;
    return this.prisma.visa.update({
      where: { uuid },
      data: {
        deletedAt: isDeleted ? null : new Date(),
      },
    });
  }
}
