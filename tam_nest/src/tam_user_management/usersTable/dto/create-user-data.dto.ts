import { IsEmail, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";


export class CreateUserDataDto {
    @IsNotEmpty()
    @IsString()
    loginId: string;

    @IsNotEmpty()
    @IsString()
    firstName: string;

    @IsNotEmpty()
    @IsString()
    lastName: string;

    @IsNotEmpty()
    @IsEmail()
    email: string;

    @IsNotEmpty()
    @IsString()
    password: string;

    @IsOptional()
    @IsString()
    mobile?: string;

    @IsOptional()
    @IsString()
    profile?: string;

    @IsNotEmpty()
    @IsNumber()
    roleId: number;
}