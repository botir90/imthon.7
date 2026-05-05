import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { AttendanceService } from './attendance.service';
import { SaveAttendanceDto } from './dto/attendance.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Davomat')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('attendance')
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Post('save')
  @ApiOperation({ summary: 'Guruh davomatini saqlash' })
  saveAttendance(@Body() dto: SaveAttendanceDto) {
    return this.attendanceService.saveAttendance(dto);
  }

  @Get('group/:groupId')
  @ApiOperation({ summary: 'Guruhning kun davomati' })
  @ApiQuery({ name: 'date', example: '2024-03-07' })
  getGroupAttendance(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Query('date') date: string,
  ) {
    return this.attendanceService.getGroupAttendance(groupId, date);
  }

  @Get('group/:groupId/monthly')
  @ApiOperation({ summary: 'Guruhning oylik davomati' })
  @ApiQuery({ name: 'month', example: '2024-03' })
  getMonthlyAttendance(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Query('month') month: string,
  ) {
    return this.attendanceService.getGroupMonthlyAttendance(groupId, month);
  }

  @Get('group/:groupId/absent')
  @ApiOperation({ summary: 'Kelmagan o\'quvchilar' })
  @ApiQuery({ name: 'date', example: '2024-03-07' })
  getAbsentStudents(
    @Param('groupId', ParseIntPipe) groupId: number,
    @Query('date') date: string,
  ) {
    return this.attendanceService.getAbsentStudents(groupId, date);
  }

  @Get('student/:studentId')
  @ApiOperation({ summary: 'O\'quvchining davomati' })
  @ApiQuery({ name: 'month', example: '2024-03', required: false })
  getStudentAttendance(
    @Param('studentId', ParseIntPipe) studentId: number,
    @Query('month') month?: string,
  ) {
    return this.attendanceService.getStudentAttendance(studentId, month);
  }
}