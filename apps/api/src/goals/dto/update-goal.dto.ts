import { createZodDto } from 'nestjs-zod';
import { goalBaseSchema } from './create-goal.dto.js';

export const updateGoalSchema = goalBaseSchema.partial().refine(
  (data) =>
    data.startMonth === undefined ||
    data.endMonth === undefined ||
    data.startMonth <= data.endMonth,
  {
    message: '起始月份不能大于结束月份',
    path: ['endMonth'],
  },
);

export class UpdateGoalDto extends createZodDto(updateGoalSchema) {}
