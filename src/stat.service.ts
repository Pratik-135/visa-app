import { Injectable } from '@nestjs/common';
import { SUBMISSION_STATUS } from '@prisma/client';
import { PrismaService } from './app-prisma/prisma.service';
import { StatDto } from './common/common.dto';

@Injectable()
export class StatsService {
  constructor(private prismaService: PrismaService) {}
  async save(data: StatDto) {
    data.name = data.name.toUpperCase();

    return this.prismaService.stats.upsert({
      where: { name: data.name },
      update: data,
      create: data,
    });
  }

  async calculateTotalUsers() {
    const total = await this.prismaService.user.count();
    return {
      id: 'total_users',
      count: total,
    };
  }

  async calculateTotalVisa() {
    const total = await this.prismaService.visa.count();
    return {
      id: 'total_visa',
      count: total,
    };
  }

  async calculateTotalSubmissions() {
    const total = await this.prismaService.submission.count();
    return {
      id: 'total_submissions',
      count: total,
    };
  }

  async calculatePendingSubmissions() {
    const total = await this.prismaService.submission.count({
      where: { status: SUBMISSION_STATUS.PENDING },
    });
    return {
      id: 'total_pending_submissions',
      count: total,
    };
  }

  async calculateInReviewSubmissions() {
    const total = await this.prismaService.submission.count({
      where: { status: SUBMISSION_STATUS.IN_REVIEW },
    });
    return {
      id: 'total_in_review_submissions',
      count: total,
    };
  }

  async calculateCompletedSubmissions() {
    const total = await this.prismaService.submission.count({
      where: { status: SUBMISSION_STATUS.VISA_GRANTED },
    });
    return {
      id: 'total_completed_submissions',
      count: total,
    };
  }

  async calculateAllStats() {
    const [
      totalUsers,
      totalVisa,
      totalSubmissions,
      pendingSubmissions,
      inReviewSubmissions,
      completedSubmissions,
    ] = await Promise.all([
      this.calculateTotalUsers(),
      this.calculateTotalVisa(),
      this.calculateTotalSubmissions(),
      this.calculatePendingSubmissions(),
      this.calculateInReviewSubmissions(),
      this.calculateCompletedSubmissions(),
    ]);

    return {
      totalUsers,
      totalVisa,
      totalSubmissions,
      pendingSubmissions,
      inReviewSubmissions,
      completedSubmissions,
    };
  }

  async saveAllStats() {
    const {
      totalUsers,
      totalVisa,
      totalSubmissions,
      pendingSubmissions,
      inReviewSubmissions,
      completedSubmissions,
    } = await this.calculateAllStats();

    await Promise.all([
      this.save({
        name: 'TOTAL_USERS',
        data: totalUsers,
        group: 'card',
      }),
      this.save({
        name: 'TOTAL_VISA',
        data: totalVisa,
        group: 'card',
      }),
      this.save({
        name: 'TOTAL_SUBMISSIONS',
        data: totalSubmissions,
        group: 'card',
      }),
      this.save({
        name: 'PENDING_SUBMISSIONS',
        data: pendingSubmissions,
        group: 'card',
      }),
      this.save({
        name: 'IN_REVIEW_SUBMISSIONS',
        data: inReviewSubmissions,
        group: 'card',
      }),
      this.save({
        name: 'COMPLETED_SUBMISSIONS',
        data: completedSubmissions,
        group: 'card',
      }),
    ]);

    console.log('All stats saved successfully!');

    return {
      totalUsers,
      totalVisa,
      totalSubmissions,
      pendingSubmissions,
      inReviewSubmissions,
      completedSubmissions,
    };
  }

  getByGroup(
    group: string,
    select: { name?: boolean; data?: boolean; group?: boolean } | null = null,
  ) {
    return this.prismaService.stats.findMany({
      where: { group },
      select,
    });
  }

  findAll() {
    return this.prismaService.stats.findMany();
  }

  findOne(name: string) {
    return this.prismaService.stats.findUnique({
      where: { name },
    });
  }

  remove(name: string) {
    return this.prismaService.stats.delete({
      where: { name },
    });
  }
}
