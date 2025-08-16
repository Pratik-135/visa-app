import { PartialType } from '@nestjs/mapped-types';
import { CreateVisaPackageDto } from './create-visa-package.dto';

export class UpdateVisaPackageDto extends PartialType(CreateVisaPackageDto) {}
