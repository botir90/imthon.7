import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Student } from '../students/entities/student.entity';
import { Group } from '../groups/entities/group.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Attendance } from '../attendance/entities/attendance.entity';
import { Complaint } from '../complaints/entities/complaint.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Student, Group, Payment, Attendance, Complaint]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}