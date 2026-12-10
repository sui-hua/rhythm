import { createHabitSchema } from './create-habit.dto.js';
import { createZodDto } from 'nestjs-zod';

export class UpdateHabitDto extends createZodDto(createHabitSchema.partial()) { }
