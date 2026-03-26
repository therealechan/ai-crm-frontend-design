# 项目目录结构说明

> 本文档说明「智店云 AI CRM」前端项目的文件夹及文件用途，方便团队成员快速上手。

---

## 顶层目录

```
ai-crm-frontend/
├── src/                    # 核心源代码（所有业务逻辑都在这里）
├── public/                 # 静态公共资源（不会被编译处理）
├── docs/                   # 产品文档（Git 子模块）
├── scripts/                # 部署脚本
├── index.html              # 项目 HTML 入口文件
├── vite.config.ts          # Vite 构建工具配置
├── package.json            # 项目依赖与脚本命令
├── pnpm-lock.yaml          # 依赖版本锁定文件（自动生成，勿手动修改）
├── tsconfig.json           # TypeScript 配置（主）
├── tsconfig.node.json      # TypeScript 配置（Node.js 相关）
├── eslint.config.js        # 代码规范检查配置
├── postcss.config.cjs      # CSS 后处理配置（如 px 转 vw）
├── .env                    # 所有环境通用的环境变量
├── .env.development        # 开发环境变量
├── .env.staging            # 预发布（测试）环境变量
├── .env.production         # 正式生产环境变量
├── .editorconfig           # 编辑器风格统一配置（缩进、换行等）
├── .npmrc                  # npm/pnpm 配置
├── .tool-versions          # asdf 版本管理工具配置（指定 Node 版本）
├── .gitlab-ci.yml          # GitLab CI/CD 自动化流水线配置
├── .gitmodules             # Git 子模块配置（docs 是子模块）
├── .vscode/                # VSCode 编辑器推荐插件配置
├── project-structure.md    # 本文件：项目目录结构说明
├── README.md               # 项目简介与快速上手指南
└── CLAUDE.md               # AI 编程助手专用的项目说明
```

---

## `src/` — 核心源代码目录

这是开发工作最主要的目录，所有页面、组件、逻辑都放在这里。

