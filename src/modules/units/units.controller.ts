import { Body, Controller, Get, Post, Patch, Delete, Param, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { Roles, RolesGuard, JwtAuthGuard } from '../../common/security';
import { Role } from '../../common/domain';
import { UnitsService } from './units.service';
class UnitDto {
  @ApiProperty({ example: 'Sistem Informasi Manajemen' }) @IsString() name!: string;
  @ApiProperty({ example: 'SIM-RSPR', description: 'Kode Bagian untuk penomoran memo' }) @IsString() code!: string;
  @ApiPropertyOptional({ example: 'Bagian pengelola sistem informasi' }) @IsOptional() @IsString() description?: string;
  @ApiPropertyOptional({ description: 'ObjectId akun Kepala Bagian' }) @IsOptional() @IsString() headUserId?: string;
}
@ApiTags('units') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Controller('units')
export class UnitsController {
  constructor(private s: UnitsService) {}
  @Get() list() { return this.s.list(); }
  @Post() @Roles(Role.ADMIN) create(@Body() d: UnitDto) { return this.s.create(d); }
  @Patch(':id') @Roles(Role.ADMIN) update(@Param('id') id: string, @Body() d: Partial<UnitDto>) { return this.s.update(id, d); }
  @Delete(':id') @Roles(Role.ADMIN) delete(@Param('id') id: string) { return this.s.deactivate(id); }
}
