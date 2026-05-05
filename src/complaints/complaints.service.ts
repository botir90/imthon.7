import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Complaint } from './entities/complaint.entity';
import { CreateComplaintDto, UpdateComplaintDto } from './dto/complaint.dto';

@Injectable()
export class ComplaintsService {
  constructor(
    @InjectRepository(Complaint)
    private readonly complaintRepo: Repository<Complaint>,
  ) {}

  async create(dto: CreateComplaintDto): Promise<Complaint> {
    const complaint = this.complaintRepo.create(dto);
    return await this.complaintRepo.save(complaint);
  }

  async findAll(page = 1, limit = 10, isRead?: boolean, date?: string) {
    const skip = (page - 1) * limit;

    const qb = this.complaintRepo
      .createQueryBuilder('complaint')
      .orderBy('complaint.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (isRead !== undefined) {
      qb.andWhere('complaint.isRead = :isRead', { isRead });
    }

    if (date) {
      qb.andWhere('DATE(complaint.createdAt) = :date', { date });
    }

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: number): Promise<Complaint> {
    const complaint = await this.complaintRepo.findOne({ where: { id } });
    if (!complaint) throw new NotFoundException('Murojat topilmadi');
    return complaint;
  }

  async markAsRead(id: number): Promise<Complaint> {
    const complaint = await this.findOne(id);
    complaint.isRead = true;
    return await this.complaintRepo.save(complaint);
  }

  async update(id: number, dto: UpdateComplaintDto): Promise<Complaint> {
    const complaint = await this.findOne(id);
    Object.assign(complaint, dto);
    return await this.complaintRepo.save(complaint);
  }

  async remove(id: number): Promise<{ message: string }> {
    const complaint = await this.findOne(id);
    await this.complaintRepo.remove(complaint);
    return { message: 'Murojat o\'chirildi' };
  }

  async getUnreadCount(): Promise<{ count: number }> {
    const count = await this.complaintRepo.count({ where: { isRead: false } });
    return { count };
  }
}