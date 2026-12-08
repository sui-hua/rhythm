import { createZodDto } from "nestjs-zod";
import { CreateCategorySchema } from "./create-category.dto.js";

export class UpdateCategoryDto extends createZodDto(CreateCategorySchema.partial()) { }
