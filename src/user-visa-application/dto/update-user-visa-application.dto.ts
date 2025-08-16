import { PartialType } from '@nestjs/mapped-types';
import { CreateUserVisaApplicationDto } from './create-user-visa-application.dto';

export class UpdateUserApplicationDto extends PartialType(CreateUserVisaApplicationDto) { }