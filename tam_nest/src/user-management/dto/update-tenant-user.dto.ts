import { IsOptional, IsString, IsArray, IsDate } from "class-validator";
import { Type } from "class-transformer";
import { ApiPropertyOptional } from "@nestjs/swagger";

class UpdateDataDto {
  @IsOptional()
  @IsString()
  firstName?: string;

  @IsOptional()
  @IsString()
  lastName?: string;

  @IsOptional()
  @IsString()
  email?: string;

  @IsOptional()
  @IsString()
  password?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsArray()
  accessProfile?: string[];

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  accessExpires?: Date;

  @IsOptional()
  @IsString()
  profile?: string;
}

export class UpdateTenantUserDto {
  @IsString()
  clientCode: string;

  @IsString()
  loginId: string; 

  @Type(() => UpdateDataDto)
  data: UpdateDataDto;
}