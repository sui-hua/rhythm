# API 接口规范 (API.md)

- **全局前缀**：`/api`
- **鉴权方式**：请求头携带 `Authorization: Bearer <accessToken>`（标注“公开接口”的除外）
- **统一响应**：`{ "code": 200, "message": "success", "data": ... }`（无业务数据返回时 `data` 为 `null`；下方各接口仅描述 `data` 结构，无返回数据的接口省略响应行）

---

## 1. 认证模块 (`/api/auth`)

### 1.1 登录 / 自动注册
- **POST** `/api/auth/login`
- **公开接口**
- **说明**：输入手机号与密码，未注册则自动注册并登录，已注册则校验密码。
- **请求体**：
  ```json
  {
    "phone": "13800138000",
    "password": "Password123!"
  }
  ```
- **响应** (200)：
  ```json
  {
    "accessToken": "jwt_token",
    "refreshToken": "refresh_token"
  }
  ```

### 1.2 刷新 Token
- **POST** `/api/auth/refresh`
- **公开接口**
- **请求体**：
  ```json
  {
    "refreshToken": "refresh_token"
  }
  ```
- **响应** (200)：
  ```json
  {
    "accessToken": "new_jwt_token",
    "refreshToken": "new_refresh_token"
  }
  ```

### 1.3 退出登录
- **POST** `/api/auth/logout`
- **请求体**：
  ```json
  {
    "refreshToken": "refresh_token"
  }
  ```

---

## 2. 用户模块 (`/api/users`)

### 2.1 获取当前用户资料
- **GET** `/api/users/profile`
- **响应** (200)：
  ```json
  {
    "id": "uuid",
    "phone": "13800138000",
    "name": "用户昵称",
    "createdAt": "2026-05-11T00:00:00.000Z"
  }
  ```

---

## 3. 通用分类模块 (`/api/categories`)

### 3.1 获取分类列表
- **GET** `/api/categories`
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "name": "学习",
      "sortOrder": 0
    }
  ]
  ```
- **字段说明**：
  - `sortOrder`：排序权重，数值越小越靠前（新建时不传默认 `0`）

### 3.2 新建分类
- **POST** `/api/categories`
- **请求体**（`sortOrder` 可选，默认 `0`）：
  ```json
  {
    "name": "新分类",
    "sortOrder": 0
  }
  ```
- **响应** (201)：返回新建分类对象

### 3.3 编辑分类
- **PATCH** `/api/categories/:id`
- **请求体**（字段可选）：
  ```json
  {
    "name": "新名称",
    "sortOrder": 1
  }
  ```
- **响应** (200)：返回更新后的分类对象

### 3.4 删除分类
- **DELETE** `/api/categories/:id`

---

## 4. 任务模块 (`/api/tasks`)

### 4.1 获取指定日期任务列表
- **GET** `/api/tasks`
- **Query 参数**：`date`: `YYYY-MM-DD`（如 `2026-05-11`）
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "title": "晨间专注阅读",
      "time": "07:30",
      "duration": 45,
      "completed": true
    }
  ]
  ```

### 4.2 新建任务
- **POST** `/api/tasks`
- **请求体**：
  ```json
  {
    "date": "2026-05-11",
    "title": "移动端交互演进",
    "time": "09:00",
    "duration": 60
  }
  ```
- **响应** (201)：返回新建任务对象

### 4.3 编辑任务
- **PATCH** `/api/tasks/:id`
- **请求体**：Partial 更新字段（`date`、`title`、`time`、`duration`）
- **响应** (200)：返回更新后的任务对象

### 4.4 切换任务完成状态
- **PATCH** `/api/tasks/:id/toggle`
- **请求体**：
  ```json
  {
    "completed": true
  }
  ```
- **响应** (200)：
  ```json
  {
    "id": "uuid",
    "completed": true
  }
  ```

### 4.5 删除任务
- **DELETE** `/api/tasks/:id`

---

## 5. 习惯模块 (`/api/habits`)

