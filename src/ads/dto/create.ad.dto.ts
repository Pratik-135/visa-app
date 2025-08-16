import {
  IsBoolean,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  ArrayUnique,
  IsArray,
} from 'class-validator';
import { AD_LOCATION } from '../ads.enum';

export class CreateAdDto {
  @IsString()
  link: string;

  @IsString()
  image: string;

  @IsOptional()
  @IsString()
  alttext?: string;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsUUID('4', { each: true })
  countryIds?: string[]; // <-- multiple country IDs

  @IsOptional()
  @IsEnum(AD_LOCATION)
  location?: AD_LOCATION;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class FilterAdDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  countryId?: string; // keep single country filter if you want

  @IsOptional()
  @IsEnum(AD_LOCATION)
  location?: AD_LOCATION;
}
