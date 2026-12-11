import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { timeCodec } from '../../common/utils/date.util.js';

export const goalMonthResponseSchema = z.object({
  id: z.string(),
  month: z.number(),
  title: z.string(),
  progress: z.number(),
  time: timeCodec,
  duration: z.number(),
});

export class GoalMonthResponseDto extends createZodDto(goalMonthResponseSchema, { codec: true }) {}
