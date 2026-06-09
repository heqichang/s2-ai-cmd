# AI-CMD - AI 驱动命令行工具 产品需求文档

## Overview
- **Summary**: 一个运行在 Windows 平台的 AI 增强型命令行工具，用户可以通过自然语言描述要执行的操作，系统自动将其转换为命令行命令并执行。未配置 AI 模型时，工具退化为普通终端使用。
- **Purpose**: 降低命令行使用门槛，提高日常操作效率，让用户无需记忆复杂的命令语法即可完成常见任务。
- **Target Users**: 开发人员、系统管理员、以及需要使用命令行但不熟悉所有命令语法的 Windows 用户。

## Goals
- 提供自然语言到命令行命令的智能转换
- 支持 OpenAI 兼容协议的大模型配置
- 未配置 AI 时可作为普通终端使用
- 自动检测并优先使用系统中最佳的 Shell 环境
- 提供简洁直观的命令行交互体验

## Non-Goals (Out of Scope)
- 不支持 macOS / Linux 平台
- 不提供 GUI 界面（纯命令行工具）
- 不支持除 OpenAI 兼容协议外的其他 AI API 格式
- 不内置命令执行的沙箱安全机制（信任用户输入）
- 不提供命令历史云同步功能

## Background & Context
- 当前命令行工具（PowerShell、CMD）需要用户记忆具体命令语法，学习成本较高
- 大语言模型具备理解自然语言并生成代码/命令的能力
- OpenAI 兼容 API 已成为大模型服务的事实标准
- Windows 系统中可能存在多种 Shell 环境，需要智能选择最优环境

## Functional Requirements
- **FR-1**: 自然语言命令转换 - 用户输入自然语言描述，AI 生成对应的命令行命令
- **FR-2**: 命令确认执行 - AI 生成的命令需用户确认后才执行
- **FR-3**: AI 配置管理 - 用户可通过配置文件或命令设置 OpenAI 兼容 API 的 base_url、api_key、model
- **FR-4**: 普通终端模式 - 未配置 AI 时，工具作为普通交互式 Shell 使用
- **FR-5**: Shell 自动检测 - 自动检测系统可用 Shell，按优先级 PowerShell 7 > PowerShell 5 > CMD 选择
- **FR-6**: 配置命令 - 提供 `config` 子命令查看和修改 AI 配置
- **FR-7**: AI 模式触发 - 用户输入以特定前缀（如 `ai `）开头时触发 AI 命令生成，其他输入直接作为命令执行
- **FR-8**: 命令执行输出 - 执行命令后显示标准输出和标准错误

## Non-Functional Requirements
- **NFR-1**: 响应速度 - AI 命令生成在网络正常情况下 5 秒内返回结果
- **NFR-2**: 配置安全 - API Key 以明文存储在用户目录下，文件权限设为仅当前用户可读写
- **NFR-3**: 兼容性 - 在 Windows 10 及以上版本运行
- **NFR-4**: 可用性 - 命令行交互流畅，无明显卡顿

## Constraints
- **Technical**: 
  - 仅支持 Windows 平台
  - 使用 Node.js 开发（TypeScript）
  - 大模型 API 需兼容 OpenAI 格式
- **Business**: 
  - 无特定业务合规要求
- **Dependencies**: 
  - OpenAI 兼容 API 服务
  - 系统自带的 PowerShell / CMD

## Assumptions
- 用户已安装 Node.js 18+ 运行环境
- 用户拥有可用的 OpenAI 兼容 API 密钥
- 网络连接正常，可访问 AI API 服务
- 用户了解基本的命令行操作概念

## Acceptance Criteria

### AC-1: AI 命令生成与执行
- **Given**: 用户已正确配置 AI API 信息
- **When**: 用户在提示符后输入 `ai 列出当前目录下所有 txt 文件`
- **Then**: 
  1. 系统调用 AI API 生成对应的命令
  2. 显示生成的命令供用户确认
  3. 用户确认后执行命令并显示输出结果
- **Verification**: `programmatic`
- **Notes**: AI 生成结果可能有不确定性，测试时验证调用流程和执行机制即可

### AC-2: 无 AI 配置时的普通终端模式
- **Given**: 用户未配置任何 AI API 信息
- **When**: 用户启动工具并输入正常的 Shell 命令
- **Then**: 命令直接在底层 Shell 中执行，行为与普通终端一致
- **Verification**: `programmatic`

### AC-3: Shell 优先级检测
- **Given**: Windows 系统
- **When**: 工具启动时
- **Then**: 按优先级检测并使用可用的 Shell：PowerShell 7 (pwsh) > PowerShell 5 (powershell) > CMD
- **Verification**: `programmatic`

### AC-4: AI 配置命令
- **Given**: 工具已安装
- **When**: 用户执行 `ai-cmd config set api-key YOUR_KEY`、`ai-cmd config set base-url https://api.example.com/v1`、`ai-cmd config set model gpt-4`
- **Then**: 配置项被保存到用户配置文件中
- **Verification**: `programmatic`

### AC-5: 配置查看命令
- **Given**: 已保存部分配置
- **When**: 用户执行 `ai-cmd config list`
- **Then**: 显示当前所有配置项（api-key 显示为掩码形式）
- **Verification**: `programmatic`

### AC-6: AI 触发前缀
- **Given**: AI 已正确配置
- **When**: 用户输入 `ai 帮我查看系统信息`
- **Then**: 触发 AI 命令生成流程
- **Verification**: `programmatic`

### AC-7: 非 AI 前缀直接执行
- **Given**: AI 已正确配置
- **When**: 用户输入 `ls` 或 `dir` 等不带 `ai ` 前缀的命令
- **Then**: 命令直接传递给底层 Shell 执行，不经过 AI
- **Verification**: `programmatic`

### AC-8: 命令确认机制
- **Given**: AI 生成了一条命令
- **When**: 显示命令后等待用户确认
- **Then**: 
  - 用户输入 `y` 或回车：执行命令
  - 用户输入 `n`：取消执行，返回提示符
  - 用户输入 `e`：编辑命令后执行
- **Verification**: `human-judgment`
- **Notes**: 交互体验需要人工确认流畅度

## Open Questions
- [ ] AI 触发前缀是否需要可配置？当前默认 `ai `
- [ ] 是否需要支持多轮对话来修正生成的命令？
- [ ] 配置文件的具体存放位置（用户目录下的 .ai-cmd 文件夹？）
- [ ] 是否需要命令执行历史记录功能？
