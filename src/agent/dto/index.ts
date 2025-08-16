import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export * from './create-agent.dto';
export * from './update-agent.dto';

export class AgentVerifyToggleDto {
  @ApiProperty({
    example: true,
  })
  @IsBoolean()
  isVerified: boolean;
}