```
src/
├── main.ts                 # 应用程序启动入口，初始化 Vue、Pinia、Router
├── app.vue                 # 根组件，所有页面的外层容器
├── vite-env.d.ts           # Vite 环境变量的 TypeScript 类型声明
│
├── views/                  # 页面视图（每个文件对应一个路由页面）
│   ├── home.vue            # 首页（经营总览：顶部筛选条（时间+区域+门店）+ 4个KPI卡片 + 客户转化漏斗图 + 成交趋势图 + 门店/销售双排行榜）
│   ├── 404.vue             # 找不到页面时显示的 404 错误页
│   ├── under-construction.vue  # 开发中占位页（已无模块使用，保留备用）
│   ├── customer/           # 客户管理模块页面目录
│   │   ├── index.vue       # 客户列表页入口（~110行，Tab切换 + 页头按钮，具体内容由 components/ 子组件承载）
│   │   ├── form.vue        # 新增/编辑客户页（支持语音/AI文本/手动三种录入方式）
│   │   ├── detail.vue      # 客户详情页（基础信息/需求画像/报价单 + 右侧跟进记录时间轴）
│   │   └── components/     # 客户管理模块专属组件（仅供 customer/index.vue 使用，需手动 import）
│   │       ├── CustomerListTab.vue      # 客户列表Tab（筛选+碰撞预警+表格+批量操作+分页）
│   │       ├── CustomerCollisionAlert.vue # 碰撞检测预警面板（重复手机号分组展示）
│   │       ├── CustomerStatusEditor.vue # 内联状态快捷编辑浮层（支持升级/降级+原因填写）
│   │       ├── CustomerBatchModal.vue   # 批量操作弹窗（批量分配销售/修改状态）
│   │       ├── CustomerImportModal.vue  # 导入客户弹窗（Excel文件上传）
│   │       └── FollowTab.vue            # 跟进Tab（待跟进客户+最近跟进记录，含AI建议弹窗）
│   ├── target/             # 目标与运营管理模块页面目录
│   │   ├── index.vue       # 目标与运营管理入口页（Tab切换 + 页头按钮 + 弹窗状态管理，Tab内容由组件承载）
│   │   └── components/     # 目标与运营管理模块专属组件（仅供 target/index.vue 使用）
│   │       ├── TargetsTab.vue        # Tab1 目标管理（筛选+列表+分页，emit openCreate/openDetail/openEdit）
│   │       ├── DailyTab.vue          # Tab2 运营流水（筛选+列表+分页，emit openFill/openView）
│   │       ├── StatsTab.vue          # Tab3 运营看板（维度筛选+KPI卡片+趋势折线图+对比条形图+提交率）
│   │       ├── TargetFormModal.vue   # 下发/编辑目标弹窗（v-model+mode+target props，emit confirm）
│   │       ├── TargetDetailModal.vue # 目标详情弹窗（v-model+target props）
│   │       └── DailyReportModal.vue  # 填写/查看日报弹窗（v-model+mode+report props，emit confirm；填写模式下三个文本区均支持语音输入，调用 useVoiceInput composable）
│   ├── order/              # 产品与订单管理模块页面目录
│   │   └── index.vue       # 产品与订单管理壳子页（Tab切换 + 页头按钮；切换至订单管理Tab时右上角显示「导入订单」「生成订单」按钮，通过 ordersTabRef 调用 OrdersTab 暴露方法）
│   ├── follow/             # 客户智能跟进模块页面目录
│   │   ├── index.vue       # 跟进列表页（待跟进客户 + 最近跟进记录 + AI建议弹窗）
│   │   ├── form.vue        # 新增跟进记录页（三段式表单 + 语音输入 + AI辅助填写 + 调取话术按钮）
│   │   └── detail.vue      # 跟进记录详情页（左主内容 + 右侧快捷操作）
│   ├── bi/                 # 智能BI看板模块页面目录
│   │   └── index.vue       # BI看板主页（看板Tab切换 + 全局筛选 + 6类预设看板 + 自定义看板）
│   ├── knowledge/          # 知识库与话术库模块页面目录
│   │   └── index.vue       # 知识库主页（页头 + 2个Tab：知识库/话术库；提示词库已迁至系统配置中心）
│   └── config/             # 系统配置中心模块页面目录
│       └── index.vue       # 系统配置主页（6个Tab：品牌个性化/字段基准库/角色权限/审批流程/产品库配置/AI提示词配置）
│
├── components/             # 可复用组件（自动导入，无需手动 import）
│   │
│   ├── global/             # 全局布局组件（整个项目共用的框架结构）
│   │   ├── header.vue      # 顶部导航栏（面包屑 + 同步数据按钮 + 通知铃铛（含通知面板：流失预警/跟进提醒/系统通知，点击跳转） + 用户头像；breadcrumbConfig 已覆盖全部路由含子页面）
│   │   └── sidebar.vue     # 左侧菜单栏（Logo + 8个模块菜单 + 激活高亮 + 用户信息/退出）
│   │
│   ├── ui/                 # UI 基础组件（纯展示/交互，无业务逻辑）
│   │   ├── AppButton.vue   # 按钮（7种 variant 样式，含加载状态）
│   │   ├── AppBadge.vue    # 状态标签（6种颜色类型，用于客户/目标/订单状态）
│   │   ├── AppModal.vue    # 弹窗对话框（支持动画、ESC关闭、自定义底部；cancelText 为空时取消按钮自动隐藏）
│   │   ├── AppDrawer.vue   # 侧滑抽屉（从右侧滑入，用于客户详情等大面板）
│   │   ├── AppTabs.vue     # 选项卡（线条/卡片两种风格，支持角标数字）
│   │   ├── AppTable.vue    # 数据表格（自定义列 slot、复选框批量选择）
│   │   ├── AppPagination.vue # 分页控件（总条数、每页条数切换、省略号页码）
│   │   ├── AppProgress.vue # 进度条（内置目标达成/完成率两套颜色规则）
│   │   ├── AppEmpty.vue    # 空数据状态（3种图标类型）
│   │   ├── AppLoading.vue  # 加载状态（内联/遮罩两种模式）
│   │   └── AppRichEditor.vue # 富文本编辑器（基于 WangEditor v5，支持可视化编辑/HTML源码切换；精简工具栏：标题/加粗/斜体/下划线/列表/链接/表格/撤销重做）
│   │
│   ├── business/           # 业务组件（封装了 CRM 特定业务逻辑）
│   │   ├── KpiCard.vue     # KPI 数据卡片（指标值 + 涨跌幅 + 颜色主题 + 跳转）
│   │   ├── PageHeader.vue  # 页面标题栏（title + subtitle + 右侧操作按钮区）
│   │   ├── SearchFilter.vue # 筛选栏（input/select/date/date-range 四种控件）
│   │   ├── InfoGrid.vue    # 信息网格展示（支持2/3/4列布局，用于详情页的字段网格展示）
│   │   └── Timeline.vue    # 跟进记录时间轴（客户跟进历史，长文折叠展开）
│   │
│   ├── customer/           # 客户模块专属组件（供客户相关页面共用）
│   │   ├── PageNav.vue     # 页面顶部导航（面包屑 + 返回按钮 + 标题 + 操作按钮区）
│   │   └── SectionCard.vue # 分区卡片（白色卡片容器 + 左色条标题 + 可选右侧操作）
│   │
│   ├── order/              # 产品与订单管理模块专属组件
│   │   ├── ProductsTab.vue      # Tab1 产品库（列表 + 筛选 + 新增/编辑弹窗）
│   │   ├── QuotesTab.vue        # Tab2 报价单（列表 + 生成报价单/产品选择器/详情/审批弹窗）
│   │   ├── OrdersTab.vue        # Tab3 订单主组件（列表+筛选+分页，协调子组件；暴露 `openCreate()`/`openImport()`）
│   │   ├── OrderDetailModal.vue # 订单详情弹窗（含付款记录+状态变更时间线）
│   │   ├── OrderCreateModal.vue # 生成订单弹窗（可关联报价单自动填充）
│   │   ├── OrderImportModal.vue # 导入订单弹窗（下载模板+文件上传）
│   │   ├── OrderStatusModal.vue # 更新订单状态弹窗
│   │   ├── OrderPaymentModal.vue # 记录收款弹窗
│   │   └── OrderStatusEditor.vue # 内联状态快捷编辑浮层（表格行内点击切换状态）
│   ├── follow/             # 跟进模块专属组件
│   │   ├── AISuggestionModal.vue # AI 跟进建议弹窗（含加载、分析、话术复制、跳转新增）
│   │   └── NextTimeTag.vue       # 下次跟进时间着色标签（今日/明日/逾期/未设置）
│   │
│   ├── knowledge/          # 知识库与话术库模块专属组件
│   │   ├── KnowledgeTab.vue     # Tab1 知识库（左侧分类树+条目数 + 右侧列表 + 新增/编辑/详情弹窗 + 批量上传弹窗；编辑器使用 UiAppRichEditor；暴露 `openCreate()`/`openUpload()`）
│   │   ├── CasesTab.vue         # Tab2 案例库主组件（分类树+列表+筛选+排序+分页，协调子组件；暴露 `openCreate()`/`openUpload()`）
│   │   ├── CaseCategoryTree.vue # 案例库分类树侧栏（含新增分类弹窗）
│   │   ├── CaseFormModal.vue    # 案例新增/编辑弹窗（含 UiAppRichEditor 富文本编辑器+可见范围级联选择+标签+AI参考开关）
│   │   ├── CaseDetailModal.vue  # 案例详情弹窗（只读视图+同分类推荐）
│   │   ├── CaseUploadModal.vue  # 案例批量上传弹窗（文件上传+解析预览）
│   │   ├── ScriptsTab.vue       # Tab3 话术库（卡片式布局，含完整正文+使用要点+适用状态标签+一键复制；左侧分类树+最常用话术快捷区；暴露 `openCreate()`）
│   │   ├── PromptsTab.vue       # AI提示词配置（列表 + 提示词编辑器弹窗 + AI测试弹窗；已迁入系统配置中心使用，不在知识库 Tab 显示）
│   │   └── ScriptPickerModal.vue # 话术选取弹窗（跨模块组件：在跟进记录填写页调取话术；Props: modelValue/followMethod；Emit: select(content)；左右双栏布局）
│   │
│   ├── config/             # 系统配置中心模块专属组件
│   │   ├── BrandTab.vue         # Tab1 品牌个性化配置（三段式子Tab：品牌信息/门店管理/人员管理，含新增/编辑/离职弹窗）
│   │   ├── FieldsTab.vue        # Tab2 字段基准库配置（字段库切换 + 字段列表 + 新增/编辑/重置弹窗）
│   │   ├── RolesTab.vue         # Tab3 组织与人员管理入口（~170行，内部子Tab切换：区域/门店/人员/角色权限，协调子组件）
│   │   ├── RegionManagement.vue # 区域管理（区域表格+新增/编辑弹窗+门店转移弹窗）
│   │   ├── StoreManagement.vue  # 门店管理（门店表格+新增/编辑弹窗）
│   │   ├── StoreImportModal.vue # 门店批量导入弹窗（3步向导：上传→预览→确认）
│   │   ├── StaffManagement.vue  # 人员管理（人员表格+新增/编辑弹窗+离职处理弹窗）
│   │   ├── StaffImportModal.vue # 人员批量导入弹窗（3步向导：上传→预览→确认）
│   │   ├── RolePermission.vue   # 角色与权限配置（左侧角色列表+新增角色弹窗+右侧权限矩阵+数据范围）
│   │   ├── ApprovalTab.vue      # Tab4 审批流程配置（审批场景卡片 + 配置弹窗 + 折扣阈值表格）
│   │   └── ProductConfigTab.vue # Tab5 产品库配置（品类树管理 + 计量单位 + 枚举值 + 流失预警天数）
│   │
│   └── bi/                 # 智能BI看板模块专属组件
│       ├── OverviewDashboard.vue  # 经营总览看板（4KPI + 成交趋势折线图 + 品类占比环形图 + 双排行榜）
│       ├── FunnelDashboard.vue    # 客户漏斗看板（CSS漏斗 + 转化率卡片 + 来源饼图 + 进度/流失条形图）
│       ├── SalesDashboard.vue     # 销售业绩看板（详细排行 + 个人趋势图 + 销售行为对比图）
│       ├── OperationsDashboard.vue # 日常运营看板（4KPI + 提交率进度条 + 每日趋势 + 执行力排行）
│       ├── ProductDashboard.vue   # 产品分析看板（品类环形图 + TOP10产品表 + 折扣分布 + 门店偏好对比）
│       └── CustomDashboard.vue    # 自定义看板（空状态引导 + 图表组件库展示，接收 dashboardName 和 filter prop）
│
├── router/                 # 页面路由配置
│   └── index.ts            # 定义 URL 路径与页面组件的对应关系（已注册全部8个模块路由）
│
├── stores/                 # 全局状态管理（使用 Pinia）
│   └── auth-store.ts       # 用户认证状态（登录、登出、Token 存储）
│
├── composables/            # 可复用的组合式逻辑（封装可跨组件共享的状态与行为）
│   ├── useVoiceInput.ts    # 语音输入 Composable（封装 Web Speech API，支持中文识别、多字段独占录音、错误处理）
│   ├── useModalState.ts    # 弹窗状态管理 Composable（visible/data/loading + open()/close()，泛型支持）
│   ├── useListQuery.ts     # 列表筛选+分页 Composable（filters/currentPage/pageSize/total/loading + search()/reset()/handlePageChange()）
│   └── useForm.ts          # 表单状态管理 Composable（reactive form + reset() + isEditing 计算属性）
│
├── utils/                  # 工具函数
│   ├── index.ts            # 工具函数统一导出入口
│   ├── alova.ts            # HTTP 请求客户端配置（含 Token 注入、错误处理）
│   ├── decoder.ts          # 响应头数据解码工具
│   ├── customer-status.ts  # 客户状态有限状态机（流转矩阵、角色权限校验、降级原因判断、跟进内容自动识别建议）
│   └── formatters.ts       # 通用格式化工具（formatAmount 金额、formatDate 日期、truncateText 截断、getStatusColorType 状态颜色映射）
│
├── types/                  # TypeScript 类型定义
│   ├── base.ts             # 基础数据类型（id、created_at、updated_at）
│   ├── user.ts             # 用户数据类型定义
│   ├── customer.ts         # 客户管理模块类型（客户状态枚举、表单、接口参数、常量；含 StatusChangeLog 状态变更日志接口）
│   ├── target.ts           # 目标与运营管理模块类型（目标/日报状态枚举、表单、接口参数、常量等）
│   ├── follow.ts           # 客户智能跟进模块类型（待跟进客户、跟进记录、AI建议、表单等）
│   ├── order.ts            # 产品与订单管理模块类型（产品/报价单/订单状态枚举、OrderForm 创建订单表单、StatusRecord 状态变更记录、PaymentForm 收款表单、常量等）
│   ├── knowledge.ts        # 知识库与话术库模块类型（知识分类/文章/话术/提示词枚举、表单、常量等）
│   └── config.ts           # 系统配置中心模块类型（门店/人员/字段/角色/权限/审批流程/产品品类枚举、表单、常量等）
│
├── constants/              # 全局常量
│   └── index.ts            # 存储 Key 等常量（如 localStorage 的键名）
│
├── styles/                 # 全局样式文件
│   ├── tailwind.css        # TailwindCSS 入口 + @theme 品牌色变量定义（含品牌专属灰阶）
│   ├── global.scss         # 全局基础样式（应用于整个项目）
│   ├── mixins.scss         # SCSS 混入（可在所有组件中直接使用的样式函数）
│   └── css-variable.scss   # CSS 自定义变量（安全区域等原生变量）
│
└── assets/                 # 静态资源（图片、图标等，会被编译处理）
    └── vue.svg             # Vue Logo 图标
```

