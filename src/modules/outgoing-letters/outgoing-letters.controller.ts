import { Body, Controller, Delete, Get, Param, Patch, Post, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsArray, IsDateString, IsOptional, IsString, MaxLength } from 'class-validator';
import type { Response } from 'express';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../../common/security';
import { Principal, Role } from '../../common/domain';
import { OutgoingLettersService } from './outgoing-letters.service';

class LetterDto {
  @ApiProperty({ example: 'Direktur RS Korpri Pura Raharja' }) @IsString() @MaxLength(300) recipient!: string;
  @ApiProperty({ example: 'Undangan Rapat Koordinasi' }) @IsString() @MaxLength(250) subject!: string;
  @ApiPropertyOptional({ example: ['665f00000000000000000001'], description: 'Daftar ObjectId Bagian untuk tembusan, boleh kosong' }) @IsOptional() @IsArray() ccUnitIds?: string[];
  @ApiProperty({ example: 'Dengan hormat, ...' }) @IsString() @MaxLength(30000) body!: string;
  @ApiPropertyOptional({ example: '2026-12-02', format: 'date' }) @IsOptional() @IsDateString() letterDate?: string;
}
class DraftDto {
  @ApiProperty({ example: 'Kepala Dinas Kesehatan Kota Surabaya' }) @IsString() @MaxLength(300) recipient!: string;
  @ApiProperty({ example: 'Permohonan koordinasi layanan kesehatan' }) @IsString() @MaxLength(250) subject!: string;
  @ApiPropertyOptional({ example: 'Mohon jadwalkan koordinasi minggu depan.' }) @IsOptional() @IsString() @MaxLength(5000) notes?: string;
}

@ApiTags('surat-keluar') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.SEKHUM) @Controller('sekhum/outgoing-letters')
export class OutgoingLettersController {
  constructor(private readonly service: OutgoingLettersService) {}
  @Get() @ApiOperation({ summary: 'Daftar surat keluar Sekhum' }) list() { return this.service.list(); }
  @Post('draft') @ApiOperation({ summary: 'Buat draf isi surat formal dengan AI' }) draft(@Body() dto: DraftDto) { return this.service.generateDraft(dto); }
  @Post() @ApiOperation({ summary: 'Simpan surat keluar dan buat nomor surat' }) create(@Body() dto: LetterDto, @CurrentUser() user: Principal) { return this.service.create(dto, user); }
  @Get(':id/pdf') @ApiOperation({ summary: 'Unduh surat keluar sebagai PDF formal' }) async pdf(@Param('id') id: string, @Res() res: Response) {
    const buffer = await this.service.renderPdf(id);
    res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="surat-keluar-${id}.pdf"`, 'Cache-Control': 'no-store' }); res.send(buffer);
  }
  @Get(':id') detail(@Param('id') id: string) { return this.service.get(id); }
  @Patch(':id') update(@Param('id') id: string, @Body() dto: Partial<LetterDto>) { return this.service.update(id, dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.service.remove(id); }
}
