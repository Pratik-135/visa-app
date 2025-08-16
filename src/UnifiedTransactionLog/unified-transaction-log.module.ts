import { Module } from '@nestjs/common';
import { UnifiedTransactionLogService } from './unified-transaction-log.service';
import { UnifiedTransactionLogController } from './unified-transaction-log.controller';
import { CountryService } from 'src/country/country.service';

@Module({
  controllers: [UnifiedTransactionLogController],
  providers: [UnifiedTransactionLogService, CountryService],
})
export class UnifiedTransactionLogModule {}
