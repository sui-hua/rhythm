import z from "zod";
import { timeCodec } from "../../common/utils/date.util.js";
import { HabitRepeatType } from "../../generated/prisma/enums.js";
import { createZodDto } from "nestjs-zod";

export const habitResponseSchema = z.object({
  id: z.string(),
  title: z.string(),
  repeatType: z.enum(HabitRepeatType),
  repeatDays: z.array(z.number()),
  time: timeCodec,
  duration: z.number(),
  archived: z.boolean(),
})

export const habitListItemSchema = habitResponseSchema.extend({
  completedCount: z.number(),
});

export class HabitResponseDto extends createZodDto(habitResponseSchema, { codec: true }) { }

export class HabitListItemDto extends createZodDto(habitListItemSchema, { codec: true }) { }