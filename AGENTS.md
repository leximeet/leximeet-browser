# Browser 开发约定

- 中文说明、文档和关键注释；禁止读取任何docs/.chat。
- 从[文档导航](docs/README.md)、[架构](docs/架构与数据.md)、[规则](docs/学习与复习.md)、[测试](docs/测试与验收.md)进入，不恢复历史原型/旧候选任务。
- 主线main；未经用户明确授权禁止push、PR、tag、商店或Release。只提交本轮文件；每轮更新CHANGELOG并使用中文提交说明。本地提交备忘使用ignored的git-commit-message.txt或仓外目录，不进入公开仓库。
- 1.0独立学习或Desktop阅读采集；连接确认后A封存，C写B，可信明确断开恢复A；失联/撤权停写，不导入/合并、不伪造账号或云同步。
- 协议源为lib/connector/contracts；版本、摘要、规范原字节必须核对。19方法不擅自扩权。跨端只用Desktop WordRef；异步检查owner/workspace/generation与租约。
- Dictionary 0.0.5 内置 Lite，增量Core，Full仅Desktop；词包/个人事实分离，半包不生效。0.x/rc测试库不转换，未知格式拒绝保留；当前格式事务/重开/封存恢复可靠。
- 七API权限及HTTP/HTTPS主frame默认入口；用户主动阅读/采集才读正文。无downloads、任意文件、反向网页能力声明或假微软服务。
- 默认采集7天去重、规则脱敏xxx、单句500UTF-16；连接使用Desktop政策。未知写回执沿原ID，不改投A。
- 格式npm run format/format:check，冻结规范与共享向量不格式化。类型/单元/完整独立UI用verify；连接另运行test:connected，持久化变更另跑真实包替换。
- 自动化全部无头，原样生产包/真实SIDE_PANEL、零重试/skip/only，独占profile/进程/端口；禁止系统键鼠、剪贴板/日期或日常资料。真实套件避免与其他AI竞争运行。
- 视觉修改保留明暗/窄窗的当前展示；改前对照和过程证据归档仓外。原型设计采用Product Design，已有业务与UI不因文档整理被重画。
- 公共docs只存结果/使用/架构/路线/许可，重要信息和素材在仓内自足。原始过程日志放工作区过程目录；公开文件不含私人路径、token或用户库。

<!-- intraview-workspace-start[v0.9.21] -->

## Intraview Tour Builder

The Intraview extension enables interactive code tours and contextual feedback collection.

### CLI Commands

VS Code (or Cursor/Windsurf) must be open with this workspace loaded. Verify the connection before creating tours with `~/.intraview/bin/intraview status`.

```bash
~/.intraview/bin/intraview tour create --question "How does auth work?"
~/.intraview/bin/intraview tour list
~/.intraview/bin/intraview tour validate <workflow_id>
~/.intraview/bin/intraview nav next
~/.intraview/bin/intraview feedback add --file src/auth.js --line 42 --text "Fix this"
~/.intraview/bin/intraview --help
```

### Use Cases

- **Code Tours**: Create guided walkthroughs of codebases for onboarding, code review, or learning
- **Alignment & Feedback**: Capture structured feedback on code or architectural plans
- **Batched Audits**: Collect and export user feedback across multiple files for review sessions

### Feedback Collection

Users can provide feedback in two ways:

1. **Tour Feedback**: Inline feedback during code tours (automatically captured)
2. **Standalone Feedback**: Select code and use "Intraview: Add Feedback" context menu
   - **Keyboard**: CMD+H (Mac) or CTRL+H (Windows/Linux)
   - **Context Menu**: Right-click selected code → "Intraview: Add Feedback"

Feedback includes file context (path, line, snippet) and can be exported.

<!-- intraview-workspace-end -->
