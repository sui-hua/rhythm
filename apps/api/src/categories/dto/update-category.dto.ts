import { createZodDto } from "nestjs-zod";
import { createCategorySchema } from "./create-category.dto.js";

export class UpdateCategoryDto extends createZodDto(createCategorySchema.partial()) { }