---

## `public/` — 公共静态资源

存放不需要经过编译处理的静态文件（如网站图标 favicon），构建后会直接复制到输出目录。

```
public/
└── vite.svg                    # Vite 默认图标（可替换为项目专属 favicon）
```

---

## `scripts/` — 脚本目录

存放自动化工具脚本。

```
scripts/
└── deploy-h5.cjs               # 自动部署脚本，执行 pnpm deploy:staging / deploy:production 时调用
```

---

## 环境变量说明

项目支持三套环境，各自使用不同的配置文件：

| 文件 | 对应环境 | 使用场景 |
|------|----------|----------|
| `.env` | 所有环境 | 通用配置，其他环境文件的默认值 |
| `.env.development` | 开发环境 | 本地运行 `pnpm dev` 时 |
| `.env.staging` | 预发布环境 | 测试服务器，运行 `pnpm staging` 时 |
| `.env.production` | 生产环境 | 正式上线，运行 `pnpm build` 时 |

主要环境变量：

| 变量名 | 说明 |
|--------|------|
| `VITE_APP_PORT` | 本地开发服务器端口号 |
| `VITE_APP_API_HOST` | 后端 API 服务地址 |
| `VITE_APP_ROUTER_BASE_URL` | 路由根路径（如部署在子目录时使用）|
| `VITE_APP_ENV` | 当前环境标识（development / staging / production）|

---

## 核心依赖说明

| 依赖包 | 用途 |
|--------|------|
| `vue` | 前端框架核心 |
| `vue-router` | 页面路由管理 |
| `pinia` | 全局状态管理（相当于整个应用的"数据仓库"）|
| `@pinia/colada` | 异步数据请求的状态管理（查询与变更操作）|
| `alova` | HTTP 请求客户端（代替传统的 axios）|
| `@vueuse/core` | Vue 常用工具函数库（含 useLocalStorage 等）|
| `dayjs` | 日期时间处理工具 |
| `lodash-es` | 通用 JavaScript 工具函数库 |
| `qs` | URL 查询字符串序列化工具 |
| `chart.js` | 图表库，用于运营看板模块的趋势折线图和门店对比条形图 |
| `@wangeditor/editor` | 富文本编辑器核心（WangEditor v5，用于知识库/案例库正文编辑） |
| `@wangeditor/editor-for-vue` | WangEditor 的 Vue 3 适配组件（Editor + Toolbar） |
| `sass` | CSS 预处理器，支持变量、嵌套等高级语法 |
| `tailwindcss` | 原子化 CSS 框架，直接在 HTML 标签上写 class 即可完成样式 |
| `@tailwindcss/vite` | TailwindCSS 的 Vite 专用插件，实现极速按需编译 |
| `unplugin-vue-components` | 组件自动导入，无需手动 import（按目录命名空间） |

---

## 新增页面的标准流程

当需要开发一个新功能页面时，通常需要修改以下文件：

1. **`src/types/<模块名>.ts`** — 新建该模块的 TypeScript 数据类型定义（枚举、接口、常量）
2. **`src/views/<模块名>/index.vue`** — 在专属子目录下新建主页面组件
3. **`src/router/index.ts`** — 添加新页面的路由路径（懒加载写法：`() => import('@/views/...')`）
4. **`src/stores/`** — 如有全局共享状态需求，新建对应的 Store 文件
5. **`src/components/business/`** — 如有跨模块可复用的业务组件，抽取到此目录
6. **`src/components/<模块名>/`** — 如有模块内共用组件，抽取到同名目录（自动导入，前缀为目录名）

> **已完成的功能模块**
>
> | 模块 | 路由 | 页面文件 | 类型文件 |
> |------|------|---------|---------|
> | 经营总览 | `/` | `src/views/home.vue` | — |
> | 客户列表 | `/customer` | `src/views/customer/index.vue` | `src/types/customer.ts` |
> | 新增客户 | `/customer/create` | `src/views/customer/form.vue` | `src/types/customer.ts` |
> | 编辑客户 | `/customer/edit/:id` | `src/views/customer/form.vue` | `src/types/customer.ts` |
> | 客户详情 | `/customer/:id` | `src/views/customer/detail.vue` | `src/types/customer.ts` |
> | 目标与运营管理 | `/target` | `src/views/target/index.vue` | `src/types/target.ts` |
> | 客户智能跟进（列表） | `/follow` | `src/views/follow/index.vue` | `src/types/follow.ts` |
> | 新增跟进记录 | `/follow/create` | `src/views/follow/form.vue` | `src/types/follow.ts` |
> | 跟进记录详情 | `/follow/:id` | `src/views/follow/detail.vue` | `src/types/follow.ts` |
> | 产品与订单管理 | `/order` | `src/views/order/index.vue` | `src/types/order.ts` |
> | 智能BI看板 | `/bi` | `src/views/bi/index.vue` | `src/types/bi.ts` |
> | 知识库与话术库 | `/knowledge` | `src/views/knowledge/index.vue` | `src/types/knowledge.ts` |
> | 系统配置中心 | `/config` | `src/views/config/index.vue` | `src/types/config.ts` |
>
> **所有模块已全部完成**，无开发中占位页。

