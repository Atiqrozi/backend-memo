import { Body, Controller, Get, Post, Patch, Delete, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../../common/security';
import { Principal, Role } from '../../common/domain';

class LoginDto {
  @ApiProperty({ example: 'kepala.unit', description: 'Username atau email akun' }) @IsString() login!: string;
  @ApiProperty({ example: 'RahasiaKuat123!', format: 'password' }) @IsString() password!: string;
}
class RefreshDto { @ApiProperty({ description: 'Refresh token dari proses login' }) @IsString() refreshToken!: string; }
class ChangePasswordDto {
  @ApiProperty({ format: 'password' }) @IsString() currentPassword!: string;
  @ApiProperty({ minLength: 8, format: 'password' }) @IsString() @MinLength(8) newPassword!: string;
}
class SaveSignatureDto { @ApiProperty({ description: 'Gambar tanda tangan PNG hasil canvas', format: 'data-url' }) @IsString() @MaxLength(90000) signatureData!: string; }
@ApiTags('auth') @Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}
  @Post('login') @ApiOperation({ summary: 'Login dan memperoleh access serta refresh token' }) login(@Body() d: LoginDto) { return this.service.login(d.login, d.password); }
  @Post('refresh') @ApiOperation({ summary: 'Rotasi refresh token dan memperoleh access token baru' }) refresh(@Body() d: RefreshDto) { return this.service.refresh(d.refreshToken); }
  @UseGuards(JwtAuthGuard) @ApiBearerAuth() @Post('logout') logout(@CurrentUser() u: Principal) { return this.service.logout(u.userId); }
  @UseGuards(JwtAuthGuard) @ApiBearerAuth() @Get('me') me(@CurrentUser() u: Principal) { return this.service.me(u.userId); }
  @UseGuards(JwtAuthGuard) @ApiBearerAuth() @Patch('change-password') change(@CurrentUser() u: Principal, @Body() d: ChangePasswordDto) { return this.service.changePassword(u.userId, d.currentPassword, d.newPassword); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.HEAD_OF_UNIT, Role.SPI, Role.SEKHUM, Role.DIRECTOR) @ApiBearerAuth() @Get('signature') signature(@CurrentUser() u: Principal) { return this.service.getSignature(u.userId); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.HEAD_OF_UNIT, Role.SPI, Role.SEKHUM, Role.DIRECTOR) @ApiBearerAuth() @Patch('signature') saveSignature(@CurrentUser() u: Principal, @Body() d: SaveSignatureDto) { return this.service.saveSignature(u.userId, d.signatureData); }
  @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.HEAD_OF_UNIT, Role.SPI, Role.SEKHUM, Role.DIRECTOR) @ApiBearerAuth() @Delete('signature') deleteSignature(@CurrentUser() u: Principal) { return this.service.deleteSignature(u.userId); }
}
