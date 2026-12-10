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

export const habitListResponseSchema = habitResponseSchema.extend({
  completedCount: z.number(),
});

export const habitDetailResponseSchema = habitResponseSchema.extend({
  streak: z.number(),
  completedCount: z.number(),
});

export class HabitResponseDto extends createZodDto(habitResponseSchema, { codec: true }) { }

export class HabitListResponseDto extends createZodDto(habitListResponseSchema, { codec: true }) { }

export class HabitDetailResponseDto extends createZodDto(habitDetailResponseSchema, { codec: true }) { }