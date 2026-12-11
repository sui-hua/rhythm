import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const toggleGoalDaySchema = z.object({
  completed: z.boolean(),
});

export class ToggleGoalDayDto extends createZodDto(toggleGoalDaySchema) {}
