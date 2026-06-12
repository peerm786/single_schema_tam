import { Controller, Post, Req } from '@nestjs/common';
import { ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { ImportClientService } from './import.service';
import type { FastifyRequest } from 'fastify';

@Controller()
export class ImportClientController {
  constructor(private readonly importClientService: ImportClientService) {}

  @Post('import_client')
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Import client and tenant keys, or approve/reject pending import changes',
    description:
      'Import: upload pgscript file with confirm=true to queue CDC pending records. ' +
      'Approve/Reject: send pendingIds + approvalStatus (+ optional checkerRemarks) as form fields to apply or discard queued changes.',
  })
  @ApiOkResponse({ description: 'Preview counts, pending IDs on import, or approval results' })
  @ApiNotFoundResponse({ description: 'No tenant exists' })
  async importWithReplacement(@Req() req: FastifyRequest) {
    const files: Record<string, Buffer> = {};
    const fields: Record<string, string> = {};

    for await (const part of (req as any).parts()) {
      if (part.type === 'file') {
        const chunks: Buffer[] = [];
        for await (const chunk of part.file) {
          chunks.push(chunk);
        }
        files[part.fieldname] = Buffer.concat(chunks);
      } else {
        fields[part.fieldname] = part.value;
      }
    }

    const token = (req.headers as any).authorization;

    if (fields.approvalStatus) {
      const pendingIds = JSON.parse(fields.pendingIds ?? '[]') as number[];
      return await this.importClientService.approveImport(
        pendingIds,
        fields.approvalStatus as 'APPROVED' | 'REJECTED',
        token,
        fields.checkerRemarks,
      );
    }

    const confirm = fields.confirm === 'true';
    return await this.importClientService.importToRedisWithReplacement(files, confirm, token);
  }
}
