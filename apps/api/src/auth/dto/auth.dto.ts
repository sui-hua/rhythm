import { createZodDto } from "nestjs-zod";
import { z } from "zod";

export const AuthSchema = z.object({
  phone: z.string().regex(/^1[3-9]\d{9}$/, '请输入有效的11位手机号码'),
  password: z.string().min(6, '密码长度不能少于6位').max(32, '密码不能超过32位'),
})

export class AuthDto extends createZodDto(AuthSchema) { }