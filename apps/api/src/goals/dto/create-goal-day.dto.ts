import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { dateCodec, timeCodec } from '../../common/utils/date.util.js';

export const createGoalDaySchema = z.object({
  date: dateCodec,
  title: z.string().trim().min(1, '日目标名称不能为空'),
  time: timeCodec.optional(),
  duration: z.coerce.number().int().min(1, '执行时长必须大于 0').optional(),
});

export class CreateGoalDayDto extends createZodDto(createGoalDaySchema) {}
