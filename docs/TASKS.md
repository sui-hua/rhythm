# 后端开发执行清单

---

## 阶段 0：基础设施与全局层

### 0.1 封装全局 Prisma 模块
- [x] 创建 `apps/api/src/prisma/prisma.service.ts`，继承 `PrismaClient` 并挂载生命周期方法 `$connect()` 与 `$disconnect()`
- [x] 创建 `apps/api/src/prisma/prisma.module.ts`，声明 `@Global()` 并导出 `PrismaService`
- [x] 在 `apps/api/src/app.module.ts` 中注册 `PrismaModule`，验证数据库连接

### 0.2 全局通用切面与基础中间件
- [x] 创建 `apps/api/src/transform/transform.interceptor.ts`，统一响应格式为 `{ code: 200, message: "success", data }`并在 `AppModule` 注册为 `APP_INTERCEPTOR`
- [x] 创建 `apps/api/src/http-exception/http-exception.filter.ts`，统一处理 HTTP 异常并展开校验提示，在 `AppModule` 注册为 `APP_FILTER`
- [x] 安装 `zod` 与 `nestjs-zod`，在 `AppModule` 中注册为 `APP_PIPE` 开启强类型入参校验
- [x] 安装 `@nestjs/config`，在 `AppModule` 中注册为全局配置模块
- [x] 安装并配置 `nestjs-cls`，在 `AppModule` 中开启全链路请求上下文
- [ ] 集成 `nestjs-pino` 极速结构化日志，并与 `nestjs-cls` 联动自动为每行日志注入 `reqId` 与 `userId`
- [x] 安装并配置 `@nestjs/swagger`，启用 `patchNestjsSwagger()` 实现基于 Zod DTO 的自动化 OpenAPI 文档生成
- [ ] （可选契约层）基于 Swagger 产出的 OpenAPI 规范生成类型安全客户端 SDK，供 Monorepo 前端直接调用（当前不实现）

### 0.3 封装全局 Redis 模块与存储清理
- [x] 在 `docker-compose.yml` 中编排 Redis 服务，配置端口与持久化
- [x] 安装 `ioredis`，在 `apps/api/src/redis/` 封装全局 `RedisModule` 与 `RedisService`（挂载生命周期）并在 `AppModule` 引入
- [ ] 从 `schema.prisma` 移除无用会话表 `SysRefreshToken`，同步更新数据库并重新生成 Prisma 客户端

---

## 阶段 1：用户认证与会话模块 (AuthModule)

### 1.1 依赖安装与请求上下文 (CLS)
- [x] 安装 `@nestjs/jwt`、`bcryptjs`、`@types/bcryptjs`、`nestjs-cls`
- [x] 在 `AppModule` 引入 `ClsModule.forRoot({ global: true, middleware: { mount: true } })`，配置全链路上下文透传
- [x] 基于 `nestjs-zod` 编写认证 Schema 与 DTO（`AuthDto`）

### 1.2 认证接口实现（登录即注册一体化，Redis 托管会话）
- [ ] `POST /api/auth/login`：用户登录与自动注册一体化（若未注册则加盐哈希入库，若已注册则核验密码），签发双 Token（Access Token 15 分钟，Refresh Token 7 天），将 Refresh Token 存入 Redis 并设置 7 天 TTL 自动过期
- [ ] `POST /api/auth/refresh`：无感刷新，校验 Redis 中旧 Refresh Token，生成新双 Token 轮转更新 Redis（刷新 TTL）
- [ ] `POST /api/auth/logout`：用户登出，物理删除 Redis 中的 Refresh Token 键值

### 1.3 原生鉴权守卫与装饰器（零 Passport 冗余）
- [ ] 创建 `apps/api/src/common/guards/jwt-auth.guard.ts`，自签自验 JWT，将 `userId` 写入 CLS 上下文与请求对象，全局挂载为 `APP_GUARD`
- [ ] 创建 `apps/api/src/common/decorators/public.decorator.ts`，支持 `@Public()` 豁免登录检查
- [ ] 创建 `apps/api/src/common/decorators/current-user.decorator.ts`，支持 `@CurrentUser()` 装饰器提取当前用户信息

---

## 阶段 2：通用分类模块 (CategoryModule)

