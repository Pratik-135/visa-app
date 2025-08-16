import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { CreateEwalletDto } from './dto';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { CountryService } from 'src/country/country.service';

@Injectable()
export class EwalletService {
  constructor(
    private prisma: PrismaService,
    private eWalletBalanceService: EwalletBalanceSerivce,
    private countryService: CountryService,
  ) {}

  async create(dto: CreateEwalletDto) {
    const { transactionId, amount, method, userId, type, createdById } = dto;

    // Check user exists
    const user = await this.prisma.user.findUnique({
      where: { uuid: userId },
      select: { name: true, extras: true },
    });

    if (!user) throw new NotFoundException('User not found');

    // Fetch currency
    let currency = undefined;
    const extras = user.extras as any;
    if (extras?.countryId) {
      try {
        const country = await this.countryService.findOne(extras.countryId);
        currency = country?.currency;
      } catch {}
    }

    // Create new transaction with isVerified = false by default
    const newTransaction = await this.prisma.tbl_e_wallets.create({
      data: {
        transactionId,
        amount,
        method,
        type,
        availableAmount: 0,
        isVerified: false,
        userId,
        createdById,
      },
      include: {
        user: { select: { name: true, extras: true } },
        createdBy: { select: { name: true } },
      },
    });

    return {
      ...newTransaction,
      currency,
    };
  }

  async findAll() {
    const transactions = await this.prisma.tbl_e_wallets.findMany({
      orderBy: {
        createdAt: 'desc', // Latest first
      },
      include: {
        user: {
          select: {
            id: true,
            uuid: true,
            name: true,
            username: true,
            phone: true,
            gender: true,
            extras: true,
          },
        },
        createdBy: {
          select: {
            id: true,
            uuid: true,
            name: true,
            username: true,
            phone: true,
            gender: true,
          },
        },
      },
    });

    // Get all e-wallet balances
    const balances = await this.eWalletBalanceService.findAll();

    // Create a map of userId to balance for quick lookup
    const balanceMap = new Map();
    balances.forEach((balance) => {
      balanceMap.set(balance.userId, balance.availableAmount);
    });

    // Attach currency and currentBalance to each transaction
    const transactionsWithDetails = await Promise.all(
      transactions.map(async (txn) => {
        let currency = undefined;
        const extras = txn.user?.extras as any;
        if (extras?.countryId) {
          try {
            const country = await this.countryService.findOne(extras.countryId);
            currency = country?.currency;
          } catch {}
        }

        // Get current balance for this user
        const currentBalance = balanceMap.get(txn.userId) || 0;

        return {
          ...txn,
          currency,
          currentBalance,
        };
      }),
    );

    return transactionsWithDetails;
  }

  async findOne(id: number) {
    const txn = await this.prisma.tbl_e_wallets.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            uuid: true,
            name: true,
            username: true,
            phone: true,
            gender: true,
            extras: true,
          },
        },
      },
    });
    let currency = undefined;
    const extras = txn?.user?.extras as any;
    if (extras?.countryId) {
      try {
        const country = await this.countryService.findOne(extras.countryId);
        currency = country?.currency;
      } catch {}
    }
    return {
      ...txn,
      currency,
    };
  }

  async verifyTransaction(
    uuid: string,
    verifiedById: string,
    newAmount?: number,
  ) {
    const tx = await this.prisma.tbl_e_wallets.findUnique({
      where: { uuid },
    });

    if (!tx) throw new NotFoundException('Transaction not found');
    if (tx.isVerified) {
      throw new BadRequestException(
        'Transaction is already verified and applied.',
      );
    }

    // Fetch or create wallet balance
    const eWalletBalance =
      await this.eWalletBalanceService.findWalletAndCreateIfNotExist(tx.userId);

    // Mark the transaction as verified
    await this.prisma.tbl_e_wallets.update({
      where: { uuid },
      data: {
        isVerified: true,
        verifiedById,
        ...(newAmount !== undefined ? { amount: newAmount } : {}),
      },
    });

    // Recalculate balance from all verified transactions
    const allVerifiedTransactions = await this.prisma.tbl_e_wallets.findMany({
      where: {
        userId: tx.userId,
        isVerified: true,
      },
    });

    const totalCredits = allVerifiedTransactions
      .filter((t) => t.type === 'credit')
      .reduce((sum, t) => sum + t.amount, 0);

    const totalDebits = allVerifiedTransactions
      .filter((t) => t.type === 'debit')
      .reduce((sum, t) => sum + t.amount, 0);

    const newBalance = totalCredits - totalDebits;

    // Update wallet balance
    await this.eWalletBalanceService.update({
      uuid: eWalletBalance.uuid,
      availableAmount: newBalance,
    });

    // Return updated transaction with related user info
    return this.prisma.tbl_e_wallets.findUnique({
      where: { uuid },
      include: {
        user: { select: { name: true } },
        createdBy: { select: { name: true } },
        verifiedBy: { select: { name: true } },
      },
    });
  }

  remove(id: number) {
    return this.prisma.tbl_e_wallets.delete({ where: { id } });
  }
}
