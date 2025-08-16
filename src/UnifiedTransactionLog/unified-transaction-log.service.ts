import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { CountryService } from 'src/country/country.service';

export enum TransactionSource {
  VISA = 'VISA',
  TOUR = 'TOUR',
  TOPUP = 'TOPUP',
}

@Injectable()
export class UnifiedTransactionLogService {
  constructor(
    private prisma: PrismaService,
    private countryService: CountryService,
  ) {}

  // Fetch all Visa transactions (with user and submission)
  async findVisaTransactions() {
    return this.prisma.transaction.findMany({
      include: {
        Customer: true,
        Submission: true,
      },
    });
  }

  // Fetch all Tour bookings (with user and tour package)
  async findTourBookings() {
    return this.prisma.tourBookings.findMany({
      include: {
        User: true,
        TourPackage: true,
      },
    });
  }

  // Fetch all E-wallet topup transactions (with user)
  async findTopupTransactions() {
    return this.prisma.tbl_e_wallets.findMany({
      where: {
        type: 'credit',
        isVerified: true,
      },
      include: {
        user: true,
        createdBy: true,
      },
    });
  }

  // Fetch Visa transactions by user UUID
  async findVisaTransactionsByUserUuid(userUuid: string) {
    return this.prisma.transaction.findMany({
      where: {
        Customer: {
          uuid: userUuid,
        },
      },
      include: {
        Customer: true,
        Submission: true,
      },
    });
  }

  // Fetch Tour bookings by user UUID
  async findTourBookingsByUserUuid(userUuid: string) {
    return this.prisma.tourBookings.findMany({
      where: {
        User: {
          uuid: userUuid,
        },
      },
      include: {
        User: true,
        TourPackage: true,
      },
    });
  }

  // Fetch E-wallet topup transactions by user UUID
  async findTopupTransactionsByUserUuid(userUuid: string) {
    return this.prisma.tbl_e_wallets.findMany({
      where: {
        userId: userUuid,
        type: 'credit',
        isVerified: true,
      },
      include: {
        user: true,
        createdBy: true,
        verifiedBy: true,
      },
    });
  }

  // Unified fetch for all transactions
  async findAllUnified() {
    const visaTransactions = await this.findVisaTransactions();
    const tourBookings = await this.findTourBookings();
    const topupTransactions = await this.findTopupTransactions();

    const visaRecords = visaTransactions.map((txn) => {
      let visaData: any = {};
      try {
        visaData =
          typeof txn.txnData === 'string'
            ? JSON.parse(txn.txnData)
            : txn.txnData;
      } catch (e) {
        visaData = {};
      }

      return {
        id: txn.id,
        data: {
          user: {
            name: txn?.Customer?.name,
            phone: txn?.Customer?.phone,
            email: txn?.Customer?.email,
          },
          currency: txn?.currency,
          amount: txn?.txnAmount,
          txnType: 'debit',
          service: {
            type: TransactionSource.VISA,
            name: visaData?.visa?.name || 'Unknown Visa',
          },
          date: txn?.createdAt,
          status: txn?.status,
        },
      };
    });

    const tourRecords = tourBookings.map((booking) => {
      if (booking.txnStatus === 'SUCCESS') {
        return {
          id: booking.id,
          data: {
            user: {
              name: booking?.User?.name,
              phone: booking?.User?.phone,
              email: booking?.User?.email,
            },
            currency: booking?.currency,
            amount: booking?.amount,
            txnType: 'debit',
            service: {
              type: TransactionSource.TOUR,
              name: booking?.TourPackage?.name,
            },
            date: booking?.createdAt,
            status: booking?.status,
          },
        };
      }
    });

    const topupRecords = await Promise.all(
      topupTransactions.map(async (topup) => {
        let country = null;
        const extras = topup?.user?.extras as any;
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
        return {
          id: topup.id,
          data: {
            user: {
              name: topup?.user?.name,
              phone: topup?.user?.phone,
              email: topup?.user?.email,
            },
            currency: country?.currency || undefined,
            amount: topup?.amount,
            txnType: 'credit',
            service: {
              type: TransactionSource.TOPUP,
              name: `Wallet Topup - ${topup?.method}`,
            },
            date: topup?.createdAt,
            status: topup?.isVerified ? 'SUCCESS' : 'PENDING',
          },
        };
      }),
    );

    return [...visaRecords, ...tourRecords, ...topupRecords]
      .filter(Boolean)
      .sort(
        (a, b) =>
          new Date(b.data.date).getTime() - new Date(a.data.date).getTime(),
      );
  }

  // Unified fetch by user UUID
  async findAllUnifiedByUserUuid(userUuid: string) {
    const visaTransactions =
      await this.findVisaTransactionsByUserUuid(userUuid);
    const tourBookings = await this.findTourBookingsByUserUuid(userUuid);
    const topupTransactions =
      await this.findTopupTransactionsByUserUuid(userUuid);

    const visaRecords = visaTransactions.map((txn) => {
      let visaData: any = {};
      try {
        visaData =
          typeof txn.txnData === 'string'
            ? JSON.parse(txn.txnData)
            : txn.txnData;
      } catch (e) {
        visaData = {};
      }

      return {
        id: txn.id,
        data: {
          user: {
            name: txn?.Customer?.name,
            phone: txn?.Customer?.phone,
            email: txn?.Customer?.email,
          },
          currency: txn?.currency,
          amount: txn?.txnAmount,
          txnType: 'debit',
          service: {
            type: TransactionSource.VISA,
            name: visaData?.visa?.name || 'Unknown Visa',
          },
          date: txn?.createdAt,
          status: txn?.status,
        },
      };
    });

    const tourRecords = tourBookings.map((booking) => {
      if (booking.txnStatus === 'SUCCESS') {
        return {
          id: booking.id,
          data: {
            user: {
              name: booking?.User?.name,
              phone: booking?.User?.phone,
              email: booking?.User?.email,
            },
            currency: booking?.currency,
            amount: booking?.amount,
            txnType: 'debit',
            service: {
              type: TransactionSource.TOUR,
              name: booking?.TourPackage?.name,
            },
            date: booking?.createdAt,
            status: booking?.status,
          },
        };
      }
    });

    const topupRecords = await Promise.all(
      topupTransactions.map(async (topup) => {
        let country = null;
        const extras = topup?.user?.extras as any;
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
        return {
          id: topup.id,
          data: {
            user: {
              name: topup?.user?.name,
              phone: topup?.user?.phone,
              email: topup?.user?.email,
            },
            currency: country?.currency || undefined,
            amount: topup?.amount,
            txnType: 'credit',
            service: {
              type: TransactionSource.TOPUP,
              name: `Wallet Topup - ${topup?.method}`,
            },
            date: topup?.createdAt,
            status: topup?.isVerified ? 'SUCCESS' : 'PENDING',
            transactionId: topup?.transactionId,
          },
        };
      }),
    );

    return [...visaRecords, ...tourRecords, ...topupRecords]
      .filter(Boolean)
      .sort(
        (a, b) =>
          new Date(b.data.date).getTime() - new Date(a.data.date).getTime(),
      );
  }
}
