import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

export const toggleTaskSchema = z.object({
  completed: z.boolean(),
});

export class ToggleTaskDto extends createZodDto(toggleTaskSchema) {}