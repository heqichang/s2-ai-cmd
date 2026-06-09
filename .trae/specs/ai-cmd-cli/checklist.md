# AI-CMD - 验证清单

## 功能验证

- [x] 项目能成功构建并生成可执行的 CLI 工具
- [x] 启动工具后显示交互式提示符
- [x] 输入普通命令（如 `echo hello`）能正确执行并显示输出
- [x] Shell 自动检测按优先级工作：pwsh > powershell > cmd
- [x] `ai-cmd config set base-url <url>` 能正确保存 baseUrl 配置
- [x] `ai-cmd config set api-key <key>` 能正确保存 apiKey 配置
- [x] `ai-cmd config set model <model>` 能正确保存 model 配置
- [x] `ai-cmd config list` 能列出所有配置项，且 api-key 显示为掩码
- [x] `ai-cmd config get <key>` 能获取指定配置项的值
- [x] `ai-cmd config delete <key>` 能删除指定配置项
- [x] 配置文件保存在用户目录下的 `.ai-cmd/config.json`
- [x] 未配置 AI 时，工具可作为普通终端正常使用
- [x] 配置 AI 后，输入 `ai <自然语言描述>` 触发 AI 命令生成
- [x] AI 生成命令后显示确认提示（执行/取消/编辑）
- [x] 用户确认后命令能正确执行并显示输出
- [x] 用户取消后返回提示符，不执行命令
- [x] 不带 `ai ` 前缀的命令直接传递给底层 Shell 执行
- [x] API Key 无效时有友好的错误提示
- [x] 网络连接失败时有友好的错误提示
- [x] Ctrl+C 能正常退出或取消当前操作

## 非功能验证

- [x] 工具在 Windows 10 及以上版本可正常运行
- [x] 命令执行响应流畅，无明显卡顿
- [ ] 配置文件权限设置为仅当前用户可读写
- [x] 错误提示信息清晰、友好，使用中文
- [x] AI 生成等待时有加载提示或动画
- [x] 输出信息有适当的颜色区分，增强可读性
- [x] 帮助信息完整，包含常用命令说明

## 代码质量验证

- [x] 代码使用 TypeScript 编写，类型定义完整
- [x] 项目结构清晰，模块化设计合理
- [ ] 核心模块有适当的注释和文档
- [x] 错误处理完善，无未捕获的异常
- [x] 配置读写操作有适当的容错处理
