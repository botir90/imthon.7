import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Student } from '../students/entities/student.entity';
import { Group } from '../groups/entities/group.entity';
import { Payment } from '../payments/entities/payment.entity';
import { Attendance } from '../attendance/entities/attendance.entity';
import { Complaint } from '../complaints/entities/complaint.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,

    @InjectRepository(Group)
    private readonly groupRepo: Repository<Group>,

    @InjectRepository(Payment)
    private readonly paymentRepo: Repository<Payment>,

    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,

    @InjectRepository(Complaint)
    private readonly complaintRepo: Repository<Complaint>,
  ) {}

  async getStats() {
    const today = new Date().toISOString().split('T')[0];
    const currentMonth = new Date().toISOString().slice(0, 7);

    // Jami o'quvchilar
    const totalStudents = await this.studentRepo.count({ where: { isActive: true } });

    // Jami guruhlar
    const totalGroups = await this.groupRepo.count({ where: { isActive: true } });

    // Bu oylik to'lovlar
    const monthlyPayment = await this.paymentRepo
      .createQueryBuilder('payment')
      .select('SUM(payment.amount)', 'total')
      .addSelect('COUNT(payment.id)', 'count')
      .where("TO_CHAR(payment.paymentDate, 'YYYY-MM') = :month", { month: currentMonth })
      .getRawOne();

    // Bugungi davomat
    const todayAttendance = await this.attendanceRepo
      .createQueryBuilder('att')
      .select('COUNT(*)', 'total')
      .addSelect('SUM(CASE WHEN att.isPresent = true THEN 1 ELSE 0 END)', 'present')
      .where('DATE(att.date) = :today', { today })
      .getRawOne();

    // O'qilmagan murojatlar
    const unreadComplaints = await this.complaintRepo.count({ where: { isRead: false } });

    return {
      totalStudents,
      totalGroups,
      monthlyPayment: {
        total: monthlyPayment?.total || 0,
        count: monthlyPayment?.count || 0,
      },
      todayAttendance: {
        total: todayAttendance?.total || 0,
        present: todayAttendance?.present || 0,
        percentage:
          todayAttendance?.total > 0
            ? Math.round((todayAttendance.present / todayAttendance.total) * 100)
            : 0,
      },
      unreadComplaints,
    };
  }
}