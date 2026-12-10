import { Injectable } from '@nestjs/common';
import { CreateHabitDto } from './dto/create-habit.dto.js';
import { UpdateHabitDto } from './dto/update-habit.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserContextService } from '../common/context/user-context.service.js';

@Injectable()
export class HabitsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userContext: UserContextService
  ) { }

  create(createHabitDto: CreateHabitDto) {
    return this.prisma.habit.create({
      data: {
        ...createHabitDto,
        user: {
          connect: {
            id: this.userContext.getUserId()
          }
        }
      }
    })
  }

  async findAll() {
    const habits = await this.prisma.habit.findMany({
      where: { userId: this.userContext.getUserId() },
      include: { _count: { select: { logs: true } } },
      orderBy: [{ archived: 'asc' }, { time: 'asc' }]
    });

    return habits.map(({ _count, ...habit }) => ({
      ...habit,
      completedCount: _count.logs
    }))
  }

  findOne(id: number) {
    return `This action returns a #${id} habit`;
  }

  update(id: number, updateHabitDto: UpdateHabitDto) {
    return `This action updates a #${id} habit`;
  }

  remove(id: number) {
    return `This action removes a #${id} habit`;
  }
}