---

## 样式方案说明

本项目同时使用两套样式方案，各有分工：

| 方案 | 文件 | 使用场景 |
|------|------|----------|
| **TailwindCSS** | `src/styles/tailwind.css` | 快速布局与通用样式，直接在模板中写 class，如 `flex`、`text-primary` |
| **SCSS** | `src/styles/*.scss` | 复杂组件样式、安全区域变量、可复用的 Mixin 函数 |

> **注意**：项目配置了 `postcss-px-to-viewport-8-plugin`，会将 SCSS 文件中的 `px` 自动转换为 `vw`。TailwindCSS 由 Vite 插件独立处理，**不受**该转换影响。因此推荐优先使用 TailwindCSS class 写样式。

---

## 通用组件使用规范

由于项目配置了 `unplugin-vue-components`（`directoryAsNamespace: true`），所有组件均**自动按目录命名空间导入**，在模板中直接使用，无需手动 `import`。

### 组件命名规则

| 文件路径 | 模板中的组件名 | 说明 |
|----------|---------------|------|
| `components/global/Header.vue` | `<GlobalHeader />` | 顶部导航栏（面包屑 + 操作区） |
| `components/global/Sidebar.vue` | `<GlobalSidebar />` | 左侧菜单栏（8个模块 + 用户信息） |
| `components/ui/AppButton.vue` | `<UiAppButton />` | 按钮 |
| `components/ui/AppBadge.vue` | `<UiAppBadge />` | 状态标签 |
| `components/ui/AppModal.vue` | `<UiAppModal />` | 弹窗 |
| `components/ui/AppDrawer.vue` | `<UiAppDrawer />` | 侧滑抽屉 |
| `components/ui/AppTabs.vue` | `<UiAppTabs />` | 选项卡 |
| `components/ui/AppTable.vue` | `<UiAppTable />` | 数据表格 |
| `components/ui/AppPagination.vue` | `<UiAppPagination />` | 分页控件 |
| `components/ui/AppProgress.vue` | `<UiAppProgress />` | 进度条 |
| `components/ui/AppEmpty.vue` | `<UiAppEmpty />` | 空数据状态 |
| `components/ui/AppLoading.vue` | `<UiAppLoading />` | 加载状态 |
| `components/ui/AppRichEditor.vue` | `<UiAppRichEditor />` | 富文本编辑器（WangEditor v5，支持可视化编辑/HTML源码切换；v-model 绑定 HTML 内容；Props: placeholder/height/mode） |
| `components/business/KpiCard.vue` | `<BusinessKpiCard />` | KPI 数据卡片 |
| `components/business/PageHeader.vue` | `<BusinessPageHeader />` | 页面标题栏 |
| `components/business/SearchFilter.vue` | `<BusinessSearchFilter />` | 筛选栏 |
| `components/business/InfoGrid.vue` | `<BusinessInfoGrid />` | 信息网格展示（:items + :cols，支持具名 slot 自定义渲染） |
| `components/business/Timeline.vue` | `<BusinessTimeline />` | 跟进记录时间轴 |
| `components/customer/PageNav.vue` | `<CustomerPageNav />` | 客户模块页面顶部导航（面包屑+返回+标题） |
| `components/customer/SectionCard.vue` | `<CustomerSectionCard />` | 客户模块分区卡片（左色条标题+内容容器） |
| `components/follow/AISuggestionModal.vue` | `<FollowAISuggestionModal />` | AI 跟进建议弹窗（v-model + customerId/customerName props，@go-create 事件） |
| `components/follow/NextTimeTag.vue` | `<FollowNextTimeTag />` | 下次跟进时间着色标签（:date prop，自动判断今日/明日/逾期/未设置） |
| `components/order/ProductsTab.vue` | `<OrderProductsTab />` | 产品库 Tab（列表 + 筛选 + 新增/编辑弹窗，对外暴露 `openCreate()` 方法） |
| `components/order/QuotesTab.vue` | `<OrderQuotesTab />` | 报价单 Tab（列表 + 生成报价单/产品选择器/详情/审批弹窗，对外暴露 `openCreate()` 方法） |
| `components/order/OrdersTab.vue` | `<OrderOrdersTab />` | 订单 Tab 主组件（列表+筛选+分页，协调子弹窗组件；暴露 `openCreate()`/`openImport()`） |
| `components/order/OrderDetailModal.vue` | `<OrderOrderDetailModal />` | 订单详情弹窗（含付款记录+状态变更时间线） |
| `components/order/OrderCreateModal.vue` | `<OrderOrderCreateModal />` | 生成订单弹窗（可关联报价单自动填充） |
| `components/order/OrderImportModal.vue` | `<OrderOrderImportModal />` | 导入订单弹窗 |
| `components/order/OrderStatusModal.vue` | `<OrderOrderStatusModal />` | 更新订单状态弹窗 |
| `components/order/OrderPaymentModal.vue` | `<OrderOrderPaymentModal />` | 记录收款弹窗 |
| `components/order/OrderStatusEditor.vue` | `<OrderOrderStatusEditor />` | 内联状态快捷编辑浮层 |
| `components/bi/OverviewDashboard.vue` | `<BiOverviewDashboard />` | 经营总览看板（:filter prop，含趋势图/品类图/双排行榜） |
| `components/bi/FunnelDashboard.vue` | `<BiFunnelDashboard />` | 客户漏斗看板（:filter prop，含CSS漏斗/转化率/来源分布） |
| `components/bi/SalesDashboard.vue` | `<BiSalesDashboard />` | 销售业绩看板（:filter prop，点击行切换个人趋势图） |
| `components/bi/OperationsDashboard.vue` | `<BiOperationsDashboard />` | 日常运营看板（:filter prop，含提交率进度条/趋势图） |
| `components/bi/ProductDashboard.vue` | `<BiProductDashboard />` | 产品分析看板（:filter prop，含TOP10/折扣分布/门店偏好） |
| `components/bi/CustomDashboard.vue` | `<BiCustomDashboard />` | 自定义看板（:filter + :dashboardName prop，@add-chart/@delete 事件） |
| `components/knowledge/KnowledgeTab.vue` | `<KnowledgeKnowledgeTab />` | 知识库 Tab（左侧分类树 + 右侧列表 + 新增/编辑弹窗（使用 UiAppRichEditor）+ 详情/上传弹窗；暴露 `openCreate()`/`openUpload()`） |
| `components/knowledge/CasesTab.vue` | `<KnowledgeCasesTab />` | 案例库 Tab 主组件（分类树+列表+筛选+排序+分页，协调子组件；暴露 `openCreate()`/`openUpload()`） |
| `components/knowledge/CaseCategoryTree.vue` | `<KnowledgeCaseCategoryTree />` | 案例库分类树侧栏（含新增分类弹窗） |
| `components/knowledge/CaseFormModal.vue` | `<KnowledgeCaseFormModal />` | 案例新增/编辑弹窗（UiAppRichEditor 富文本 + 可见范围级联选择 + 标签 + AI参考开关；暴露 `openCreate()`/`openEdit()`） |
| `components/knowledge/CaseDetailModal.vue` | `<KnowledgeCaseDetailModal />` | 案例详情弹窗（只读视图 + 同分类推荐） |
| `components/knowledge/CaseUploadModal.vue` | `<KnowledgeCaseUploadModal />` | 案例批量上传弹窗（文件上传 + 解析预览；暴露 `resetState()`） |
| `components/knowledge/ScriptsTab.vue` | `<KnowledgeScriptsTab />` | 话术库 Tab（卡片式布局，含完整正文+使用要点+一键复制；左侧分类树+最常用话术快捷区；暴露 `openCreate()`） |
| `components/knowledge/PromptsTab.vue` | `<KnowledgePromptsTab />` | AI提示词配置（列表 + 提示词编辑器弹窗 + AI测试弹窗；现挂载于系统配置中心的「AI提示词配置」Tab） |
| `components/knowledge/ScriptPickerModal.vue` | `<KnowledgeScriptPickerModal />` | 话术选取弹窗（跨模块组件：在跟进记录填写页「调取话术」时使用；左右双栏布局） |
| `components/config/BrandTab.vue` | `<ConfigBrandTab />` | 品牌个性化配置 Tab（子Tab：品牌信息/门店管理/人员管理，含新增/编辑/离职弹窗） |
| `components/config/FieldsTab.vue` | `<ConfigFieldsTab />` | 字段基准库配置 Tab（字段库切换 + 字段列表 + 新增/编辑弹窗 + 重置确认） |
| `components/config/RolesTab.vue` | `<ConfigRolesTab />` | 组织与人员管理入口（~170行，内部子Tab切换，协调子组件） |
| `components/config/RegionManagement.vue` | `<ConfigRegionManagement />` | 区域管理（区域表格+新增/编辑弹窗+门店转移弹窗） |
| `components/config/StoreManagement.vue` | `<ConfigStoreManagement />` | 门店管理（门店表格+新增/编辑弹窗） |
| `components/config/StoreImportModal.vue` | `<ConfigStoreImportModal />` | 门店批量导入弹窗（3步向导） |
| `components/config/StaffManagement.vue` | `<ConfigStaffManagement />` | 人员管理（人员表格+新增/编辑/离职弹窗） |
| `components/config/StaffImportModal.vue` | `<ConfigStaffImportModal />` | 人员批量导入弹窗（3步向导） |
| `components/config/RolePermission.vue` | `<ConfigRolePermission />` | 角色与权限配置（左侧角色列表+新增角色弹窗+右侧权限矩阵+数据范围） |
| `components/config/ApprovalTab.vue` | `<ConfigApprovalTab />` | 审批流程配置 Tab（4个审批场景卡片 + 配置弹窗 + 折扣阈值表格） |
| `components/config/ProductConfigTab.vue` | `<ConfigProductConfigTab />` | 产品库配置 Tab（品类两级树管理 + 计量单位 + 枚举值 + 流失预警天数） |

