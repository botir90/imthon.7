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
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto, UpdatePaymentDto } from './dto/payment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags("To'lovlar")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post()
  @ApiOperation({ summary: "Yangi to'lov" })
  create(@Body() dto: CreatePaymentDto) {
    return this.paymentsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: "To'lovlar ro'yxati" })
  @ApiQuery({ name: 'page', required: false, example: 1 })
  @ApiQuery({ name: 'limit', required: false, example: 10 })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'month', required: false, example: '2024-03' })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('search') search?: string,
    @Query('month') month?: string,
  ) {
    return this.paymentsService.findAll(page, limit, search, month);
  }

  @Get('stats')
  @ApiOperation({ summary: "Oylik statistika" })
  @ApiQuery({ name: 'month', example: '2024-03' })
  getStats(@Query('month') month: string) {
    return this.paymentsService.getMonthlyStats(month);
  }

  @Get('student/:studentId')
  @ApiOperation({ summary: "O'quvchi to'lovlari" })
  getStudentPayments(@Param('studentId', ParseIntPipe) studentId: number) {
    return this.paymentsService.getStudentPayments(studentId);
  }

  @Get(':id')
  @ApiOperation({ summary: "To'lov ma'lumotlari" })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.paymentsService.findOne(id);
  }

  @Put(':id')
  @ApiOperation({ summary: "To'lovni yangilash" })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdatePaymentDto) {
    return this.paymentsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: "To'lovni o'chirish" })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.paymentsService.remove(id);
  }
}