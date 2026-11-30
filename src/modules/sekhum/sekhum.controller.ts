import { Body, Controller, Get, Post, Param, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import { MemosService } from '../memos/memos.service';
import { CurrentUser, JwtAuthGuard, Roles, RolesGuard } from '../../common/security';
import { Principal, Role } from '../../common/domain';
class ReturnDto { @ApiProperty({ example: 'Mohon perbaiki rincian anggaran dan lampirkan penawaran harga.' }) @IsString() @MinLength(3) note!: string; }
@ApiTags('sekhum') @ApiBearerAuth() @UseGuards(JwtAuthGuard, RolesGuard) @Roles(Role.SEKHUM) @Controller('sekhum')
export class SekhumController {
  constructor(private s: MemosService) {}
  @Get('queue') @ApiOperation({ summary: 'Antrean memo Sekhum, urutan FIFO berdasarkan submittedAt' }) queue(@Query() q: any) { return this.s.queue(q); }
  @Get('archive') archive(@Query() q: any) { return this.s.archive(q); }
  @Post('memos/:id/start-review') start(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.startReview(id, u); }
  @Post('memos/:id/return') @ApiOperation({ summary: 'Kembalikan memo kepada pembuat dengan catatan revisi wajib' }) back(@Param('id') id: string, @Body() d: ReturnDto, @CurrentUser() u: Principal) { return this.s.returnMemo(id, d.note, u); }
  @Post('memos/:id/approve') approve(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.approve(id, u); }
  @Post('memos/:id/forward-to-director') forward(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.forward(id, u); }
}