> **注意**：`target/` 和 `customer/` 模块的子组件位于 `src/views/*/components/`，不在全局 `src/components/` 目录下，**不会被自动导入**，需在对应页面中手动 `import`。

**`customer/` 模块子组件**（位于 `src/views/customer/components/`）

| 文件路径（相对于 `src/views/customer/`） | 使用方式 | 说明 |
|----------------------------------------|----------|------|
| `components/CustomerListTab.vue` | `import CustomerListTab from './components/CustomerListTab.vue'` | 客户列表Tab（筛选+碰撞预警+表格+批量操作+分页），暴露 `openAddModal()` / `openImportModal()` / `handleExport()` |
| `components/CustomerCollisionAlert.vue` | `import CustomerCollisionAlert from './components/CustomerCollisionAlert.vue'` | 碰撞检测预警面板，emit `viewDetail` |
| `components/CustomerStatusEditor.vue` | `import CustomerStatusEditor from './components/CustomerStatusEditor.vue'` | 内联状态快捷编辑浮层，emit `statusChanged` |
| `components/CustomerBatchModal.vue` | `import CustomerBatchModal from './components/CustomerBatchModal.vue'` | 批量操作弹窗，暴露 `open(type)`，emit `confirmed` |
| `components/CustomerImportModal.vue` | `import CustomerImportModal from './components/CustomerImportModal.vue'` | 导入客户弹窗，暴露 `resetOnOpen()`，emit `imported` |
| `components/FollowTab.vue` | `import FollowTab from './components/FollowTab.vue'` | 跟进Tab（待跟进+最近跟进），接收 `activeTab` prop |

**`target/` 模块子组件**（位于 `src/views/target/components/`）

| 文件路径（相对于 `src/views/target/`） | 使用方式 | 说明 |
|----------------------------------------|----------|------|
| `components/TargetsTab.vue` | `import TargetsTab from './components/TargetsTab.vue'` | 目标管理 Tab（筛选+列表+分页），emit `open-create` / `open-detail` / `open-edit`；暴露 `handleRefresh()` |
| `components/DailyTab.vue` | `import DailyTab from './components/DailyTab.vue'` | 运营流水 Tab（筛选+列表+分页），emit `open-fill` / `open-view`；暴露 `handleRefresh()` |
| `components/StatsTab.vue` | `import StatsTab from './components/StatsTab.vue'` | 运营看板 Tab（维度筛选+KPI卡片+Chart.js图表+提交率进度条） |
| `components/TargetFormModal.vue` | `import TargetFormModal from './components/TargetFormModal.vue'` | 下发/编辑目标弹窗（`v-model` + `:mode` + `:target`），emit `confirm` |
| `components/TargetDetailModal.vue` | `import TargetDetailModal from './components/TargetDetailModal.vue'` | 目标详情弹窗（`v-model` + `:target`） |
| `components/DailyReportModal.vue` | `import DailyReportModal from './components/DailyReportModal.vue'` | 填写/查看日报弹窗（`v-model` + `:mode` + `:report`），emit `confirm`；填写模式下「今日主要工作内容」「明日工作计划」「遇到的问题」三个文本区右上角均有语音输入按钮，依赖 `useVoiceInput` composable |

### 品牌色变量

在 `src/styles/tailwind.css` 中通过 `@theme` 定义了品牌色与灰阶色，可在所有模板 class 中直接使用：

**业务状态色（5色）**

| 变量 | 颜色值 | 对应 Tailwind 工具类 | 使用场景 |
|------|--------|---------------------|----------|
| `--color-primary` | `#165DFF` | `text-primary` / `bg-primary` / `border-primary` | 主操作按钮、意向客户、进度条 |
| `--color-success` | `#00B42A` | `text-success` / `bg-success` | 已成交、目标完成 |
| `--color-warning` | `#FF7D00` | `text-warning` / `bg-warning` | 已量尺/已报价、待审批 |
| `--color-danger` | `#F53F3F` | `text-danger` / `bg-danger` | 已流失、逾期、低于底价 |
| `--color-purple` | `#722ED1` | `text-purple` / `bg-purple` | 已邀约客户状态 |

**品牌专属灰阶（覆盖 Tailwind 默认灰，与设计稿一致）**

| 变量 | 颜色值 | 对应 Tailwind 工具类 | 使用场景 |
|------|--------|---------------------|----------|
| `--color-gray-100` | `#F2F3F5` | `bg-gray-100` | 页面背景色 |
| `--color-gray-200` | `#E5E6EB` | `border-gray-200` | 分割线、边框 |
| `--color-gray-300` | `#C9CDD4` | `text-gray-300` | 次要分割线 |
| `--color-gray-400` | `#86909C` | `text-gray-400` | 占位文字、辅助说明 |
| `--color-gray-500` | `#4E5969` | `text-gray-500` | 普通正文 |
| `--color-gray-600` | `#272E3B` | `text-gray-600` | 次要标题 |
| `--color-gray-700` | `#1D2129` | `text-gray-700` | 主要标题、强调文字 |

> 支持透明度写法，如 `bg-primary/10`（10% 透明度蓝色背景），常用于标签的浅色底色。

---

