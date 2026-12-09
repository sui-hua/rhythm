# 后端开发执行清单

---

## 阶段 0：基础设施与全局层

### 0.1 封装全局 Prisma 模块
- [x] 创建 `apps/api/src/prisma/prisma.service.ts`，继承 `PrismaClient` 并挂载生命周期方法 `$connect()` 与 `$disconnect()`
- [x] 创建 `apps/api/src/prisma/prisma.module.ts`，声明 `@Global()` 并导出 `PrismaService`
- [x] 在 `apps/api/src/app.module.ts` 中注册 `PrismaModule`，验证数据库连接

### 0.2 全局通用切面与基础中间件
- [x] 创建 `apps/api/src/common/interceptor/transform.interceptor.ts`，统一响应格式为 `{ code: 200, message: "success", data }`（无数据兜底 `null`），在 `AppModule` 注册为 `APP_INTERCEPTOR`
- [x] 创建 `apps/api/src/common/filter/all-exception.filter.ts`，统一处理 Zod / HTTP / Prisma / 未知异常，在 `AppModule` 注册为 `APP_FILTER`
- [x] 安装 `zod` 与 `nestjs-zod`，在 `AppModule` 中注册为 `APP_PIPE` 开启强类型入参校验
- [x] 安装 `@nestjs/config`，在 `AppModule` 中注册为全局配置模块
- [x] 安装并配置 `nestjs-cls`，在 `AppModule` 中开启全链路请求上下文
- [ ] 集成 `nestjs-pino` 极速结构化日志，并与 `nestjs-cls` 联动自动为每行日志注入 `reqId` 与 `userId`
- [x] 安装并配置 `@nestjs/swagger`，启用 `patchNestjsSwagger()` 实现基于 Zod DTO 的自动化 OpenAPI 文档生成
- [ ] （可选契约层）基于 Swagger 产出的 OpenAPI 规范生成类型安全客户端 SDK，供 Monorepo 前端直接调用（当前不实现）

### 0.3 封装全局 Redis 模块与存储清理
- [x] 在 `docker-compose.yml` 中编排 Redis 服务，配置端口与持久化
- [x] 安装 `ioredis`，在 `apps/api/src/redis/` 封装全局 `RedisModule` 与 `RedisService`（挂载生命周期）并在 `AppModule` 引入
- [x] 从 `schema.prisma` 移除无用会话表 `SysRefreshToken`，同步更新数据库并重新生成 Prisma 客户端

---

## 阶段 1：认证与用户模块 (AuthModule / UserModule)

### 1.1 依赖安装与请求上下文 (CLS)
- [x] 安装 `@nestjs/jwt`、`bcryptjs`、`@types/bcryptjs`、`nestjs-cls`
- [x] 在 `AppModule` 引入 `ClsModule.forRoot({ global: true, middleware: { mount: true } })`，配置全链路上下文透传
- [x] 基于 `nestjs-zod` 编写认证 Schema 与 DTO（`login.dto.ts`、`refresh-token.dto.ts`）

### 1.2 认证接口实现（登录即注册一体化，Redis 托管会话）
- [x] `POST /api/auth/login`：登录与自动注册（未注册则加盐哈希入库，已注册则核验密码），签发双 Token，将 Refresh Token 存入 Redis 并设置 TTL 自动过期
- [x] `POST /api/auth/refresh`：无感刷新，校验 Redis 中旧 Refresh Token，生成新双 Token 轮转更新 Redis（刷新 TTL）
- [x] `POST /api/auth/logout`：退出登录，校验后删除 Redis 中当前会话对应的 Refresh Token

### 1.3 原生鉴权守卫与装饰器（零 Passport 冗余）
- [x] 创建 `apps/api/src/common/guards/jwt-auth.guard.ts`，自签自验 JWT，将 `userId` 写入 CLS 上下文，全局挂载为 `APP_GUARD`
- [x] 创建 `apps/api/src/common/decorators/public.decorator.ts`，支持 `@Public()` 豁免登录检查
- [x] 服务层注入 `UserContextService` 读取 `userId` 识别当前用户

### 1.4 用户模块 (UserModule)
- [x] 创建 `apps/api/src/users/`（`UserModule`、`UserController`、`UserService`）
- [x] `GET /api/users/profile`：获取当前登录用户资料（`id`、`phone`、`name`、`createdAt`）

---

## 阶段 2：通用分类模块 (CategoryModule)

### 2.1 分类管理接口（Zod DTO 校验）
- [x] 基于 `zod` 定义分类入参规则（`CreateCategoryDto`、`UpdateCategoryDto`）
- [x] `GET /api/categories`：从 CLS 获取当前用户，查询其所有分类列表，按 `sortOrder ASC` 排序
- [x] `POST /api/categories`：新建分类（`name`、`sortOrder`），校验同用户下分类名称唯一性
- [x] `PATCH /api/categories/:id`：编辑分类名称或排序权重
- [x] `DELETE /api/categories/:id`：删除分类，关联目标的 `categoryId` 自动置空

---

## 阶段 3：任务模块 (TaskModule)

