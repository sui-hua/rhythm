import { z } from 'zod'
import { HabitRepeatType } from '../../generated/prisma/enums.js'
import { createZodDto } from 'nestjs-zod'
import { timeCodec } from '../../common/utils/date.util.js'

export const createHabitSchema = z.object({
  title: z.string().trim().min(1, '习惯名称不能为空'),
  time: timeCodec,
  duration: z.number().int().positive(),
  repeatType: z.enum(HabitRepeatType),
  repeatDays: z.array(z.number().int().min(1).max(31)).optional()
})

export class CreateHabitDto extends createZodDto(createHabitSchema) { }
