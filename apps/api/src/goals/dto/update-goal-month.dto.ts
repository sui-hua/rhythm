import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { timeCodec } from '../../common/utils/date.util.js';

export const updateGoalMonthSchema = z.object({
  title: z.string().trim().optional(),
  time: timeCodec.optional(),
  duration: z.coerce.number().int().min(1, '执行时长必须大于 0').optional(),
});

export class UpdateGoalMonthDto extends createZodDto(updateGoalMonthSchema) {}