### 5.1 获取习惯列表
- **GET** `/api/habits`
- **说明**：返回当前用户的全部习惯配置（包含已归档与未归档）及累计打卡总次数。
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "title": "早起晨读 30分钟",
      "repeatType": "DAILY",
      "repeatDays": [],
      "time": "07:00",
      "duration": 30,
      "archived": false,
      "completedCount": 45
    }
  ]
  ```
- **字段说明**：
  - `repeatType`：重复类型（`DAILY` 每日 / `WEEKLY` 每周 / `MONTHLY` 每月）
  - `repeatDays`：重复日集合，`WEEKLY` 为 `1~7`（周一至周日），`MONTHLY` 为 `1~31`，`DAILY` 为 `[]`
  - `archived`：是否已归档（`true` 时不出现在今日日程中，历史记录保留）
  - `completedCount`：累计打卡总次数

### 5.2 获取习惯详情
- **GET** `/api/habits/:id`
- **说明**：返回单条习惯完整配置及动态统计指标（`streak`、`completedCount`、`completionRate`）。
- **响应** (200)：
  ```json
  {
    "id": "uuid",
    "title": "早起晨读 30分钟",
    "repeatType": "DAILY",
    "repeatDays": [],
    "time": "07:00",
    "duration": 30,
    "archived": false,
    "streak": 11,
    "completedCount": 45,
    "completionRate": 91
  }
  ```
- **字段说明**：
  - `streak`：当前连续打卡次数（按习惯重复周期从最近应打卡日往前统计）
  - `completedCount`：累计打卡总次数
  - `completionRate`：周期完成率（`0~100`，百分比整数；近 30 天或习惯创建至今内 `按计划完成次数 / 应完成次数`）

### 5.3 新建习惯
- **POST** `/api/habits`
- **请求体**（`repeatType` 为 `DAILY` | `WEEKLY` | `MONTHLY`）：
  ```json
  {
    "title": "跑步健身 5km",
    "repeatType": "WEEKLY",
    "repeatDays": [1, 3, 5],
    "time": "17:30",
    "duration": 45
  }
  ```
- **响应** (201)：
  ```json
  {
    "id": "uuid",
    "title": "跑步健身 5km",
    "repeatType": "WEEKLY",
    "repeatDays": [1, 3, 5],
    "time": "17:30",
    "duration": 45,
    "archived": false
  }
  ```

### 5.4 编辑习惯
- **PATCH** `/api/habits/:id`
- **请求体**：Partial 更新字段（`title`、`repeatType`、`repeatDays`、`time`、`duration`）
- **响应** (200)：
  ```json
  {
    "id": "uuid",
    "title": "跑步健身 5km",
    "repeatType": "WEEKLY",
    "repeatDays": [1, 3, 5],
    "time": "17:30",
    "duration": 45,
    "archived": false
  }
  ```

### 5.5 归档 / 取消归档习惯
- **PATCH** `/api/habits/:id/archive`
- **请求体**：
  ```json
  {
    "archived": true
  }
  ```
- **响应** (200)：
  ```json
  {
    "id": "uuid",
    "archived": true
  }
  ```

### 5.6 删除习惯
- **DELETE** `/api/habits/:id`

### 5.7 习惯打卡
- **POST** `/api/habits/:id/checkin`
- **请求体**（全部字段可选，`date` 不传默认当天，按日幂等）：
  ```json
  {
    "date": "2026-05-11",
    "remark": "呼吸觉察练习"
  }
  ```
- **响应** (200)：
  ```json
  {
    "log": {
      "id": "uuid",
      "date": "2026-05-11",
      "remark": "呼吸觉察练习"
    },
    "streak": 12,
    "completedCount": 46
  }
  ```
- **字段说明**：
  - `date`：打卡日期（`YYYY-MM-DD`，不传默认当天）
  - `remark`：打卡心得备注
  - `streak` / `completedCount`：打卡后重算的最新连击次数与累计打卡总次数

### 5.8 取消某天打卡
- **DELETE** `/api/habits/:id/checkin`
- **Query 参数**：`date`: `YYYY-MM-DD`

### 5.9 获取习惯月度打卡明细
- **GET** `/api/habits/:id/logs`
- **Query 参数**：`month`: `YYYY-MM`（如 `2026-05`）
- **响应** (200)：
  ```json
  {
    "month": "2026-05",
    "completedDays": ["2026-05-01", "2026-05-02", "2026-05-11"],
    "logs": [
      {
        "id": "uuid",
        "date": "2026-05-11",
        "remark": "呼吸觉察练习"
      }
    ]
  }
  ```
- **字段说明**：
  - `completedDays`：该月已打卡日期字符串数组（用于月历热力点亮）
  - `logs`：该月打卡记录明细列表（按日期倒序）

---

## 6. 目标模块 (`/api/goals`)

### 6.1 获取目标列表
- **GET** `/api/goals`
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "title": "掌握现代化全栈与 AI 架构",
      "categoryId": "uuid",
      "category": {
        "id": "uuid",
        "name": "学习"
      },
      "progress": 60,
      "startMonth": 5,
      "endMonth": 8,
      "time": "09:00",
      "duration": 45,
      "carryOverLookbackDays": 3
    }
  ]
  ```
