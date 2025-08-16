import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../app-prisma/prisma.service';
import { CreateUserVisaApplicationDto } from './dto';

@Injectable()
export class UserVisaApplicationService {
  constructor(private readonly prisma: PrismaService) {}

  // Create a new visa application
  async create(dto: CreateUserVisaApplicationDto) {
    // Fetch user details
    const user = await this.prisma.user.findUnique({
      where: { uuid: dto.userId },
      select: { username: true, phone: true, name: true },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Save the application in DB
    const application = await this.prisma.userVisaApplication.create({
      data: {
        userId: dto.userId,
        nationality: dto.nationality,
        goingto: dto.goingto,
        type: dto.type as string,
      },
    });

    // Return saved application + user info
    return {
      ...application,
      name: user.name,
      username: user.username,
      phone: user.phone,
    };
  }

  // Fetch all visa applications with info about applicant and who contacted
  async findAll() {
    return this.prisma.userVisaApplication.findMany({
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        uuid: true,
        nationality: true,
        goingto: true,
        type: true,
        isContacted: true,
        createdAt: true,
        updatedAt: true, // timestamp of last update (including contacted)
        User: {
          select: {
            name: true,
            username: true,
            phone: true,
          },
        },
        contactedBy: {
          select: {
            name: true,
            username: true,
          },
        },
      },
    });
  }

  // Toggle contacted status of application
  async toggleContacted(
    applicationUuid: string,
    contacted: boolean,
    contactedByUserUuid: string,
  ) {
    const application = await this.prisma.userVisaApplication.findUnique({
      where: { uuid: applicationUuid },
    });
    if (!application) {
      throw new NotFoundException('Application not found');
    }

    return this.prisma.userVisaApplication.update({
      where: { uuid: applicationUuid },
      data: {
        isContacted: contacted,
        contactedById: contacted ? contactedByUserUuid : null,
      },
      include: {
        contactedBy: {
          select: {
            name: true,
            username: true,
          },
        },
        User: {
          select: {
            name: true,
            username: true,
          },
        },
      },
    });
  }
}
