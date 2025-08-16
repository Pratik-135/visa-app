import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controllers';
import { ProfileService } from './profile.service';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { AgentService } from 'src/agent/agent.service';
import { CountryService } from 'src/country/country.service';

@Module({
  controllers: [ProfileController],
  providers: [ProfileService, PrismaService, AgentService, CountryService],
})
export class ProfileModule {}