- **字段说明**：
  - `progress`：目标总体进度百分比（`0~100`，由名下所有日度目标 `已完成数 / 总数` 计算）
  - `startMonth` / `endMonth`：目标周期起止月份（`1~12`）
  - `carryOverLookbackDays`：跨天自动结转回溯天数（过去 N 天内未完成的日度目标顺延展示到今日日程，`0` 表示不结转）

### 6.2 新建目标
- **POST** `/api/goals`
- **说明**：创建目标并按 `startMonth` ~ `endMonth` 自动初始化对应月度目标节点。
- **请求体**：
  ```json
  {
    "title": "年度目标",
    "categoryId": "uuid",
    "startMonth": 5,
    "endMonth": 8,
    "time": "09:00",
    "duration": 45,
    "carryOverLookbackDays": 3
  }
  ```
- **响应** (201)：返回新建目标对象

### 6.3 编辑目标
- **PATCH** `/api/goals/:id`
- **说明**：编辑目标配置；若变更了 `startMonth` / `endMonth`，同步增减对应月度目标节点。
- **请求体**：Partial 更新字段
- **响应** (200)：返回更新后的目标对象

### 6.4 删除目标
- **DELETE** `/api/goals/:id`

### 6.5 获取月度目标列表
- **GET** `/api/goals/:goalId/months`
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "month": 5,
      "title": "完成高保真原型交互演进",
      "progress": 60,
      "time": "09:00",
      "duration": 45
    }
  ]
  ```
- **字段说明**：
  - `month`：月份序号（`1~12`）
  - `progress`：本月日度目标完成进度百分比（`0~100`）

### 6.6 编辑月度目标
- **PATCH** `/api/goal-months/:id`
- **请求体**：Partial 更新字段（`title`、`time`、`duration`）
- **响应** (200)：返回更新后的月度目标对象

### 6.7 获取日度目标列表
- **GET** `/api/goal-months/:monthId/days`
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "date": "2026-05-11",
      "day": 11,
      "title": "习惯与目标新增弹窗对齐",
      "completed": true,
      "time": "09:00",
      "duration": 45
    }
  ]
  ```
- **字段说明**：
  - `day`：日号（`1~31`，由 `date` 提取，用于行动清单简洁展示）

### 6.8 新建日度目标
- **POST** `/api/goal-months/:monthId/days`
- **请求体**：
  ```json
  {
    "date": "2026-05-11",
    "title": "习惯与目标新增弹窗对齐",
    "time": "09:00",
    "duration": 45
  }
  ```
- **响应** (201)：返回新建日度目标对象

### 6.9 切换日度目标完成状态
- **PATCH** `/api/goal-days/:id/toggle`
- **请求体**：
  ```json
  {
    "completed": true
  }
  ```
- **响应** (200)：
  ```json
  {
    "id": "uuid",
    "completed": true,
    "progress": 75
  }
  ```
- **字段说明**：
  - `progress`：所属父级目标重算后的总完成进度百分比（`0~100`）

