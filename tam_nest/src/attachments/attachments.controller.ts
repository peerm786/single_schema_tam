import {
    Controller,
    Get,
    Post,
    Patch,
    Delete,
    Param,
    Body,
    ParseIntPipe,
    Query,
} from '@nestjs/common';
import { AttachmentsService } from './attachments.service';
import { AttachmentResponseDto, CreateAttachmentDto } from './dto/create-attachment.dto';
import { UpdateAttachmentDto } from './dto/update-attachment.dto';
import { ApiBody, ApiOperation, ApiQuery, ApiParam, ApiResponse } from '@nestjs/swagger';

@Controller('attachments')
export class AttachmentsController {
    constructor(private readonly attachmentsService: AttachmentsService) { }


    @Get()
    @ApiOperation({ summary: 'Get all attachments' })
    @ApiQuery({ name: 'search', required: false, type: String, description: 'Search keyword' })
    @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number', example: 1 })
    @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page', example: 25 })
    @ApiQuery({ name: 'appCode', required: false, type: String, description: 'App code filter' })
    @ApiQuery({ name: 'productCode', required: false, type: String, description: 'Product code filter' })
    findAll(
        @Query('search') search?: string,
        @Query('page') page?: number,
        @Query('limit') limit?: number,
        @Query('appCode') appCode?: string,
        @Query('productCode') productCode?: string,
    ) {
        return this.attachmentsService.findAll(
            search,
            Number(page) || 1,
            Number(limit) || 25,
            appCode,
            productCode,
        );
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get attachment by ID' })
    @ApiParam({ 
        name: 'id', 
        type: Number, 
        description: 'Attachment ID',
        example: 1        // 👈 Shows example value in Swagger UI
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Attachment found',
        type: AttachmentResponseDto    // 👈 Shows response shape
    })
    @ApiResponse({ status: 404, description: 'Attachment not found' })
    @ApiResponse({ status: 400, description: 'ID must be a number' })
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.attachmentsService.findOne(BigInt(id));
    }
    
    @Post()
    @ApiOperation({ summary: 'Create a new attachment' })
    @ApiBody({ type: CreateAttachmentDto })
    @ApiResponse({ 
        status: 201, 
        description: 'Attachment created successfully',
        type: AttachmentResponseDto    // 👈 Runtime shape from class
    })
    @ApiResponse({ status: 400, description: 'Validation failed' })
    async create(@Body() createDto: CreateAttachmentDto) {
        return this.attachmentsService.create(createDto);
    }

    @Patch(':id')
    @ApiOperation({ summary: 'Update attachment by ID' })
    @ApiParam({ 
        name: 'id', 
        type: Number, 
        description: 'Attachment ID',
        example: 1 
    })
    @ApiBody({ type: UpdateAttachmentDto })
    @ApiResponse({ 
        status: 200, 
        description: 'Attachment updated successfully',
        type: AttachmentResponseDto 
    })
    @ApiResponse({ status: 404, description: 'Attachment not found' })
    @ApiResponse({ status: 400, description: 'ID must be a number' })
    async update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateDto: UpdateAttachmentDto,
    ) {
        return this.attachmentsService.update(BigInt(id), updateDto);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete attachment by ID' })
    @ApiParam({ 
        name: 'id', 
        type: Number, 
        description: 'Attachment ID',
        example: 1 
    })
    @ApiResponse({ 
        status: 200, 
        description: 'Attachment deleted successfully',
        schema: {
            example: { message: 'Attachment 1 deleted successfully' }
        }
    })
    @ApiResponse({ status: 404, description: 'Attachment not found' })
    @ApiResponse({ status: 400, description: 'ID must be a number' })
    async delete(@Param('id', ParseIntPipe) id: number) {
        return this.attachmentsService.delete(BigInt(id));
    }
}