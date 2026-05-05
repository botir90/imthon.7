import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User, UserRole } from './entities/user.entity';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const exists = await this.userRepo.findOne({ where: { login: dto.login } });
    if (exists) throw new ConflictException('Bu login allaqachon band');

    const user = this.userRepo.create({
      ...dto,
      role: UserRole.SUPER_ADMIN,
    });
    await this.userRepo.save(user);

    const token = this.jwtService.sign({ sub: user.id, login: user.login, role: user.role });
    const { password, ...result } = user;
    return { user: result, token };
  }

  async login(dto: LoginDto) {
    const user = await this.userRepo.findOne({ where: { login: dto.login } });
    if (!user) throw new UnauthorizedException('Login yoki parol noto\'g\'ri');

    const isMatch = await bcrypt.compare(dto.password, user.password);
    if (!isMatch) throw new UnauthorizedException('Login yoki parol noto\'g\'ri');

    if (!user.isActive) throw new UnauthorizedException('Hisobingiz bloklangan');

    const token = this.jwtService.sign({ sub: user.id, login: user.login, role: user.role });
    const { password, ...result } = user;
    return { user: result, token };
  }

  async getProfile(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new UnauthorizedException('Foydalanuvchi topilmadi');
    const { password, ...result } = user;
    return result;
  }
}