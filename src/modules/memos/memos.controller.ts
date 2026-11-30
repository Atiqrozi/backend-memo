import { Body, Controller, Get, Post, Patch, Param, Query, UseGuards, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiProperty, ApiPropertyOptional, ApiTags, PartialType } from '@nestjs/swagger';
import type { Response } from 'express';
import { IsArray, IsDateString, IsObject, IsOptional, IsString, IsMongoId, MaxLength } from 'class-validator';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../../common/security';
import { Principal, Role } from '../../common/domain';
import { MemosService } from './memos.service';
class MemoDto {
  @ApiProperty({ example: { displayText: 'Direktur RS Korpri Pura Raharja' }, description: 'Tujuan memo' }) @IsObject() to!: Record<string, unknown>;
  @ApiProperty({ example: 'Pengajuan dana pembayaran perpanjangan sertifikat SSL', maxLength: 250 }) @IsString() @MaxLength(250) subject!: string;
  @ApiProperty({ example: '2026-11-30', format: 'date' }) @IsDateString() memoDate!: string;
  @ApiPropertyOptional({ description: 'ObjectId Bagian tujuan tembusan (opsional)' }) @IsOptional() @IsMongoId() ccUnitId?: string;
  @ApiProperty({ example: { type: 'doc', content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Isi memo...' }] }] }, description: 'Dokumen TipTap JSON. Node yang diizinkan: paragraph, heading, text, lists, table, blockquote.' }) @IsObject() bodyDocument!: Record<string, unknown>;
  @ApiPropertyOptional({ type: 'array', items: { type: 'object' }, example: [{ name: 'Dr. Budi', position: 'Kepala Bagian' }] }) @IsOptional() @IsArray() signatories?: any[];
  @ApiPropertyOptional({ type: 'array', items: { type: 'string' }, description: 'ID lampiran yang sudah diunggah' }) @IsOptional() @IsArray() attachmentIds?: string[]
}
class UpdateMemoDto extends PartialType(MemoDto) {}
@ApiTags('memos') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Controller('memos')
export class MemosController {
  constructor(private s: MemosService) {}
  @Post() @Roles(Role.HEAD_OF_UNIT, Role.SPI) create(@Body() d: MemoDto, @CurrentUser() u: Principal) { return this.s.create(d, u); }
  @Get() list(@Query() q: any, @CurrentUser() u: Principal) { return this.s.list(q, u); }
  @Get(':id') detail(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.detail(id, u); }
  @Patch(':id') update(@Param('id') id: string, @Body() d: UpdateMemoDto, @CurrentUser() u: Principal) { return this.s.update(id, d, u); }
  @Post(':id/submit') @Roles(Role.HEAD_OF_UNIT, Role.SPI) submit(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.submit(id, u); }
  @Post(':id/resubmit') @Roles(Role.HEAD_OF_UNIT, Role.SPI) resubmit(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.submit(id, u, true); }
  @Get(':id/history') history(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.history(id, u); }
  @Get(':id/pdf') pdf(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.pdfAccess(id, u); }
  @Post(':id/preview-pdf') async previewPdf(@Param('id') id: string, @CurrentUser() u: Principal, @Res() res: Response) { const buffer = await this.s.previewPdf(id, u); res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': 'inline; filename="preview-memo.pdf"', 'Cache-Control': 'no-store' }); res.send(buffer); }
  @Get(':id/attachments') attachments(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.attachmentsFor(id, u); }
}
