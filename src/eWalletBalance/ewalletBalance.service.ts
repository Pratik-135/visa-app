import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { CountryService } from 'src/country/country.service';

@Injectable()
export class EwalletBalanceSerivce {
  private readonly logger = new Logger(EwalletBalanceSerivce.name);
  constructor(
    private prisma: PrismaService,
    private countryService: CountryService,
  ) {}

  // Get all wallet balances
  async findAll() {
    this.logger.log('Fetching all e-wallet balances');
    const balances = await this.prisma.eWalletBalance.findMany({
      include: {
        user: {
          select: {
            id: true,
            uuid: true,
            name: true,
            username: true,
            phone: true,
            email: true,
            extras: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
    // Attach currency to each balance
    return await Promise.all(
      balances.map(async (bal) => {
        let currency = undefined;
        const extras = bal.user?.extras as any;
        if (extras?.countryId) {
          try {
            const country = await this.countryService.findOne(extras.countryId);
            currency = country?.currency;
          } catch {}
        }
        return {
          ...bal,
          currency,
        };
      }),
    );
  }

  // Get wallet balance by ID
  async findOne(uuid: string) {
    this.logger.log(`Fetching e-wallet balance for ID: ${uuid}`);
    const wallet = await this.prisma.eWalletBalance.findUnique({
      where: { uuid },
      include: {
        user: {
          select: {
            id: true,
            uuid: true,
            name: true,
            username: true,
            phone: true,
            email: true,
            extras: true,
          },
        },
      },
    });

    if (!wallet) {
      this.logger.warn(`E-wallet balance not found for ID: ${uuid}`);
      throw new Error('E-wallet balance not found');
    }

    let currency = undefined;
    const extras = wallet.user?.extras as any;
    if (extras?.countryId) {
      try {
        const country = await this.countryService.findOne(extras.countryId);
        currency = country?.currency;
      } catch {}
    }

    return {
      ...wallet,
      currency,
    };
  }

  // update with our required valuie
  // ewalletBalance.service.ts
  async findWalletAndCreateIfNotExist(userId: string) {
    // Try to find existing wallet
    this.logger.log(`Finding or creating e-wallet balance for user ${userId}`);
    let wallet = await this.prisma.eWalletBalance.findFirst({
      where: { userId },
    });

    if (!wallet) {
      // Create if not exist
      this.logger.log(
        `No e-wallet balance found for user ${userId}, creating new one`,
      );
      wallet = await this.prisma.eWalletBalance.create({
        data: {
          user: { connect: { uuid: userId } },
          availableAmount: 0,
        },
      });
      this.logger.log(`New e-wallet balance created for user ${userId}`);
    }

    this.logger.debug(`E-wallet balance details: ${JSON.stringify(wallet)}`);
    return wallet; // IMPORTANT: Return the wallet here
  }

  // In EwalletBalanceService
  async update(eWalletBalance: { uuid: string; availableAmount: number }) {
    this.logger.debug(
      `Updating e-wallet balance with data: ${JSON.stringify(eWalletBalance)}`,
    );
    return this.prisma.eWalletBalance.update({
      where: { uuid: eWalletBalance.uuid },
      data: { availableAmount: eWalletBalance.availableAmount },
    });
  }
}
