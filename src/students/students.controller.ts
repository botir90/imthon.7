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
import { StudentsService } from './students.service';
import { CreateStudentDto, UpdateStudentDto } from './dto/student.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags("O'quvchilar")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Post()
  @ApiOperation({ summary: "Yangi o'quvchi qo'shish" })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads/students',
        filename: (req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `student-${unique}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  create(@Body() dto: CreateStudentDto, @UploadedFile() file?: Express.Multer.File) {
    const photo = file ? `uploads/students/${file.filename}` : undefined;
    return this.studentsService.create(dto, photo);
  }

  @Get()
  @ApiOperation({ summary: "O'quvchilar ro'yxati" })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'search', required: false })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
  ) {
    return this.studentsService.findAll(page, limit, search);
  }

  @Get('by-group/:groupId')
  @ApiOperation({ summary: "Guruh bo'yicha o'quvchilar" })
  findByGroup(@Param('groupId', ParseIntPipe) groupId: number) {
    return this.studentsService.findByGroup(groupId);
  }

  @Get(':id')
  @ApiOperation({ summary: "O'quvchi ma'lumotlari" })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: "O'quvchini yangilash" })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: diskStorage({
        destination: './uploads/students',
        filename: (req, file, cb) => {
          const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `student-${unique}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateStudentDto,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    const photo = file ? `uploads/students/${file.filename}` : undefined;
    return this.studentsService.update(id, dto, photo);
  }

  @Delete(':id')
  @ApiOperation({ summary: "O'quvchini o'chirish" })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.studentsService.remove(id);
  }
}