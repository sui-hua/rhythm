import { createZodDto } from 'nestjs-zod'
import { z } from 'zod'

const archiveHabitSchema = z.object({ archived: z.boolean() })

export class ArchiveHabitDto extends createZodDto(archiveHabitSchema) { }