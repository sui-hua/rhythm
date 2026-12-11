import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { timeCodec } from '../../common/utils/date.util.js';

export const goalBaseSchema = z.object({
  title: z.string().trim().min(1, '目标名称不能为空'),
  categoryId: z.uuid().nullish(),
  startMonth: z.coerce.number().int().min(1, '起始月份不能小于 1').max(12, '起始月份不能大于 12'),
  endMonth: z.coerce.number().int().min(1, '结束月份不能小于 1').max(12, '结束月份不能大于 12'),
  time: timeCodec,
  duration: z.coerce.number().int().min(1, '执行时长必须大于 0'),
  carryOverLookbackDays: z.coerce.number().int().min(0, '顺延天数不能小于 0').optional(),
});

export const createGoalSchema = goalBaseSchema.refine(
  (data) => data.startMonth <= data.endMonth,
  {
    message: '起始月份不能大于结束月份',
    path: ['endMonth'],
  },
);

export class CreateGoalDto extends createZodDto(createGoalSchema) {}
