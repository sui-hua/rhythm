import { createZodDto } from 'nestjs-zod'
import { z } from 'zod'
import { parseDate } from '../../common/utils/date.util.js'

export const queryTaskSchema = z.object({
  date: z.iso.date().transform(parseDate)
})

export class QueryTaskDto extends createZodDto(queryTaskSchema) { }