import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { timeCodec } from '../../common/utils/date.util.js';

export const goalListResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  progress: z.number(),
});

export class GoalListResponseDto extends createZodDto(goalListResponseSchema) {}

export const goalResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  categoryId: z.string().nullable(),
  startMonth: z.number(),
  endMonth: z.number(),
  time: timeCodec,
  duration: z.number(),
  carryOverLookbackDays: z.number(),
});

export class GoalResponseDto extends createZodDto(goalResponseSchema, { codec: true }) {}
