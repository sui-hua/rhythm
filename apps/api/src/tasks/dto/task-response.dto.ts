import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { dateCodec, timeCodec } from '../../common/utils/date.util.js';

export const taskResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  date: dateCodec,
  time: timeCodec,
  duration: z.number(),
  completed: z.boolean(),
});

export class TaskResponseDto extends createZodDto(taskResponseSchema, { codec: true }) { }