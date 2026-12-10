import z from "zod";
import { dateCodec } from "../../common/utils/date.util.js";
import { createZodDto } from "nestjs-zod";

export const habitLogResponseSchema = z.object({
  id: z.uuid(),
  date: dateCodec,
  remark: z.string().nullable()
})

export class HabitLogResponseDto extends createZodDto(habitLogResponseSchema, { codec: true }) { }