### 3.1 任务管理接口（Day.js 日期与时间线）
- [x] 调整 `schema.prisma` 中 `Task` 表为 `date` / `time` / `duration` 并执行迁移与客户端生成
- [x] 封装 `apps/api/src/common/utils/date.util.ts`，提供基于 `dayjs` UTC 模式的 `parseDate` / `formatDate` / `parseTime` / `formatTime`
- [x] 基于 `zod`（含 `z.iso.date` / `z.iso.time`）定义任务入参规则（`CreateTaskDto`、`UpdateTaskDto`、`ToggleTaskDto`、`QueryTaskDto`）
- [x] `GET /api/tasks?date=YYYY-MM-DD`：按 `date` 查询当天任务列表（`time` 升序），格式化 `time` 返回
- [x] `POST /api/tasks`：新建任务（`date`、`title`、`time`、`duration`）
- [x] `PATCH /api/tasks/:id`：编辑任务（`date`、`title`、`time`、`duration`）
- [x] `PATCH /api/tasks/:id/toggle`：切换任务完成状态（`completed`）
- [x] `DELETE /api/tasks/:id`：删除任务

---

## 阶段 4：习惯模块 (HabitModule)

### 4.1 习惯管理
- [ ] 基于 `zod` 定义习惯入参规则（校验 `HabitRepeatType` 枚举与 `repeatDays` 数组范围）
- [ ] `GET /api/habits`：查询当前用户全部习惯列表及累计打卡次数 `completedCount`
- [ ] `GET /api/habits/:id`：查询单条习惯详情，动态计算 `streak`、`completedCount`、`completionRate`
- [ ] `POST /api/habits`：新建习惯，设定重复规则（`repeatType`、`repeatDays`）与排期时长
- [ ] `PATCH /api/habits/:id`：编辑习惯配置
- [ ] `PATCH /api/habits/:id/archive`：归档 / 取消归档习惯（`archived`）
- [ ] `DELETE /api/habits/:id`：删除习惯及其所有历史打卡记录

### 4.2 习惯打卡与月度明细
- [ ] `POST /api/habits/:id/checkin`：按日幂等打卡（可选传 `date`、`remark`，默认当天），返回打卡记录及最新 `streak`、`completedCount`
- [ ] `DELETE /api/habits/:id/checkin?date=YYYY-MM-DD`：取消指定日期打卡
- [ ] `GET /api/habits/:id/logs?month=YYYY-MM`：查询习惯指定月份的打卡日期列表（`completedDays`）与明细记录（`logs`）

---

## 阶段 5：目标模块 (GoalModule)

### 5.1 目标管理（第一层）
- [ ] 基于 `zod` 定义目标入参规则（`CreateGoalDto`、`UpdateGoalDto`）
- [ ] `GET /api/goals`：获取目标列表及所属分类，后端聚合计算目标完成进度 `progress`
- [ ] `POST /api/goals`：新建目标（`title`、`categoryId`、`startMonth`、`endMonth`、`time`、`duration`、`carryOverLookbackDays`），并按起止月份自动初始化月度目标
- [ ] `PATCH /api/goals/:id`：编辑目标配置，月份变更时同步调整月度目标
- [ ] `DELETE /api/goals/:id`：删除目标，级联删除月度目标与日度目标

### 5.2 月度目标与日度目标（第二、三层）
- [ ] `GET /api/goals/:goalId/months`：获取某目标的月度目标列表及各月进度 `progress`
- [ ] `PATCH /api/goal-months/:id`：编辑月度目标标题与排期
- [ ] `GET /api/goal-months/:monthId/days`：获取某月度目标下的日度目标列表
- [ ] `POST /api/goal-months/:monthId/days`：新建日度目标
- [ ] `PATCH /api/goal-days/:id/toggle`：切换日度目标完成状态，并返回父级目标更新后的 `progress`

---

## 阶段 6：总结与系统报表模块 (SummaryModule / ReportModule)

### 6.1 结构化复盘总结
- [ ] 基于 `zod` 定义复盘入参规则（`periodType`、`date`、`content.{ done, improve, tomorrow }`）
- [ ] `GET /api/summaries?periodType=xxx`：按周期查询复盘列表（`DAILY` | `WEEKLY` | `MONTHLY` | `YEARLY`）
- [ ] `POST /api/summaries`：提交复盘总结，服务端根据 `periodType` 与 `date` 自动计算 `periodStart` / `periodEnd` 并统计 `taskCompletionRate` / `completedHabitCount`

### 6.2 系统日报状态
- [ ] `GET /api/reports/daily/status?date=YYYY-MM-DD`：查询当天日报是否已生成 / 已播报
- [ ] `POST /api/reports/daily/record`：记录当天日报状态并落库 `daily_report_log`

---

## 阶段 7：今日日程聚合模块 (ScheduleModule)

- [ ] `GET /api/schedule?date=YYYY-MM-DD`：按日期聚合当天 `tasks`、命中重复规则且未归档的 `habits`（附带当日打卡状态 `completed`），以及当日（含结转期内未完成的）`goalDays`
