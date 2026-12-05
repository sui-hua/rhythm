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
      "planTime": "07:30",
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
    "planTime": "09:00",
    "duration": 60
  }
  ```
- **响应** (201)：返回新建任务对象

### 4.3 编辑任务
- **PATCH** `/api/tasks/:id`
- **请求体**：Partial 更新字段（`date`、`title`、`planTime`、`duration`）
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
- **Query 参数**：`archived`: 可选，默认 `false`
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "title": "早起晨读 30分钟",
      "repeatType": "daily",
      "repeatDays": [],
      "planTime": "07:00",
      "duration": 30,
      "archived": false,
      "streak": 11,
      "totalYear": 45,
      "completionRate": 91,
      "completedToday": true
    }
  ]
  ```

### 5.2 新建习惯
- **POST** `/api/habits`
- **请求体**：
  ```json
  {
    "title": "跑步健身 5km",
    "repeatType": "weekly",
    "repeatDays": [1, 3, 5],
    "planTime": "17:30",
    "duration": 45
  }
  ```
- **响应** (201)：返回新建习惯对象

### 5.3 编辑习惯
- **PATCH** `/api/habits/:id`
- **请求体**：Partial 更新字段（`title`、`repeatType`、`repeatDays`、`planTime`、`duration`）
- **响应** (200)：返回更新后的习惯对象

### 5.4 归档 / 取消归档习惯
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

### 5.5 删除习惯
- **DELETE** `/api/habits/:id`

### 5.6 今日打卡
- **POST** `/api/habits/:id/checkin`
- **请求体**（可选，不传默认当天）：
  ```json
  {
    "date": "2026-05-11"
  }
  ```
- **响应** (200)：返回该次打卡记录及最新 `streak`、`totalYear`

### 5.7 取消某天打卡
- **DELETE** `/api/habits/:id/checkin`
- **Query 参数**：`date`: `YYYY-MM-DD`

### 5.8 获取习惯月度打卡明细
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
        "time": "07:15",
        "remark": "呼吸觉察练习"
      }
    ]
  }
  ```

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
      "planTime": "09:00",
      "duration": 45,
      "carryOverLookbackDays": 3
    }
  ]
  ```

### 6.2 新建目标
- **POST** `/api/goals`
- **请求体**：
  ```json
  {
    "title": "年度目标",
    "categoryId": "uuid",
    "startMonth": 5,
    "endMonth": 8,
    "planTime": "09:00",
    "duration": 45,
    "carryOverLookbackDays": 3
  }
  ```
- **响应** (201)：返回新建目标对象

### 6.3 编辑目标
- **PATCH** `/api/goals/:id`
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
      "planTime": "09:00",
      "duration": 45
    }
  ]
  ```

### 6.6 新建月度目标
- **POST** `/api/goals/:goalId/months`
- **请求体**：
  ```json
  {
    "month": 5,
    "title": "完成高保真原型交互演进",
    "planTime": "09:00",
    "duration": 45
  }
  ```
- **响应** (201)：返回新建月度目标对象

### 6.7 编辑月度目标
- **PATCH** `/api/goal-months/:id`
- **请求体**：Partial 更新字段（`title`、`planTime`、`duration`）
- **响应** (200)：返回更新后的月度目标对象

### 6.8 删除月度目标
- **DELETE** `/api/goal-months/:id`

### 6.9 获取日度目标列表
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
      "planTime": "09:00",
      "duration": 45
    }
  ]
  ```

### 6.10 新建日度目标
- **POST** `/api/goal-months/:monthId/days`
- **请求体**：
  ```json
  {
    "date": "2026-05-11",
    "title": "习惯与目标新增弹窗对齐",
    "planTime": "09:00",
    "duration": 45
  }
  ```
- **响应** (201)：返回新建日度目标对象

### 6.11 编辑日度目标
- **PATCH** `/api/goal-days/:id`
- **请求体**：Partial 更新字段（`date`、`title`、`planTime`、`duration`）
- **响应** (200)：返回更新后的日度目标对象

### 6.12 切换日度目标完成状态
- **PATCH** `/api/goal-days/:id/toggle`
- **请求体**：
  ```json
  {
    "completed": true
  }
  ```
- **响应** (200)：返回该项状态及父级目标更新后的 `progress`

### 6.13 删除日度目标
- **DELETE** `/api/goal-days/:id`

---

## 7. 总结模块 (`/api/summaries`)

### 7.1 获取复盘列表
- **GET** `/api/summaries`
- **Query 参数**：`periodType`: `daily` | `weekly` | `monthly` | `yearly`
- **响应** (200)：
  ```json
  [
    {
      "id": "uuid",
      "periodType": "daily",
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

### 7.2 提交复盘总结
- **POST** `/api/summaries`
- **说明**：`periodStart`、`periodEnd` 由服务端根据 `periodType` 与 `date` 计算，`taskCompletionRate`、`completedHabitCount` 由服务端自动统计。
- **请求体**：
  ```json
  {
    "periodType": "daily",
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

### 8.2 记录当天日报已生成
- **POST** `/api/reports/daily/record`
- **请求体**：
  ```json
  {
    "reportDate": "2026-05-11"
  }
  ```
