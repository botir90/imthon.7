import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFile,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiQuery,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { GroupsService } from './groups.service';
import { CreateGroupDto, UpdateGroupDto } from './dto/group.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Guruhlar')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('groups')
export class GroupsController {
  constructor(private readonly groupsService: GroupsService) {}

  @Post()
  @ApiOperation({ summary: 'Yangi guruh yaratish' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('teacherPhoto', {
      storage: diskStorage({
        destination: './uploads/teachers',
        filename: (req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `teacher-${unique}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  create(@Body() dto: CreateGroupDto, @UploadedFile() file?: Express.Multer.File) {
    const teacherPhoto = file ? `uploads/teachers/${file.filename}` : undefined;
    return this.groupsService.create(dto, teacherPhoto);
  }

  @Get()
  @ApiOperation({ summary: 'Guruhlar ro\'yxati' })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.groupsService.findAll(page, limit, search);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Guruh ma\'lumotlari' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.groupsService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Guruhni yangilash' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('teacherPhoto', {
      storage: diskStorage({
        destination: './uploads/teachers',
        filename: (req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `teacher-${unique}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateGroupDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const teacherPhoto = file ? `uploads/teachers/${file.filename}` : undefined;
    return this.groupsService.update(id, dto, teacherPhoto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Guruhni o\'chirish' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.groupsService.remove(id);
  }
}