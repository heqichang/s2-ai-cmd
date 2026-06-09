# AI-CMD - 实现计划（分解与优先级任务列表）

## [/] Task 1: 项目初始化与基础架构搭建
- **Priority**: P0
- **Depends On**: None
- **Description**:
  - 初始化 Node.js + TypeScript 项目
  - 配置 package.json（bin 入口、依赖）
  - 配置 tsconfig.json
  - 配置构建脚本（tsup 或 tsc）
  - 创建项目目录结构（src/, src/config, src/shell, src/ai, src/cli）
- **Acceptance Criteria Addressed**: [AC-2, AC-3]
- **Test Requirements**:
  - `programmatic` TR-1.1: 项目可通过 `npm run build` 成功构建
  - `programmatic` TR-1.2: 可通过 `npm link` 或直接运行生成的 CLI 入口
  - `human-judgement` TR-1.3: 项目目录结构清晰，符合模块化设计
- **Notes**: 使用 pnpm 作为包管理器

## [/] Task 2: Shell 检测与执行引擎
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 实现 Shell 自动检测逻辑，按优先级 pwsh > powershell > cmd 检测
  - 实现命令执行引擎（spawn 子进程执行命令）
  - 处理命令的 stdout/stderr 输出
  - 维护当前工作目录状态
- **Acceptance Criteria Addressed**: [AC-2, AC-3, AC-7]
- **Test Requirements**:
  - `programmatic` TR-2.1: 检测函数能正确识别系统中可用的 Shell
  - `programmatic` TR-2.2: 能按优先级顺序选择最优 Shell
  - `programmatic` TR-2.3: 执行 `echo hello` 命令能正确返回输出
  - `programmatic` TR-2.4: 执行错误命令能正确捕获并返回 stderr
- **Notes**: 使用 Node.js 的 child_process 模块

## [/] Task 3: 配置管理模块
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - 定义配置结构（baseUrl, apiKey, model, shell?）
  - 实现配置文件读写（存储在用户目录的 .ai-cmd/config.json）
  - 实现配置的验证逻辑
  - API Key 显示时的掩码处理
  - 配置文件权限设置（仅当前用户可读写）
- **Acceptance Criteria Addressed**: [AC-4, AC-5]
- **Test Requirements**:
  - `programmatic` TR-3.1: 配置能正确保存到文件
  - `programmatic` TR-3.2: 能正确读取已保存的配置
  - `programmatic` TR-3.3: API Key 在 list 输出时显示为掩码（如 sk-***...）
  - `programmatic` TR-3.4: 未配置时返回默认空配置，不报错
- **Notes**: 配置文件路径：`%USERPROFILE%\.ai-cmd\config.json`

## [/] Task 4: AI 命令生成模块
- **Priority**: P0
- **Depends On**: Task 3
- **Description**:
  - 实现 OpenAI 兼容 API 调用
  - 设计系统提示词（prompt），让 AI 根据自然语言生成合适的命令
  - 解析 AI 返回结果，提取命令
  - 处理 API 调用错误（网络错误、认证错误等）
- **Acceptance Criteria Addressed**: [AC-1, AC-6]
- **Test Requirements**:
  - `programmatic` TR-4.1: 能正确构造 OpenAI 兼容 API 请求
  - `programmatic` TR-4.2: 能从 AI 响应中提取出命令文本
  - `programmatic` TR-4.3: API Key 无效时返回友好的错误信息
  - `programmatic` TR-4.4: 网络异常时返回友好的错误信息
- **Notes**: 使用 fetch 或 axios 调用 API，系统提示词需明确告知当前使用的 Shell 类型

## [/] Task 5: 交互式 CLI 主程序
- **Priority**: P0
- **Depends On**: Task 2, Task 4
- **Description**:
  - 实现交互式命令行提示符
  - 实现输入解析：检测 `ai ` 前缀决定是否触发 AI
  - 实现 AI 生成命令后的确认交互（y/n/e）
  - 实现命令执行与输出显示
  - 处理 Ctrl+C 等退出信号
- **Acceptance Criteria Addressed**: [AC-1, AC-2, AC-6, AC-7, AC-8]
- **Test Requirements**:
  - `programmatic` TR-5.1: 启动后显示提示符，等待用户输入
  - `programmatic` TR-5.2: 普通命令直接传递给 Shell 执行
  - `programmatic` TR-5.3: `ai ` 前缀的输入触发 AI 生成流程
  - `human-judgement` TR-5.4: 确认交互流程顺畅自然
- **Notes**: 使用 readline 模块或 inquirer 库

## [/] Task 6: config 子命令实现
- **Priority**: P1
- **Depends On**: Task 3
- **Description**:
  - 实现 `ai-cmd config set <key> <value>` 命令
  - 实现 `ai-cmd config list` 命令
  - 实现 `ai-cmd config get <key>` 命令
  - 实现 `ai-cmd config delete <key>` 命令
- **Acceptance Criteria Addressed**: [AC-4, AC-5]
- **Test Requirements**:
  - `programmatic` TR-6.1: `config set` 能正确保存配置项
  - `programmatic` TR-6.2: `config list` 能列出所有配置项
  - `programmatic` TR-6.3: `config get` 能获取指定配置项
  - `programmatic` TR-6.4: `config delete` 能删除指定配置项
- **Notes**: 使用 commander 或 yargs 作为 CLI 框架

## [/] Task 7: 集成测试与整体联调
- **Priority**: P1
- **Depends On**: Task 5, Task 6
- **Description**:
  - 端到端测试：从启动到执行命令的完整流程
  - 测试无 AI 配置时的普通终端模式
  - 测试配置了 AI 后的 AI 命令生成流程
  - 测试异常场景（网络错误、无效 API Key 等）
- **Acceptance Criteria Addressed**: [AC-1, AC-2, AC-3, AC-6, AC-7, AC-8]
- **Test Requirements**:
  - `programmatic` TR-7.1: 无配置时启动不报错，可正常执行命令
  - `programmatic` TR-7.2: 配置 AI 后 `ai ` 前缀命令能触发 AI 流程
  - `human-judgement` TR-7.3: 整体交互体验流畅
- **Notes**: 准备测试用的 mock API 服务或使用真实 API 进行手动测试

## [x] Task 8: 错误处理与用户体验优化
- **Priority**: P2
- **Depends On**: Task 5
- **Description**:
  - 完善各种错误场景的友好提示
  - 添加加载动画（AI 生成时的等待提示）
  - 添加颜色输出增强可读性
  - 完善帮助信息
- **Acceptance Criteria Addressed**: [AC-8]
- **Test Requirements**:
  - `programmatic` TR-8.1: 常见错误都有友好的中文提示
  - `human-judgement` TR-8.2: 界面美观、信息清晰易读
- **Notes**: 使用 chalk 或 kleur 库处理颜色
