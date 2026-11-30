import { Controller, Post, Delete, Get, Param, Query, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CurrentUser, JwtAuthGuard } from '../../common/security';
import { Principal } from '../../common/domain';
import { FilesService } from './files.service';
@ApiTags('files') @ApiBearerAuth() @UseGuards(JwtAuthGuard) @Controller('files')
export class FilesController {
  constructor(private s: FilesService) {}
  @Post('attachments') @ApiOperation({ summary: 'Upload lampiran PDF, JPEG, atau PNG (maksimum sesuai MAX_UPLOAD_BYTES)' }) @ApiConsumes('multipart/form-data')
  @ApiQuery({ name: 'memoId', required: false, description: 'ObjectId memo draft/revisi untuk langsung menautkan file' })
  @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } } })
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: Number(process.env.MAX_UPLOAD_BYTES ?? 10485760) } }))
  upload(@UploadedFile() f: any, @Query('memoId') memoId: string | undefined, @CurrentUser() u: Principal) { return this.s.upload(f, memoId, u); }
  @Delete('attachments/:id') del(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.delete(id, u); }
  @Get(':id/access') access(@Param('id') id: string, @CurrentUser() u: Principal) { return this.s.access(id, u); }
}
