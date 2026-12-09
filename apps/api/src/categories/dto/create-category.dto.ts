import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, '分类名称不能为空'),
  sortOrder: z.coerce.number().int().optional()
})

export class CreateCategoryDto extends createZodDto(createCategorySchema) { }