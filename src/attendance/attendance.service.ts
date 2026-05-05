import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Attendance } from './entities/attendance.entity';
import { SaveAttendanceDto } from './dto/attendance.dto';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepo: Repository<Attendance>,
  ) {}

  async saveAttendance(dto: SaveAttendanceDto) {
    const { groupId, date, records } = dto;

    // Avvalgi shu kun davomati o'chiriladi
    await this.attendanceRepo
      .createQueryBuilder()
      .delete()
      .where('groupId = :groupId AND date = :date', { groupId, date })
      .execute();

    // Yangi davomat yozish
    const attendances = records.map((record) =>
      this.attendanceRepo.create({
        groupId,
        date: new Date(date) as any,
        studentId: record.studentId,
        isPresent: record.isPresent,
      }),
    );

    await this.attendanceRepo.save(attendances);
    return { message: 'Davomat saqlandi', saved: attendances.length };
  }

  async getGroupAttendance(groupId: number, date: string) {
    return await this.attendanceRepo.find({
      where: { groupId, date: new Date(date) as any },
      relations: ['student'],
    });
  }

  async getGroupMonthlyAttendance(groupId: number, month: string) {
    const [year, mon] = month.split('-');
    return await this.attendanceRepo
      .createQueryBuilder('att')
      .leftJoinAndSelect('att.student', 'student')
      .where('att.groupId = :groupId', { groupId })
      .andWhere('EXTRACT(YEAR FROM att.date) = :year', { year })
      .andWhere('EXTRACT(MONTH FROM att.date) = :mon', { mon })
      .orderBy('att.date', 'ASC')
      .getMany();
  }

  async getAbsentStudents(groupId: number, date: string) {
    return await this.attendanceRepo.find({
      where: { groupId, date: new Date(date) as any, isPresent: false },
      relations: ['student'],
    });
  }

  async getStudentAttendance(studentId: number, month?: string) {
    const qb = this.attendanceRepo
      .createQueryBuilder('att')
      .where('att.studentId = :studentId', { studentId })
      .orderBy('att.date', 'DESC');

    if (month) {
      const [year, mon] = month.split('-');
      qb.andWhere('EXTRACT(YEAR FROM att.date) = :year', { year });
      qb.andWhere('EXTRACT(MONTH FROM att.date) = :mon', { mon });
    }

    return await qb.getMany();
  }
}