### 2.1 分类管理接口（Zod DTO 校验）
- [ ] 基于 `zod` 定义分类入参规则（`CreateCategoryDto`、`UpdateCategoryDto`）
- [ ] `GET /api/categories`：从 CLS 获取当前用户，查询其所有分类列表，按 `sort_order ASC` 排序
- [ ] `POST /api/categories`：新建分类，包含分类名称与排序权重，校验同用户下分类名称唯一性
- [ ] `PATCH /api/categories/:id`：修改分类名称或排序权重
- [ ] `DELETE /api/categories/:id`：删除分类，级联将关联任务与目标的 `category_id` 置空

---

## 阶段 3：时序与日程任务模块 (TaskModule)

### 3.1 日程任务接口（Day.js 时区与时间线）
- [ ] 基于 `zod` 定义任务入参规则（`CreateTaskDto`、`UpdateTaskDto`、`QueryTaskDto`）
- [ ] `GET /api/tasks?date=YYYY-MM-DD`：使用 `dayjs` 解析日期时区边界，获取指定日期的日程时间轴任务列表
- [ ] `GET /api/tasks/inbox`：获取未排期的收集箱任务列表（`plan_time` 为空且未完成）
- [ ] `POST /api/tasks`：新建日程任务，支持关联 `category_id`、设定计划起止时间或执行时长
- [ ] `PATCH /api/tasks/:id`：编辑任务标题、描述、计划时间或所属分类
- [ ] `PATCH /api/tasks/:id/toggle`：快捷切换任务完成状态（`completed`）
- [ ] `DELETE /api/tasks/:id`：删除任务

---

## 阶段 4：习惯打卡与热力追踪 (HabitModule)

### 4.1 习惯配置管理
- [ ] 基于 `zod` 定义习惯入参规则（校验 `HabitRepeatType` 枚举与 `repeatDays` 数组范围）
- [ ] `GET /api/habits`：查询当前用户活跃习惯列表，并使用 `dayjs` 动态聚合计算当前连击天数（`streak`）、年度累计打卡天数（`totalYear`）及今日完成状态（`completedToday`）
- [ ] `POST /api/habits`：新建习惯，设定重复规则（`repeat_type`、`repeat_days`）与排期时长
- [ ] `PATCH /api/habits/:id`：更新习惯配置或切换归档状态（`archived`）
- [ ] `DELETE /api/habits/:id`：删除习惯及其所有历史打卡日志

### 4.2 习惯打卡操作与点阵日志
- [ ] `POST /api/habits/:id/checkin`：习惯打卡/取消打卡（幂等写入或物理删除 `habit_log` 记录）
- [ ] `GET /api/habits/:id/logs`：使用 `dayjs` 聚合并查询习惯的历史打卡日期点阵数据（用于月度/年度热力图渲染）

---

## 阶段 5：所向与目标拆解系统 (GoalModule)

### 5.1 年目标管理
- [ ] 基于 `zod` 定义目标规则（`CreateGoalDto`、`UpdateGoalDto`）
- [ ] `GET /api/goals`：获取年目标列表及分类归属，计算目标达成进度百分比
- [ ] `POST /api/goals`：新建年目标，配置起止月份跨度与顺延回溯天数（`carry_over_lookback_days`）
- [ ] `PATCH /api/goals/:id`：编辑年目标配置或更新目标状态（`GoalStatus`）
- [ ] `DELETE /api/goals/:id`：删除年目标，级联删除月度战役与日计划

### 5.2 月度战役与日度打卡下沉
- [ ] `GET /api/goals/:id/months`：获取目标拆解的 12 个月度战役列表
- [ ] `PATCH /api/goals/months/:monthId`：设置月度核心战役标题、状态与排期
- [ ] `GET /api/goals/months/:monthId/days`：获取月度战役下的日打卡分布（1~31 号）
- [ ] `POST /api/goals/days/toggle`：日度目标快捷打卡与取消

---

## 阶段 6：复盘沉淀与系统报表 (SummaryModule)

### 6.1 结构化复盘
- [ ] 基于 `zod` 严格定义复盘 JSON 结构 Schema（收获、不足、明日规划）
- [ ] `GET /api/summary?periodType=xxx&date=xxx`：查询日/周/月/年周期的复盘总结
- [ ] `PUT /api/summary`：校验并保存 JSON 结构化复盘内容

### 6.2 报表与统计汇总
- [ ] `GET /api/reports/daily?date=YYYY-MM-DD`：使用 `dayjs` 自动汇总当日任务完成率、习惯打卡数，生成每日报告日志记录并落库 `daily_report_log`
