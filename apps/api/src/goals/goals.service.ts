import { BadRequestException, Injectable } from '@nestjs/common';
import { UserContextService } from '../common/context/user-context.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateGoalDayDto } from './dto/create-goal-day.dto.js';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { ToggleGoalDayDto } from './dto/toggle-goal-day.dto.js';
import { UpdateGoalMonthDto } from './dto/update-goal-month.dto.js';
import { UpdateGoalDto } from './dto/update-goal.dto.js';

@Injectable()
export class GoalsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly userContext: UserContextService,
  ) {}

  async create(createGoalDto: CreateGoalDto) {
    const userId = this.userContext.getUserId();
    await this.assertCategoryOwnership(userId, createGoalDto.categoryId);

    const { startMonth, endMonth, time, duration } = createGoalDto;

    return this.prisma.goal.create({
      data: {
        ...createGoalDto,
        userId,
        months: {
          create: Array.from(
            { length: endMonth - startMonth + 1 },
            (_, i) => ({
              userId,
              month: startMonth + i,
              title: '',
              time,
              duration,
            }),
          ),
        },
      },
    });
  }

  async findAll() {
    const goals = await this.prisma.goal.findMany({
      where: { userId: this.userContext.getUserId() },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        months: {
          select: {
            days: {
              select: { completed: true },
            },
          },
        },
      },
    });

    return goals.map(({ months, ...goal }) => ({
      ...goal,
      progress: this.calcProgress(months.flatMap((m) => m.days)),
    }));
  }

  findOne(id: string) {
    return this.prisma.goal.findUniqueOrThrow({
      where: {
        id,
        userId: this.userContext.getUserId(),
      },
    });
  }

  async update(id: string, updateGoalDto: UpdateGoalDto) {
    const userId = this.userContext.getUserId();
    await this.assertCategoryOwnership(userId, updateGoalDto.categoryId);

    const existing = await this.prisma.goal.findUniqueOrThrow({
      where: { id, userId },
      select: { startMonth: true, endMonth: true },
    });

    const nextStart = updateGoalDto.startMonth ?? existing.startMonth;
    const nextEnd = updateGoalDto.endMonth ?? existing.endMonth;
    if (nextStart > nextEnd) {
      throw new BadRequestException('起始月份不能大于结束月份');
    }

    const monthChanged =
      nextStart !== existing.startMonth || nextEnd !== existing.endMonth;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.goal.update({
        where: { id, userId },
        data: updateGoalDto,
      });

      if (!monthChanged) return updated;

      await tx.goalMonth.deleteMany({
        where: {
          goalId: id,
          userId,
          OR: [{ month: { lt: nextStart } }, { month: { gt: nextEnd } }],
        },
      });

      const currentMonths = await tx.goalMonth.findMany({
        where: { goalId: id, userId },
        select: { month: true },
      });
      const existingSet = new Set(currentMonths.map((m) => m.month));

      const missingMonths: Array<{
        goalId: string;
        userId: string;
        month: number;
        title: string;
        time: Date;
        duration: number;
      }> = [];
      for (let month = nextStart; month <= nextEnd; month++) {
        if (!existingSet.has(month)) {
          missingMonths.push({
            goalId: id,
            userId,
            month,
            title: '',
            time: updated.time,
            duration: updated.duration,
          });
        }
      }

      if (missingMonths.length > 0) {
        await tx.goalMonth.createMany({ data: missingMonths });
      }

      return updated;
    });
  }

  async remove(id: string) {
    await this.prisma.goal.delete({
      where: {
        id,
        userId: this.userContext.getUserId(),
      },
    });
  }

  async findMonths(goalId: string) {
    const userId = this.userContext.getUserId();
    await this.prisma.goal.findUniqueOrThrow({
      where: { id: goalId, userId },
      select: { id: true },
    });

    const months = await this.prisma.goalMonth.findMany({
      where: { goalId, userId },
      orderBy: { month: 'asc' },
      select: {
        id: true,
        month: true,
        title: true,
        time: true,
        duration: true,
        days: {
          select: { completed: true },
        },
      },
    });

    return months.map(({ days, ...month }) => ({
      ...month,
      progress: this.calcProgress(days),
    }));
  }

  async updateMonth(id: string, updateGoalMonthDto: UpdateGoalMonthDto) {
    const { days, ...month } = await this.prisma.goalMonth.update({
      where: {
        id,
        userId: this.userContext.getUserId(),
      },
      data: updateGoalMonthDto,
      include: {
        days: {
          select: { completed: true },
        },
      },
    });

    return {
      ...month,
      progress: this.calcProgress(days),
    };
  }

  async findDays(monthId: string) {
    const userId = this.userContext.getUserId();
    await this.prisma.goalMonth.findUniqueOrThrow({
      where: { id: monthId, userId },
      select: { id: true },
    });

    const days = await this.prisma.goalDay.findMany({
      where: { goalMonthId: monthId, userId },
      orderBy: [{ date: 'asc' }, { time: 'asc' }],
    });

    return days.map((item) => this.withDayNumber(item));
  }

  async createDay(monthId: string, createGoalDayDto: CreateGoalDayDto) {
    const userId = this.userContext.getUserId();
    const goalMonth = await this.prisma.goalMonth.findUniqueOrThrow({
      where: { id: monthId, userId },
      select: { id: true, time: true, duration: true },
    });

    const created = await this.prisma.goalDay.create({
      data: {
        goalMonthId: monthId,
        userId,
        title: createGoalDayDto.title,
        date: createGoalDayDto.date,
        time: createGoalDayDto.time ?? goalMonth.time,
        duration: createGoalDayDto.duration ?? goalMonth.duration,
      },
    });

    return this.withDayNumber(created);
  }

  toggleDay(id: string, toggleGoalDayDto: ToggleGoalDayDto) {
    const userId = this.userContext.getUserId();

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.goalDay.update({
        where: { id, userId },
        data: { completed: toggleGoalDayDto.completed },
        select: {
          id: true,
          completed: true,
          goalMonth: {
            select: { goalId: true },
          },
        },
      });

      const allDays = await tx.goalDay.findMany({
        where: {
          userId,
          goalMonth: { goalId: updated.goalMonth.goalId },
        },
        select: { completed: true },
      });

      return {
        id: updated.id,
        completed: updated.completed,
        progress: this.calcProgress(allDays),
      };
    });
  }

  private async assertCategoryOwnership(userId: string, categoryId?: string | null) {
    if (!categoryId) return;
    await this.prisma.category.findUniqueOrThrow({
      where: { id: categoryId, userId },
      select: { id: true },
    });
  }

  private calcProgress(days: Array<{ completed: boolean }>): number {
    if (days.length === 0) return 0;
    const completedCount = days.filter((d) => d.completed).length;
    return Math.round((completedCount / days.length) * 100);
  }

  private withDayNumber<T extends { date: Date }>(item: T) {
    return {
      ...item,
      day: item.date.getUTCDate(),
    };
  }
}