*最后更新：2026-03-20（组件重构拆分、新增通用 Composable/工具函数、集成 WangEditor 富文本编辑器）*

*本次新增改动：*
- *`src/views/target/index.vue` 由 1488 行单文件拆分为 1 个精简入口（~90行）+ 6 个独立子组件，全部放置于 `src/views/target/components/`：`TargetsTab.vue`（目标管理列表Tab）、`DailyTab.vue`（运营流水列表Tab）、`StatsTab.vue`（运营看板图表Tab）、`TargetFormModal.vue`（下发/编辑目标弹窗）、`TargetDetailModal.vue`（目标详情弹窗）、`DailyReportModal.vue`（填写/查看日报弹窗）；入口页通过 ref + `defineExpose` 在弹窗 confirm 后调用 Tab 的 `handleRefresh()` 刷新列表*

- *新增经营总览首页模块：`src/views/home.vue`（经营总览主页，含顶部4个KPI卡片 + 客户转化漏斗横向条形图 + 近30天/近12周/近12个月成交趋势折线面积图 + 门店/销售双排行榜，本月/上月切换；使用 `BusinessPageHeader`、`BusinessKpiCard` 复用组件，Chart.js 绘制图表；路由 `/` 由占位页更新为实际组件）*

- *修复 `src/components/config/FieldsTab.vue` 字段库切换无反应问题：将原来的单一 `allFields` 数组重构为按字段库分组的 `fieldsByLibrary` 字典，6个字段库（客户画像/日常执行-数据类/日常执行-动作类/目标管理/产品信息/订单管理）各自独立存储字段数据；`fields` 计算属性改为根据 `activeLibrary` 动态返回对应字段库数据；`saveField()` 和 `toggleField()` 操作同步改为写入当前字段库的独立列表，确保跨库新增互不影响*

- *新增系统配置中心模块：`src/types/config.ts`（全量类型定义：门店/人员/字段/角色/权限/审批流程/产品品类/枚举值等所有相关枚举、接口、表单、常量）；`src/views/config/index.vue`（主页面：页头 + 5-Tab切换框架）；五个Tab组件：`src/components/config/BrandTab.vue`（品牌个性化配置，含三段式子Tab：品牌基础信息编辑/门店管理列表+新增编辑弹窗/人员管理列表+新增编辑弹窗+离职处理弹窗）、`src/components/config/FieldsTab.vue`（字段基准库配置，含6个字段库各自独立数据+切换、字段列表含系统/自定义来源区分、新增自定义字段弹窗+选项动态配置、重置二次确认弹窗）、`src/components/config/RolesTab.vue`（角色与权限配置，含左侧角色列表+新增角色弹窗、右侧权限矩阵+数据可见范围配置）、`src/components/config/ApprovalTab.vue`（审批流程配置，含4个审批场景卡片+启用开关+审批流程配置弹窗、报价单最低折扣阈值表格）、`src/components/config/ProductConfigTab.vue`（产品库配置，含两级品类树管理+展开折叠+新增/编辑/禁用、计量单位管理、枚举值配置3类、流失预警天数配置）；路由 `/config` 由占位页更新为实际组件*

- *新增知识库与话术库模块：`src/types/knowledge.ts`（全量类型定义：知识分类/知识文章/话术/提示词相关枚举、接口、表单、常量）；`src/views/knowledge/index.vue`（主页面：页头 + 批量上传/新增按钮 + 3-Tab切换框架）；三个Tab组件：`src/components/knowledge/KnowledgeTab.vue`（知识库，含左侧分类树、右侧列表、新增/编辑/详情弹窗、批量上传弹窗，暴露 `openCreate()`/`openUpload()`）、`src/components/knowledge/ScriptsTab.vue`（话术库，含两级可展开分类树、渠道筛选、新增/编辑/详情弹窗，暴露 `openCreate()`）、`src/components/knowledge/PromptsTab.vue`（提示词库，含提示词编辑器弹窗和AI实时测试弹窗）；路由 `/knowledge` 由占位页更新为实际组件*

- *修复知识库与话术库模块 vue-tsc/ESLint 报错：`PromptsTab.vue` 和 `ScriptsTab.vue` 中模板内直接调用 `navigator.clipboard` 导致 TS2339，改为封装 `copyToClipboard()` / `copyScriptText()` 函数后调用；ESLint `--fix` 自动修复 import 排序、if 花括号、HTML 自闭合规则、箭头函数括号、`parseInt → Number.parseInt` 等 95 处格式问题*

- *新增客户状态有限状态机：`src/utils/customer-status.ts`（核心工具，包含状态流转矩阵 `STATUS_TRANSITIONS`、`canChangeStatus()` 角色权限校验、`isDowngrade()` 降级判断、`getAllowedTargetStatuses()` 合法目标列表、`getAutoStatusSuggestion()` 跟进内容关键词自动识别建议）；`src/types/customer.ts` 新增 `StatusChangeLog` 接口和 `FollowRecord.status_change.trigger_type/reason` 字段；`src/components/customer/FollowModal.vue` 升级为状态机感知版本（Props 新增 `currentStatus`、`userRole`，降级强制填原因，AI 建议提示条，合法状态动态过滤）；`src/views/customer/detail.vue` 新增「变更状态」按钮、状态变更弹窗、状态变更历史卡片，跟进提交后自动同步状态；`src/views/customer/index.vue` 状态列支持点击内联快捷编辑浮层（升级一步完成，降级需填原因，已成交有角色锁定提示），批量状态弹窗已禁用「已成交」选项*

- *PRD 更新：`docs/prd/02-客户管理.md` 新增第 7 章「客户状态流转规则（State Machine）」，包含状态流转总览图、8×8 流转矩阵、角色权限表、自动触发规则、状态变更日志字段说明及 3 个新增接口；删除销售顾问「已成交状态回退申请」权限入口，业务规则第 4 条同步更新*

*本次新增改动：*
- *新增 `src/composables/useVoiceInput.ts`：封装浏览器 Web Speech API，支持中文普通话识别（`lang: 'zh-CN'`）、同一时间只允许一个字段录音（`activeKey` 互斥）、四种错误类型（`not-allowed` / `no-speech` / `audio-capture` / `network`）友好提示；返回 `{ start, stop, activeKey, isSupported }`，供组件直接调用*
- *`src/views/target/components/DailyReportModal.vue` 填写模式新增语音输入：「今日主要工作内容」「明日工作计划」「遇到的问题」三个文本区右上角增加麦克风按钮；录音中按钮变红脉冲、输入框边框高亮；识别结果自动追加到现有内容末尾（空格分隔）；不支持语音的浏览器隐藏按钮，发生错误在表单底部显示红色提示*
- *`src/components/config/RolesTab.vue` 修正「销售顾问」角色初始权限：`target`（目标与运营管理）模块补充 `view`（查看下发给自己的目标）和 `create`（填写个人日报）两项权限，与 PRD 第 5 章数据权限隔离规则保持一致*

- *`src/views/follow/form.vue` 新增语音输入功能：在「跟进内容」区域增加麦克风按钮，调用浏览器 Web Speech API（兼容 Chrome / Edge `webkitSpeechRecognition`），支持中文连续识别并实时追加到输入框；录音中按钮变红脉冲动画、输入框高亮、底部提示条；区分 `not-allowed`/`no-speech`/`audio-capture`/`network` 四种错误类型并给出具体提示；用 `try-catch` 包裹启动逻辑防止静默失败，点击时立即更新 UI 状态而非等待 `onstart` 回调*
- *`src/components/global/header.vue` 修复面包屑显示错误：`breadcrumbConfig` 补充 `followCreate`（「客户智能跟进 > 新增跟进记录」）和 `followDetail`（「客户智能跟进 > 跟进详情」）两条子路由配置；默认回退值由 `['首页']` 改为 `[]`，彻底避免未知路由出现「首页 > 首页」重复展示问题*

