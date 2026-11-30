import { Body, Controller, Get, Post, Patch, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsArray, IsDateString, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { DispositionsService } from './dispositions.service';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../../common/security';
import { Principal, Priority, Role } from '../../common/domain';
class RecipientDto {
  @ApiProperty({ example: 'Kepala Bagian Keuangan' }) @IsString() displayName!: string;
  @ApiPropertyOptional({ description: 'ObjectId pengguna penerima' }) @IsOptional() @IsString() userId?: string;
  @ApiPropertyOptional({ description: 'ObjectId unit penerima' }) @IsOptional() @IsString() unitId?: string;
}
class CreateDispositionDto {
  @ApiProperty({ example: 'Mohon ditindaklanjuti dan laporkan hasilnya.' }) @IsString() @MinLength(3) instruction!: string;
  @ApiProperty({ type: [RecipientDto], example: [{ displayName: 'Unit Keuangan' }] }) @IsArray() recipients!: RecipientDto[];
  @ApiPropertyOptional({ enum: Priority, example: Priority.NORMAL }) @IsOptional() @IsEnum(Priority) priority?: Priority;
  @ApiPropertyOptional({ example: '2026-12-15', format: 'date' }) @IsOptional() @IsDateString() dueDate?: string;
}
class ProgressDto {
  @ApiProperty({ example: 'Permintaan sudah diterima dan sedang diproses.' }) @IsString() @MinLength(2) note!: string;
  @ApiProperty({ enum: ['IN_PROGRESS', 'COMPLETED'], example: 'IN_PROGRESS' }) @IsEnum(['IN_PROGRESS', 'COMPLETED']) progressStatus!: string;
}
@ApiTags('dispositions') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Controller()
export class DispositionsController {
  constructor(private s: DispositionsService) {}
  @Get('director/inbox') @Roles(Role.DIRECTOR) inbox() { return this.s.inbox(); }
  @Post('memos/:id/dispositions') @Roles(Role.DIRECTOR) create(@Param('id') id: string, @Body() d: CreateDispositionDto, @CurrentUser() u: Principal) { return this.s.create(id, d, u); }
  @Get('memos/:id/dispositions') list(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.list(id, u); }
  @Patch('dispositions/:id') @Roles(Role.DIRECTOR) update(@Param('id') id: string, @Body() d: Partial<CreateDispositionDto>, @CurrentUser() u: Principal) { return this.s.update(id, d, u); }
  @Post('dispositions/:id/updates') add(@Param('id') id: string, @Body() d: ProgressDto, @CurrentUser() u: Principal) { return this.s.addUpdate(id, d, u); }
  @Get('dispositions/:id/history') history(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.historyFor(id, u); }
}
