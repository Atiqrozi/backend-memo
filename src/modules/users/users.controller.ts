import { Body, Controller, Get, Post, Patch, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { AuthService } from '../auth/auth.service';
import { JwtAuthGuard, Roles, RolesGuard } from '../../common/security';
import { Role } from '../../common/domain';

class CreateUserDto {
  @ApiProperty({ example: 'Budi Santoso' }) @IsString() fullName!: string;
  @ApiProperty({ example: 'budi.santoso' }) @IsString() username!: string;
  @ApiPropertyOptional({ example: 'budi@rspr.id' }) @IsOptional() @IsEmail() email?: string;
  @ApiProperty({ minLength: 8, format: 'password', description: 'Password awal diberikan oleh admin kepada pengguna' }) @IsString() @MinLength(8) password!: string;
  @ApiProperty({ enum: Role, example: Role.HEAD_OF_UNIT }) @IsEnum(Role) role!: Role;
  @ApiPropertyOptional({ description: 'ObjectId Bagian; wajib untuk Kepala Bagian; SPI independen dari Bagian' }) @IsOptional() @IsString() unitId?: string;
}
class UpdateUserDto extends PartialType(CreateUserDto) {}
class UserStatusDto { @ApiProperty({ example: true }) @IsBoolean() isActive!: boolean; }

@ApiTags('users') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.ADMIN) @Controller('users')
export class UsersController {
  constructor(private users: AuthService) {}
  @Post() @ApiOperation({ summary: 'Admin membuat akun pengguna; tidak ada registrasi mandiri' }) create(@Body() dto: CreateUserDto) { return this.users.createUser(dto); }
  @Get() list(@Query() query: any) { return this.users.listUsers(query); }
  @Get(':id') get(@Param('id') id: string) { return this.users.getUser(id); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: UpdateUserDto) { return this.users.updateUser(id, dto); }
  @Patch(':id/status') status(@Param('id') id: string, @Body() dto: UserStatusDto) { return this.users.updateUser(id, { isActive: dto.isActive }); }
}
