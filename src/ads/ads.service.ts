import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { CreateAdDto, FilterAdDto, UpdateAdDto } from './dto';

@Injectable()
export class AdsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateAdDto) {
    const { countryIds, ...adData } = data;
    console.log(countryIds, 'list cointry');
    return this.prisma.ad.create({
      data: {
        ...adData,
        adCountries: countryIds?.length
          ? {
              create: countryIds.map((countryId) => ({
                country: { connect: { uuid: countryId } },
              })),
            }
          : undefined,
      },
      include: {
        adCountries: {
          include: {
            country: {
              select: { name: true },
            },
          },
        },
      },
    });
  }

  async findAll(filter: FilterAdDto) {
    const { countryId, location, isActive } = filter;

    const where: any = {};

    // If no query params at all, return all ads
    if (!countryId && !location && typeof isActive === 'undefined') {
      return this.prisma.ad.findMany({
        include: {
          adCountries: {
            include: {
              country: {
                select: { name: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (location) where.location = location;
    if (typeof isActive === 'boolean') where.isActive = isActive;

    if (!countryId || countryId.toLowerCase() === 'all') {
      // Send ads that do NOT have any country linked
      where.adCountries = {
        none: {}, // no related country entries
      };
    } else {
      // Send ads linked to the provided countryId
      where.adCountries = {
        some: {
          countryId: countryId,
        },
      };
    }

    return this.prisma.ad.findMany({
      where,
      include: {
        adCountries: {
          include: {
            country: {
              select: { name: true },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(uuid: string) {
    const ad = await this.prisma.ad.findUnique({
      where: { uuid },
      include: {
        adCountries: {
          include: {
            country: {
              select: { name: true },
            },
          },
        },
      },
    });

    if (!ad) {
      throw new NotFoundException(`Ad with UUID ${uuid} not found`);
    }

    return ad;
  }

  async update(uuid: string, data: UpdateAdDto) {
    await this.findOne(uuid); // throws NotFoundException if not found

    const { countryIds, ...adData } = data;

    const adCountriesUpdate = countryIds
      ? {
          deleteMany: {}, // remove all existing links
          create: countryIds.map((countryId) => ({
            country: { connect: { uuid: countryId } },
          })),
        }
      : undefined;

    return this.prisma.ad.update({
      where: { uuid },
      data: {
        ...adData,
        ...(adCountriesUpdate && { adCountries: adCountriesUpdate }),
      },
      include: {
        adCountries: {
          include: { country: { select: { name: true } } },
        },
      },
    });
  }

  async toggleActive(uuid: string) {
    const ad = await this.findOne(uuid);
    const newIsActive = !ad.isActive;

    return this.prisma.ad.update({
      where: { uuid },
      data: { isActive: newIsActive },
    });
  }

  async remove(uuid: string) {
    return this.toggleActive(uuid);
  }
}
