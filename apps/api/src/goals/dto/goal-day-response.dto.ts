import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { dateCodec, timeCodec } from '../../common/utils/date.util.js';

export const goalDayResponseSchema = z.object({
  id: z.string(),
  date: dateCodec,
  day: z.number(),
  title: z.string(),
  completed: z.boolean(),
  time: timeCodec,
  duration: z.number(),
});

export class GoalDayResponseDto extends createZodDto(goalDayResponseSchema, { codec: true }) {}

export const toggleGoalDayResponseSchema = z.object({
  id: z.string(),
  completed: z.boolean(),
  progress: z.number(),
});

export class ToggleGoalDayResponseDto extends createZodDto(toggleGoalDayResponseSchema) {}
