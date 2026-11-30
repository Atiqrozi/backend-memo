import { Body, Controller, Get, Post, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import { AuthService } from './auth.service';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../../common/security';
import { Principal } from '../../common/domain';

class LoginDto {
  @ApiProperty({ example: 'kepala.unit', description: 'Username atau email akun' }) @IsString() login!: string;
  @ApiProperty({ example: 'RahasiaKuat123!', format: 'password' }) @IsString() password!: string;
}
class RefreshDto { @ApiProperty({ description: 'Refresh token dari proses login' }) @IsString() refreshToken!: string; }
class ChangePasswordDto {
  @ApiProperty({ format: 'password' }) @IsString() currentPassword!: string;
  @ApiProperty({ minLength: 10, format: 'password' }) @IsString() @MinLength(10) newPassword!: string;
}
@ApiTags('auth') @Controller('auth')
export class AuthController {
  constructor(private service: AuthService) {}
  @Post('login') @ApiOperation({ summary: 'Login dan memperoleh access serta refresh token' }) login(@Body() d: LoginDto) { return this.service.login(d.login, d.password); }
  @Post('refresh') @ApiOperation({ summary: 'Rotasi refresh token dan memperoleh access token baru' }) refresh(@Body() d: RefreshDto) { return this.service.refresh(d.refreshToken); }
  @UseGuards(JwtAuthGuard) @ApiBearerAuth() @Post('logout') logout(@CurrentUser() u: Principal) { return this.service.logout(u.userId); }
  @UseGuards(JwtAuthGuard) @ApiBearerAuth() @Get('me') me(@CurrentUser() u: Principal) { return this.service.me(u.userId); }
  @UseGuards(JwtAuthGuard) @ApiBearerAuth() @Patch('change-password') change(@CurrentUser() u: Principal, @Body() d: ChangePasswordDto) { return this.service.changePassword(u.userId, d.currentPassword, d.newPassword); }
}
