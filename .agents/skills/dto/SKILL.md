---
name: dto
description: 在新增、修改或重构 NestJS 模块的请求入参与响应 DTO 时触发，统一 nestjs-zod 命名、文件组织与编解码规范。
---

# NestJS DTO 设计与实现规范

## 核心定位

为当前后端项目 `apps/api` 提供统一的 DTO 设计、命名、文件组织、编解码映射与校验标准，确保所有业务模块的入参校验与出参序列化风格一致、可复用且类型安全。

## 核心准则

- **统一校验与序列化入口**：全项目使用 `zod` 与 `nestjs-zod` 的 `createZodDto` 声明全部入参与出参 DTO，直接配合全局 `ZodValidationPipe` 与 `ZodSerializerInterceptor` 生效。
- **职责驱动命名**：请求体按业务动作命名为 `<动词><资源>Dto`，使用 `Create`、`Update`、`Save`、`Archive`、`Toggle` 等领域动词；查询参数命名为 `Query<资源>Dto`；路径参数命名为 `<资源>ParamDto`；响应出参命名为 `<资源>[场景]ResponseDto`。
- **适度合并文件**：主资源基础增改与状态变更入参按操作分文件放置，主资源响应统一归并到 `<资源>-response.dto.ts`；子资源的路径参数、查询参数与请求体入参统一归并到 `<资源>.dto.ts`，子资源响应统一归并到 `<资源>-response.dto.ts`。
- **日期时间统一编解码**：日期与时间字段统一复用 `common/utils/date.util.ts` 导出的 `dateCodec` 与 `timeCodec`，保持入参字符串转 `Date` 与出参 `Date` 转字符串链路一致。
- **响应显式开启编解码**：包含 `dateCodec`、`timeCodec` 或任何编解码逻辑的响应 DTO，必须在 `createZodDto(schema, { codec: true })` 中传入 `{ codec: true }`，并在控制器方法上标注 `@ZodResponse`。
- **对齐 Prisma 真实类型**：数据库可空字段在响应 Schema 中使用 `.nullable()` 匹配 `T | null`；列表项或详情响应通过基础响应 Schema 调用 `.extend()` 派生。
- **保持基础 Schema 纯净**：需要供 `UpdateXxxDto` 调用 `.partial()` 派生的基础入参 Schema，只保留纯字段校验规则，避免在基础 Schema 上挂载 `.refine()`，并在可选更新字段上省略 `.default()`，防止空字段覆盖已有数据。
- **兼容空请求体场景**：允许无请求体直接调用的写接口，在请求体 Schema 外层使用 `.prefault({})` 将 `undefined` 规范化为空对象。

## 分阶段执行流程

### 1. 规划目录与命名

确定目标字段所属资源，并按模块下 `dto/` 目录归类：
- 主资源入参：`create-<资源>.dto.ts`、`update-<资源>.dto.ts`、`query-<资源>.dto.ts`，以及特定业务动作如 `archive-<资源>.dto.ts`、`toggle-<资源>.dto.ts`
- 主资源出参：`<资源>-response.dto.ts`，集中存放 `XxxResponseDto`、`XxxListResponseDto`、`XxxDetailResponseDto`
- 子资源入参与出参：分别集中放入 `<子资源>.dto.ts` 与 `<子资源>-response.dto.ts`

### 2. 编写入参 Schema 与 DTO

按数据来源编写对应 Schema 并导出 Schema 与 DTO 类：
- **请求体校验**：使用 `z.object(...)` 定义字段规则，枚举直接使用生成的 Prisma 枚举 `z.enum(...)`，时间与日期字段传入 `timeCodec` 与 `dateCodec`；需要兼容空请求体时附加 `.prefault({})`。
- **部分更新派生**：`UpdateXxxDto` 直接由 `createXxxSchema.partial()` 派生，复用全部字段级规则。
- **路径与查询参数**：路径参数如 `@Param() { date }: HabitLogParamDto` 使用包含对应键名的 `z.object(...)`；查询参数使用 `QueryXxxDto` 对接 `@Query()`。

### 3. 编写出参 Schema 与 ResponseDto

围绕实际接口返回结构定义响应契约：
- 抽离主资源基础响应 Schema，包含稳定返回的公共字段，并同步配置 `timeCodec` / `dateCodec`。
- 列表项、详情等扩展视图在基础响应 Schema 上通过 `.extend(...)` 追加字段。
- Prisma 可空列使用 `.nullable()` 声明，确保与 Service 返回类型完全匹配。
- 所有出参类统一以 `{ codec: true }` 调用 `createZodDto`，在 Controller 上通过 `@ZodResponse({ type: XxxResponseDto })` 或 `@ZodResponse({ type: [XxxListResponseDto] })` 绑定。

### 4. 核验类型与静态检查

完成控制器与 DTO 绑定后执行以下检查命令：
- 运行类型检查：
  ```bash
  pnpm --filter api exec tsc --noEmit
  ```
- 运行静态检查：
  ```bash
  pnpm --filter api lint
  ```

## 交付核验清单

- 文件位置与命名严格符合所属资源的入参、参数、出参约定，无过碎小文件。
- 所有请求入参与响应出参均通过 `createZodDto` 定义并正确挂载控制器装饰器。
- 日期时间字段统一使用 `dateCodec` / `timeCodec`，且对应响应 DTO 已配置 `{ codec: true }`。
- 数据库可空字段在响应 Schema 中使用 `.nullable()`，局部更新 Schema 派生自无 `.refine()` 的纯基础 Schema。
- `pnpm --filter api exec tsc --noEmit` 与 `pnpm --filter api lint` 均通过且无新增错误或警告。