*本次改动（报价单功能完善）：*
- *`src/components/ui/AppModal.vue` 修复：`cancelText` 为空时取消按钮加 `v-if="cancelText"` 条件判断，避免渲染无文字的空白按钮*
- *`src/types/order.ts` 新增 `QuoteApprovalRecord`（审批记录：action/comment/operator_name/created_at）和 `QuoteEditRecord`（编辑记录：editor_name/created_at/description）两个接口，并加入 `QuoteDetail`；`QUOTE_STATUS_OPTIONS` 新增「草稿」选项*
- *`src/components/order/QuotesTab.vue` 多项改进：①报价单详情弹窗新增「审批记录」（绿/红卡片区分通过/驳回）和「编辑记录」（时间轴样式）两个区块；②列表操作列新增「草稿」状态的「编辑」「提交」按钮；③新增 PDF 预览弹窗（A4 文档风式，含公司头部/产品明细/报价总额/备注/签字区，折扣列默认隐藏），「导出PDF」按钮及详情弹窗底部「预览并导出PDF」均可触发；④全面移除「报价有效期」字段（列表列/创建表单/详情弹窗/PDF预览均已删除）*
- *`docs/prd/05-产品与订单管理.md` 同步更新：筛选状态选项补充「草稿」、列表字段删除「有效期」列、操作列规则补充「草稿」状态行、创建表单删除「报价有效期」字段、新增 3.7 PDF预览与导出说明章节、状态流转描述调整（自动失效改为后端逻辑，不依赖前端有效期字段）*

*累计改动记录：*
- *新增智能BI看板模块：`src/types/bi.ts`（全量类型定义）、`src/views/bi/index.vue`（看板Tab切换 + 全局筛选区 + 新建自定义看板弹窗）；五个预设看板组件：`src/components/bi/OverviewDashboard.vue`（经营总览，含趋势折线图/品类环形图/双排行榜）、`src/components/bi/FunnelDashboard.vue`（客户漏斗，含CSS漏斗/转化率卡片/来源饼图/流失原因图）、`src/components/bi/SalesDashboard.vue`（销售业绩，含详细排行/个人趋势/行为对比）、`src/components/bi/OperationsDashboard.vue`（日常运营，含提交率进度条/趋势图/执行力排行）、`src/components/bi/ProductDashboard.vue`（产品分析，含品类图/TOP10/折扣分布/门店偏好）；一个自定义看板组件 `src/components/bi/CustomDashboard.vue`（空状态引导 + 图表组件库展示）；路由 `/bi` 由占位页更新为实际组件*
- *新增目标与运营管理模块：`src/views/target/index.vue`（含目标管理/运营流水/运营看板三个 Tab）、`src/types/target.ts`（全量类型定义）、新增 `chart.js` 依赖、路由 `/target`*
- *新增客户智能跟进模块：`src/types/follow.ts`（全量类型定义）；三个页面 `src/views/follow/index.vue`（列表 + 筛选 + AI建议弹窗）、`src/views/follow/form.vue`（新增跟进记录，三段式表单布局）、`src/views/follow/detail.vue`（跟进记录详情，左主右侧双栏布局）；路由 `/follow`、`/follow/create`、`/follow/:id`*
- *新增跟进模块专属组件：`src/components/follow/AISuggestionModal.vue`（AI 建议弹窗，含 AI 请求/话术复制/跳转逻辑）、`src/components/follow/NextTimeTag.vue`（下次跟进时间着色标签，封装今日/明日/逾期/未设置显示规则）*
- *新增产品与订单管理模块：`src/types/order.ts`（全量类型定义）、路由 `/order` 由占位页更新为实际组件；`src/views/order/index.vue` 作为壳子页（Tab 切换 + 页头按钮，54行），三个 Tab 各自独立为组件：`src/components/order/ProductsTab.vue`（产品库，含新增/编辑/导入弹窗，暴露 `openCreate()`/`openImport()`）、`src/components/order/QuotesTab.vue`（报价单，含生成/产品选择/详情/审批弹窗，暴露 `openCreate()`）、`src/components/order/OrdersTab.vue`（订单，含详情/更新状态/记录收款弹窗）*
- *修复产品与订单管理模块 vue-tsc/ESLint 报错：`BusinessSearchFilter` 补充必填 `v-model`（在各 Tab 新增 `filterValues` reactive 对象）；`UiAppPagination` 绑定由 `v-model:page` 更正为 `v-model:current`；ESLint `vue/max-attributes-per-line` 通过 `--fix` 自动换行修复*
- *`src/components/order/ProductsTab.vue` 补充产品图片上传字段：在新增/编辑产品弹窗中增加图片上传区域，支持最多5张、单张≤2MB，已上传图片以缩略图展示并可删除，超出5张时自动隐藏上传按钮；编辑弹窗回显时自动带入已有图片；同步修复 ESLint 报错（`if` 单行语句缺大括号、禁用 `alert()`）*

*本次新增改动（2026-03-13）：*
- *`src/components/order/OrdersTab.vue` 订单状态列新增内联浮层快捷更新：点击状态标签弹出浮层，列出全部可选状态（已签单/生产中/发货备料/安装中/已完工/售后期），当前状态显示勾选标记不可点击，选中其他状态立即提交更新、浮层关闭，点击外部自动关闭；浮层含弹出动画（`popup` Transition）；操作列「更新状态」弹窗保留，两种方式均可用*
- *`src/types/order.ts` 新增 `StatusRecord` 接口（状态变更记录：from_status / to_status / operator_name / operated_at / remark）；`OrderDetail` 接口补充 `status_records: StatusRecord[]` 字段*
- *`src/components/order/OrdersTab.vue` 订单详情弹窗新增「状态变更记录」区块：以竖线+圆点时间线形式展示，最新一条圆点蓝色高亮，每行展示目标状态标签 ← 来源状态 + 操作人 + 时间；内置各订单的初始模拟数据（按已有状态反推历史流转链）；每次通过浮层或弹窗更新状态时自动 `unshift` 追加新记录*
- *`src/components/order/OrdersTab.vue` 新增「生成订单」弹窗：可关联已审批报价单（选中后自动填入客户/门店/签单人/金额）或手动填写；字段含客户姓名/门店/签单人/订单金额/定金/签单时间/预计交付时间/备注；提交后新订单插入列表首行，初始状态「已签单」并自动生成创建记录；暴露 `openCreate()` 方法*
- *`src/components/order/OrdersTab.vue` 新增「导入订单」弹窗：与产品导入样式一致，含说明提示/下载模板/拖拽文件上传区域；暴露 `openImport()` 方法*
- *`src/views/order/index.vue` 新增 `ordersTabRef`，切换至订单管理 Tab 时页头右上角显示「导入订单」「生成订单」两个按钮，分别调用 `ordersTabRef?.openImport()` 和 `ordersTabRef?.openCreate()`*
- *`src/types/order.ts` 新增 `OrderForm` 接口（quote_id / quote_no / customer_name / store_id / sales_name / total_amount / deposit_amount / signed_at / expected_delivery / remark）*
- *ESLint `--fix` 修复 7 处 warning（`<option>` 标签内容换行、`@change` 属性换行）*

