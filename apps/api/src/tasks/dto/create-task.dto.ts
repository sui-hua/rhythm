import { createZodDto } from 'nestjs-zod'
import { z } from 'zod'
import { dateCodec, timeCodec } from '../../common/utils/date.util.js'

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, '任务名称不能为空'),
  date: dateCodec,
  time: timeCodec,
  duration: z.coerce.number().int().min(1, '持续时间不能为零')
})

export class CreateTaskDto extends createZodDto(createTaskSchema) { }
