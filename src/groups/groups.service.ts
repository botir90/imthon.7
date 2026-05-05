import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Group } from './entities/group.entity';
import { CreateGroupDto, UpdateGroupDto } from './dto/group.dto';

@Injectable()
export class GroupsService {
  constructor(
    @InjectRepository(Group)
    private readonly groupRepo: Repository<Group>,
  ) {}

  async create(dto: CreateGroupDto, teacherPhoto?: string): Promise<Group> {
    const group = this.groupRepo.create({ ...dto, teacherPhoto });
    return await this.groupRepo.save(group);
  }

  async findAll(page = 1, limit = 10, search?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};
    if (search) where.direction = ILike(`%${search}%`);

    const [data, total] = await this.groupRepo.findAndCount({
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

  async findOne(id: number): Promise<Group> {
    const group = await this.groupRepo.findOne({ where: { id } });
    if (!group) throw new NotFoundException('Guruh topilmadi');
    return group;
  }

  async update(id: number, dto: UpdateGroupDto, teacherPhoto?: string): Promise<Group> {
    const group = await this.findOne(id);
    Object.assign(group, dto);
    if (teacherPhoto) group.teacherPhoto = teacherPhoto;
    return await this.groupRepo.save(group);
  }

  async remove(id: number): Promise<{ message: string }> {
    const group = await this.findOne(id);
    await this.groupRepo.remove(group);
    return { message: 'Guruh o\'chirildi' };
  }
}