---

## 7. 总结模块 (`/api/summaries`)

### 7.1 获取复盘列表
- **GET** `/api/summaries`
- **Query 参数**：`periodType`: `DAILY` | `WEEKLY` | `MONTHLY` | `YEARLY`
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "periodType": "DAILY",
      "date": "2026-05-11",
      "text": "【今日成就】完成接口梳理\n【改进反思】控制设计颗粒度\n【明日焦点】数据库落地",
      "content": {
        "done": "完成接口梳理",
        "improve": "控制设计颗粒度",
        "tomorrow": "数据库落地"
      },
      "taskCompletionRate": 80,
      "completedHabitCount": 3
    }
  ]
  ```
- **字段说明**：
  - `periodType`：复盘周期（`DAILY` 日 / `WEEKLY` 周 / `MONTHLY` 月 / `YEARLY` 年）
  - `text`：由 `content` 拼接生成的纯文本摘要（列表卡片直接展示）
  - `content`：结构化复盘内容（`done` 今日成就、`improve` 改进反思、`tomorrow` 明日焦点）
  - `taskCompletionRate`：对应周期内任务完成率（`0~100`，百分比整数）
  - `completedHabitCount`：对应周期内累计习惯打卡次数

### 7.2 提交复盘总结
- **POST** `/api/summaries`
- **说明**：`periodStart`、`periodEnd` 由服务端根据 `periodType` 与 `date` 计算，`taskCompletionRate`、`completedHabitCount` 由服务端自动统计。
- **请求体**：
  ```json
  {
    "periodType": "DAILY",
    "date": "2026-05-11",
    "content": {
      "done": "完成接口梳理",
      "improve": "节奏控制",
      "tomorrow": "数据库落地"
    }
  }
  ```
- **响应** (201)：返回新建总结对象

---

## 8. 日报模块 (`/api/reports`)

### 8.1 查询当天日报状态
- **GET** `/api/reports/daily/status`
- **Query 参数**：`date`: `YYYY-MM-DD`
- **响应** (200)：
  ```json
  {
    "reported": true,
    "reportDate": "2026-05-11"
  }
  ```
- **字段说明**：
  - `reported`：指定日期是否已生成/记录过日报

### 8.2 记录当天日报已生成
- **POST** `/api/reports/daily/record`
- **请求体**：
  ```json
  {
    "reportDate": "2026-05-11"
  }
  ```

---

## 9. 今日日程聚合模块 (`/api/schedule`)

### 9.1 获取指定日期聚合日程
- **GET** `/api/schedule`
- **Query 参数**：`date`: 可选，`YYYY-MM-DD`，不传默认当天
- **说明**：聚合指定日期的 `tasks`、命中当日重复规则且未归档的 `habits`（附带当日打卡状态 `completed`），以及当日（含回溯结转期内未完成的）`goalDays`；增删改仍各自调用 `/tasks`、`/habits`、`/goal-days`。
- **响应** (200)：
  ```json
  {
    "date": "2026-05-11",
    "tasks": [
      {
        "id": "uuid",
        "title": "完成后端接口评审",
        "date": "2026-05-11",
        "time": "10:00",
        "duration": 60,
        "completed": false
      }
    ],
    "habits": [
      {
        "id": "uuid",
        "title": "早起晨读 30分钟",
        "repeatType": "DAILY",
        "time": "07:00",
        "duration": 30,
        "completed": true
      }
    ],
    "goalDays": [
      {
        "id": "uuid",
        "goalId": "uuid",
        "goalTitle": "掌握现代化全栈与 AI 架构",
        "monthId": "uuid",
        "title": "学习 NestJS 管道与守卫",
        "date": "2026-05-11",
        "time": "09:00",
        "duration": 45,
        "completed": false
      }
    ]
  }
  ```
- **字段说明**：
  - `habits[].completed`：该习惯在查询日期是否已完成打卡
  - `goalDays`：包含当日计划以及命中 `carryOverLookbackDays` 结转规则顺延过来的未完成日度目标
