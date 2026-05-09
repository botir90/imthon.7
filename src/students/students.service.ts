import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Student } from './entities/student.entity';
import { CreateStudentDto, UpdateStudentDto } from './dto/student.dto';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student)
    private readonly studentRepo: Repository<Student>,
  ) {}

 async create(dto: CreateStudentDto, photo?: string): Promise<any> {
  const student = this.studentRepo.create({ ...dto, photo });
  await this.studentRepo.save(student);
  const { password, ...result } = student;
  return result;
}
  async findAll(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};
    if (search) where.fullName = ILike(`%${search}%`);

    const [data, total] = await this.studentRepo.findAndCount({
      where,
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<Student> {
    const student = await this.studentRepo.findOne({ where: { id } });
    if (!student) throw new NotFoundException(`O'quvchi topilmadi`);
    return student;
  }

  async update(id: number, dto: UpdateStudentDto, photo?: string): Promise<Student> {
    const student = await this.findOne(id);
    Object.assign(student, dto);
    if (photo) student.photo = photo;
    return await this.studentRepo.save(student);
  }

  async remove(id: number): Promise<{ message: string }> {
    const student = await this.findOne(id);
    await this.studentRepo.remove(student);
    return { message: 'O\'quvchi o\'chirildi' };
  }

  async findByGroup(groupId: number): Promise<Student[]> {
    return await this.studentRepo.find({
      where: { groupId, isActive: true },
      order: { fullName: 'ASC' },
    });
  }
}