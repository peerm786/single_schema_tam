import {
  IsString,
  IsNotEmpty,
  IsArray,
  IsOptional,
  IsDate,
  IsBoolean,
} from "class-validator";
import { Type } from "class-transformer";
import { ApiProperty } from "@nestjs/swagger";

class DataDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  lastName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  loginId: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  email: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ required: false })
  mobile?: string;

  @IsString()
  @ApiProperty()
  password: string;

  @IsString()
  @ApiProperty()
  status: string;

  @IsArray()
  @ApiProperty({ type: [String] })
  accessProfile: string[];

  @IsOptional()
  @Type(() => Date)
  @IsDate()
  @ApiProperty({ required: false })
  accessExpires?: Date;

  @Type(() => Date)
  @IsDate()
  @ApiProperty()
  dateAdded: Date;

  @IsOptional()
  @IsString()
  @ApiProperty({ required: false })
  profile?: string;

  @IsString()
  @IsOptional()
  userCode?: string;
}

export class PostTenantUserDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  tenant: string;

  @ApiProperty({ type: DataDto })
  @Type(() => DataDto)
  data: DataDto;
}


class EditDataDto extends DataDto {

  // @IsString()
  // @IsNotEmpty()
  // @ApiProperty()
  // firstName: string;

  // @IsString()
  // @IsNotEmpty()
  // @ApiProperty()
  // lastName: string;


  // @IsString()
  // @IsNotEmpty()
  // @ApiProperty()
  // userCode: string;

  // @IsArray()
  // @ApiProperty({ type: [String] })
  // accessProfile: string[];

  // @IsOptional()
  // @Type(() => Date)
  // @IsDate()
  // @ApiProperty({ required: false })
  // accessExpires?: Date;

  // @IsOptional()
  // @IsString()
  // @ApiProperty({ required: false })
  // profile?: string;

  @IsBoolean()
  @IsOptional()
  @ApiProperty({ required: false })
  isAppAdmin?: boolean;

}

export class EditTenantUserDto {

  @ApiProperty({ type: EditDataDto })
  @Type(() => EditDataDto)
  data: EditDataDto;
}