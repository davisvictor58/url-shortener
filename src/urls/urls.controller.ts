import { Body, Controller, Delete, Get, NotFoundException, Param, Post, Query, Redirect, UseGuards, UseInterceptors } from '@nestjs/common';
import { CreateUrlDto } from './dto/url.dto';
import { UrlsService } from './urls.service';
import { AuthGuard } from 'src/auth/auth.guard';
import { RolesGuard } from 'src/roles/roles.guard';
import { Roles } from 'src/roles/roles.decorator';
import { LoggingInterceptor } from 'src/logging/logging.interceptor';
import { Role } from './decorators/role/role.decorator';
import { UrlDocument } from './schemas/url.schema';

@Controller('urls')
@UseInterceptors(LoggingInterceptor)
export class UrlsController {
    constructor(private urlsService: UrlsService) { }

    @Get()
    async findAll(@Query('page') page: number = 1, @Query('limit') limit: number = 10): Promise<UrlDocument[]> {
        return await this.urlsService.findAll(+page, +limit);
    }

    @Get('stats/:code')
    @Redirect()
    async fullRedirect(@Param('code') code: string, @Query('value') value: string): Promise<any> {
        let originalUrl = 'https://www.google.com';
        if (value === '1') {
            originalUrl = 'https://www.wikipedia.com';
        }
        return { url: originalUrl, statusCode: 302, code: code }
    }

    @Get(':code')
    @Redirect()
    async findOne(@Param('code') code: string, @Role() role: string ): Promise<{ url: string, statusCode: number }> {
        console.log(`Request made by: ${role}`);
        const url = await this.urlsService.findOne(code);
        if (!url) {
            throw new NotFoundException(`Short URL not found for code: ${code}`);
        }

        return { url: url.originalUrl, statusCode: 302 };
    }

    @Post()
    @Roles('admin', 'user')
    @UseGuards(RolesGuard)
    async create(@Body() urlDto: CreateUrlDto): Promise<UrlDocument> {
        return await this.urlsService.create(urlDto.url);
    }

    @Delete(':code')
    @UseGuards(AuthGuard)
    async remove(@Param('code') code: string): Promise<string> {
        await this.urlsService.remove(code);
        return `URL with code ${code} has been removed.`;
    }

    
}
