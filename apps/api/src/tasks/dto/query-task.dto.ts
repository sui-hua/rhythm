import { createZodDto } from 'nestjs-zod'
import { z } from 'zod'
import { dateCodec } from '../../common/utils/date.util.js'

export const queryTaskSchema = z.object({
  date: dateCodec
})

export class QueryTaskDto extends createZodDto(queryTaskSchema) { }