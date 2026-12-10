import { Injectable } from '@nestjs/common';
import { CreateHabitDto } from './dto/create-habit.dto.js';
import { UpdateHabitDto } from './dto/update-habit.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { UserContextService } from '../common/context/user-context.service.js';
import { ArchiveHabitDto } from './dto/archive-habit.dto.js';
import { QueryHabitLogDto, SaveHabitLogDto } from './dto/habit-log.dto.js';
import { HabitRepeatType } from '../generated/prisma/enums.js';
import dayjs from 'dayjs';
import { APP_TIMEZONE, formatDate, getMonthDateRange } from '../common/utils/date.util.js';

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

  async findOne(id: string) {
    const habit = await this.prisma.habit.findUniqueOrThrow({
      include: {
        logs: {
          select: { date: true },
          orderBy: { date: 'desc' },
        },
      },
      where: {
        id,
        userId: this.userContext.getUserId(),
      },
    });

    const { logs, ...habitInfo } = habit;

    return {
      ...habitInfo,
      streak: this.calcStreak(habitInfo.repeatType, habitInfo.repeatDays, logs),
      completedCount: logs.length,
    };
  }

  update(id: string, updateHabitDto: UpdateHabitDto) {
    return this.prisma.habit.update({
      data: { ...updateHabitDto },
      where: {
        id,
        userId: this.userContext.getUserId()
      }
    });
  }

  async remove(id: string) {
    await this.prisma.habit.delete({
      where: {
        id,
        userId: this.userContext.getUserId()
      }
    });
  }

  archive(id: string, archiveHabitDto: ArchiveHabitDto) {
    return this.prisma.habit.update({
      select: {
        id: true,
        archived: true
      },
      data: {
        ...archiveHabitDto
      },
      where: {
        id,
        userId: this.userContext.getUserId()
      }
    })
  }

  async saveLog(id: string, saveHabitLogDto: SaveHabitLogDto) {
    return this.prisma.habitLog.create({
      data: {
        habitId: id,
        userId: this.userContext.getUserId(),
        ...saveHabitLogDto
      },
    })
  }

  async removeLog(id: string) {
    await this.prisma.habitLog.delete({
      where: {
        id,
        userId: this.userContext.getUserId(),
      },
    });
  }

  async findLogs(id: string, { month }: QueryHabitLogDto) {
    await this.prisma.habit.findUniqueOrThrow({
      select: { id: true },
      where: {
        id,
        userId: this.userContext.getUserId(),
      },
    });

    const { start, end } = getMonthDateRange(month);

    return this.prisma.habitLog.findMany({
      select: {
        id: true,
        date: true,
        remark: true,
      },
      where: {
        habitId: id,
        userId: this.userContext.getUserId(),
        date: { gte: start, lt: end },
      },
      orderBy: { date: 'desc' },
    });
  }

  /**
   * 从今天起按重复周期往前统计当前连续打卡次数
   */
  private calcStreak(
    repeatType: HabitRepeatType,
    repeatDays: number[],
    logs: { date: Date }[],
  ): number {
    if (logs.length === 0) return 0;

    // 统一成 YYYY-MM-DD 字符串集合，避免跨时区与时分秒比较偏差
    const logDates = new Set(logs.map((log) => formatDate(log.date)));
    // logs 已按 date 降序排列，最后一条即为最早打卡日期边界
    const earliestDate = formatDate(logs[logs.length - 1].date);

    const today = dayjs().tz(APP_TIMEZONE).startOf('day');
    const todayStr = today.format('YYYY-MM-DD');

    let streak = 0;

    for (let cursor = today; ; cursor = cursor.subtract(1, 'day')) {
      const dateStr = cursor.format('YYYY-MM-DD');
      if (dateStr < earliestDate) break;

      // 非应打卡日（如每周一三五习惯里的周二）直接跳过，不计入也不中断连击
      if (!this.isScheduledDay(cursor, repeatType, repeatDays)) continue;

      if (logDates.has(dateStr)) {
        streak += 1;
      } else if (dateStr !== todayStr) {
        // 今天尚未打卡不算断签，跳过后继续从昨天往前统计；昨天及之前漏打则中断
        break;
      }
    }

    return streak;
  }

  /**
   * 判断指定日期是否属于该习惯的应打卡日
   */
  private isScheduledDay(
    date: dayjs.Dayjs,
    repeatType: HabitRepeatType,
    repeatDays: number[],
  ): boolean {
    if (repeatType === HabitRepeatType.DAILY) return true;
    if (repeatType === HabitRepeatType.WEEKLY) {
      return repeatDays.includes(date.isoWeekday());
    }
    return repeatDays.includes(date.date());
  }
}
