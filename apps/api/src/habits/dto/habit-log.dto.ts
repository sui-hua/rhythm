import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';
import { dateCodec } from '../../common/utils/date.util.js';

const saveHabitLogSchema = z.object({
  date: dateCodec,
  remark: z.string().optional(),
});

const queryHabitLogSchema = z.object({
  month: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, '月份格式应为 YYYY-MM'),
});

export class SaveHabitLogDto extends createZodDto(saveHabitLogSchema) { }

export class QueryHabitLogDto extends createZodDto(queryHabitLogSchema) { }
