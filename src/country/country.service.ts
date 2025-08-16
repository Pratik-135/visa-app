import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { PaginationDto } from 'src/common/common.dto';
import { paginate } from 'src/utils/paginate';
import { CreateCountryDto, UpdateCountryDto } from './dto';
import { PERPAGE_ITEMS } from 'src/constants';

@Injectable()
export class CountryService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateCountryDto) {
    dto.name = dto.name.trim();
    return this.prisma.country.create({
      data: dto,
    });
  }

  async findAll() {
    const countries = await this.prisma.country.findMany({
      orderBy: {
        name: 'asc',
      },
      select: {
        uuid: true,
        name: true,
        currency: true,
        isoCode: true,
        VisaPackage: {
          where: {
            type: 'Inbound',
          },
          orderBy: {
            createdAt: 'desc',
          },
          take: 1,
          select: {
            uuid: true,
            name: true,
            featuredImg: true,
          },
        },
      },
    });
    // Optional: format the result for consistency
    return countries.map((country) => ({
      uuid: country.uuid,
      name: country.name,
      currency: country.currency,
      isoCode: country.isoCode,
      visaPackage: country.VisaPackage[0] || null,
    }));
  }

  list(query: PaginationDto) {
    const { page, perPage, search } = query;
    const filter = {} as any;
    if (search) {
      filter.name = {
        contains: search,
        mode: 'insensitive',
      };
    }
    return paginate(
      this.prisma.country,
      {
        where: filter,
        orderBy: { name: 'asc' },
        include: {
          User: true,
        },
      },
      {
        page: page || 1,
        perPage: perPage || PERPAGE_ITEMS,
      },
    );
  }

  findOne(uuid: string) {
    return this.prisma.country.findUnique({
      where: { uuid },
    });
  }

  async validateCountryExists(uuid: string): Promise<boolean> {
    const country = await this.prisma.country.findUnique({
      where: { uuid },
      select: { uuid: true },
    });
    return !!country;
  }

  update(uuid: string, dto: UpdateCountryDto) {
    return this.prisma.country.update({
      where: { uuid },
      data: dto,
    });
  }

  async findCountriesWithVisaPackages() {
    const countries = await this.prisma.country.findMany({
      where: {
        VisaPackage: {
          some: {},
        },
      },
      select: {
        uuid: true,
        name: true,
        VisaPackage: {
          where: {
            type: 'Inbound',
          },
          take: 1,
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            featuredImg: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    return countries.map((country) => ({
      uuid: country.uuid,
      name: country.name,
      image: country.VisaPackage[0]?.featuredImg || null,
    }));
  }
}