*本次改动（2026-03-13，知识库与话术库模块重构）：*
- *`src/types/knowledge.ts` 更新类型定义：`ScriptItem` 新增 `content`（完整话术正文）和 `key_points`（使用要点）字段，与原 `summary`（60字摘要）区分；`KnowledgeArticle` 新增 `content`（完整正文）字段*
- *`src/components/knowledge/ScriptsTab.vue` 整体重构：①话术库改为卡片式布局，每张卡片展示完整正文（超长可展开/收起）+ 使用要点（黄色左边框）+ 适用客户状态标签 + 底部操作栏；②「一键复制」修复为复制完整 `content` 字段（原错误地复制60字的 `summary`），复制成功后按钮变绿色2秒反馈；③左侧新增「最常用话术」快捷区，展示使用次数最多的3条话术，点击直接复制；④mock 数据补充全部话术的完整正文和使用要点*
- *`src/components/knowledge/KnowledgeTab.vue` 改进：①知识条目 mock 数据补充完整正文 `content`；②详情弹窗改为展示完整正文（含滚动区域），新增「同分类其他知识」推荐（可直接点击切换）；③编辑器改为等宽字体 + 顶部 Markdown 格式提示工具栏；④「AI训练使用」改名为「纳入AI参考」，说明文字更通俗*
- *新增 `src/components/knowledge/ScriptPickerModal.vue`：跨模块话术选取弹窗，在跟进记录填写页使用；打开时自动将跟进方式（微信/电话/到店）映射为对应渠道预筛话术；左右双栏设计（左侧列表+搜索+渠道筛选，右侧完整预览+使用要点+适用状态）；点击「使用此话术」emit `select(content)` 事件*
- *`src/views/follow/form.vue` 新增「调取话术」功能：「跟进内容」区域右上角新增橙色「调取话术」按钮，点击打开 `ScriptPickerModal`；选中话术后内容追加到输入框（已有内容保留，添加 `---【参考话术】---` 分隔线），流程闭环无需切换页面*
- *`src/views/knowledge/index.vue` 移除提示词库 Tab（Tab 数量从3个改为2个），更新副标题*
- *`src/views/config/index.vue` 新增「AI提示词配置」Tab（第6个Tab），复用 `KnowledgePromptsTab` 组件*
- *`docs/prd/08-知识库与话术库.md` 同步更新：删除原 Tab3 提示词库（迁移说明）、更新话术库为卡片布局说明、新增话术与跟进联动（调取话术）章节、更新数据字段说明和接口需求*

*本次改动（2026-03-13，移除「开关」字段类型）：*
- *`src/types/config.ts` 从 `FIELD_TYPE_OPTIONS` 数组中移除 `{ label: '开关', value: 'switch' }` 条目，新增自定义字段弹窗的字段类型下拉不再提供「开关」选项；`FieldType` 联合类型及 `FIELD_TYPE_LABEL` 映射保留 `switch`，已有开关类型字段数据不受影响*
- *`docs/prd/09-系统配置中心.md` 第 3.4 节字段类型枚举表同步删除「开关 / switch / 是/否切换」一行*

*本次改动（2026-03-16，经营总览顶部筛选条）：*
- *`src/views/home.vue` 新增顶部全局筛选条：在页面标题栏与 KPI 卡片之间增加白色筛选栏，包含三个筛选项——时间范围（开始/结束日期 date input + 清除按钮）、区域（下拉选择，模拟数据：全部/青岛/济南/烟台/潍坊）、门店（下拉选择，模拟数据：全部/崂山旗舰店/黄岛直营店/市北社区店/李沧加盟店/城阳分店）；三项水平紧凑排列（gap-4），移动端降级为纵向堆叠；筛选条件后续对接接口后可联动下方所有数据区域*
- *`docs/prd/01-经营总览.md` 同步更新：页面结构新增「顶部筛选条」层级；新增 3.0 节详细描述筛选条功能（控件类型/默认值/交互规则/权限规则）；5个接口均补充 start_date/end_date/region/store_id 参数*
- *`docs/project-structure.md` 和根目录 `project-structure.md` 中 `home.vue` 描述同步更新，补充「顶部筛选条（时间+区域+门店）」*

*本次改动（2026-03-20，组件重构拆分与富文本编辑器集成）：*

- *删除未使用组件：`components/global/footer.vue`（从未引用）、`components/business/RankingList.vue`（从未引用）*

- *新增 3 个通用 Composable：`src/composables/useModalState.ts`（弹窗状态管理：visible/data/loading + open()/close()）、`src/composables/useListQuery.ts`（列表筛选+分页：filters/currentPage/pageSize/total/loading + search()/reset()/handlePageChange()）、`src/composables/useForm.ts`（表单状态管理：reactive form + reset() + isEditing 计算属性）*

- *新增 `src/components/business/InfoGrid.vue`：信息网格展示组件，支持 2/3/4 列布局，接收 `items: { label, value, key }[]` 数组，支持具名 slot 自定义渲染*

- *新增 `src/utils/formatters.ts`：通用格式化工具函数（`formatAmount` 金额格式化、`formatDate` 日期格式化、`truncateText` 文本截断、`getStatusColorType` 状态颜色映射），并在 `src/utils/index.ts` 中统一导出*

- *`src/views/customer/index.vue` 由 1487 行拆分为 ~110 行入口 + 6 个子组件（位于 `src/views/customer/components/`）：`CustomerListTab.vue`（客户列表Tab）、`CustomerCollisionAlert.vue`（碰撞预警面板）、`CustomerStatusEditor.vue`（内联状态编辑浮层）、`CustomerBatchModal.vue`（批量操作弹窗）、`CustomerImportModal.vue`（导入弹窗）、`FollowTab.vue`（跟进Tab）*

- *`src/components/config/RolesTab.vue` 由 2069 行拆分为 ~170 行入口 + 6 个子组件（位于 `src/components/config/`）：`RegionManagement.vue`（区域管理）、`StoreManagement.vue`（门店管理）、`StoreImportModal.vue`（门店批量导入）、`StaffManagement.vue`（人员管理）、`StaffImportModal.vue`（人员批量导入）、`RolePermission.vue`（角色与权限配置）*

- *`src/components/knowledge/CasesTab.vue` 由 1092 行拆分为 ~280 行主组件 + 4 个子组件（位于 `src/components/knowledge/`）：`CaseCategoryTree.vue`（分类树侧栏）、`CaseFormModal.vue`（新增/编辑弹窗）、`CaseDetailModal.vue`（详情弹窗）、`CaseUploadModal.vue`（批量上传弹窗）*

- *`src/components/order/OrdersTab.vue` 由 1025 行拆分为 ~400 行主组件 + 6 个子组件（位于 `src/components/order/`）：`OrderDetailModal.vue`（订单详情弹窗）、`OrderCreateModal.vue`（生成订单弹窗）、`OrderImportModal.vue`（导入订单弹窗）、`OrderStatusModal.vue`（更新状态弹窗）、`OrderPaymentModal.vue`（记录收款弹窗）、`OrderStatusEditor.vue`（内联状态编辑浮层）*

- *集成 WangEditor v5 富文本编辑器：新增依赖 `@wangeditor/editor` + `@wangeditor/editor-for-vue@next`；新增 `src/components/ui/AppRichEditor.vue` 通用组件（v-model 绑定 HTML、精简工具栏：标题/加粗/斜体/下划线/列表/链接/表格/撤销重做 + 右上角 `</>` 按钮切换 HTML 源码编辑模式）；`src/components/knowledge/KnowledgeTab.vue` 和 `src/components/knowledge/CaseFormModal.vue` 的编辑器均替换为 `<UiAppRichEditor />`，移除原 contenteditable 手写编辑器代码*

- *`src/vite-env.d.ts` 补充 `@wangeditor/editor-for-vue` 模块声明（该库 package.json exports 配置不完整导致 vue-tsc 报错）*