import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AgentService } from 'src/agent/agent.service';
import { UpdateAgentDto } from 'src/agent/dto';
import { CountryService } from 'src/country/country.service';

@Injectable()
export class ProfileService {
  constructor(
    private prisma: PrismaService,
    private agentService: AgentService,
    private countryService: CountryService,
  ) {}

  async updateProfile(uuid: string, payload: UpdateProfileDto) {
    console.log('updateProfile', uuid, payload);

    const { countryId, ...otherFields } = payload;

    // Get current user data to check existing country and extras
    const currentUser = await this.prisma.user.findUnique({
      where: { uuid },
      select: {
        extras: true,
      },
    });

    if (!currentUser) {
      throw new BadRequestException('User not found');
    }

    // Check if user already has a country in extras
    const currentExtras = (currentUser.extras as any) || {};
    const existingCountryId = currentExtras.countryId;

    // Business logic: Country can only be edited once and only if user doesn't have a country
    if (countryId !== undefined) {
      // If user already has a country in database, prevent editing
      if (existingCountryId) {
        throw new BadRequestException(
          'Country cannot be modified as it has already been set in the database',
        );
      }

      // If user already has a country in extras, prevent editing

      // Validate country if countryId is provided
      // Validate if provided country ID exists
      if (countryId) {
        const isValid =
          await this.countryService.validateCountryExists(countryId);
        if (!isValid) {
          throw new BadRequestException(
            'The provided country ID does not exist',
          );
        }
      }
    }

    // Prepare extras field with country information
    const updatedExtras = { ...currentExtras };

    if (countryId !== undefined) {
      if (countryId) updatedExtras.countryId = countryId;
      else delete updatedExtras.countryId;
    }

    return this.prisma.user.update({
      where: { uuid },
      data: {
        ...otherFields,
        extras: updatedExtras,
      },
    });
  }

  async updateAgentInfo(userId: string, payload: UpdateAgentDto) {
    return this.agentService.updateMyAgentInfo(userId, payload);
  }

  async getUser(uuid: string) {
    console.log('getUser', uuid);
    const user = await this.prisma.user.findUnique({
      where: { uuid },
      select: {
        uuid: true,
        name: true,
        phone: true,
        gender: true,
        email: true,
        username: true,
        extras: true,
        Country: {
          select: {
            uuid: true,
            name: true,
            currency: true,
            isoCode: true,
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    // Check if user has country from database relationship first
    let country = null;
    if (user.Country && user.Country.length > 0) {
      country = user.Country[0];
    } else {
      // Fallback to country from extras if no database relationship
      const extras = user.extras as any;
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
    }

    // Return user data without extras field, but include country
    return {
      uuid: user.uuid,
      name: user.name,
      phone: user.phone,
      gender: user.gender,
      email: user.email,
      username: user.username,
      country,
    };
  }
}
