# 星际工坊 · WarframeLab

Warframe 国际服的配卡、紫卡与交易市场本地查询工具。纯前端 + 一个零依赖的 Node.js 本地服务，双击即可使用。

Warframe build / riven / market companion for the global server. Zero-dependency Node.js localhost tool, no build step.

[![Release](https://img.shields.io/github/v/release/PHF1156082161/WarframeLab)](https://github.com/PHF1156082161/WarframeLab/releases/latest)

**直接下载**（两个版本，按需选择，功能完全一致）：

- [WarframeLab-v1.21-full.zip](https://github.com/PHF1156082161/WarframeLab/releases/latest/download/WarframeLab-v1.21-full.zip)：完整版，约 112 MB，内置 1,362 张 MOD 卡面与紫卡识别引擎，断网也能看卡图、做识别。
- [WarframeLab-v1.21-lite.zip](https://github.com/PHF1156082161/WarframeLab/releases/latest/download/WarframeLab-v1.21-lite.zip)：轻量版，约 0.4 MB，不带本地卡图，卡面与识别引擎自动联网加载（首次使用需联网）。

解压后双击 `启动工具.vbs` 即可。

当前版本：**v1.21（豆包版）**。在 v1.2 的基础上加入紫卡截图识别；启动服务仍不需要挂着命令行窗口；MOD 与赋能说明已全部改为中文，数值与卡面上印的一致。

![配卡库](assets/screenshot_builds.webp)

## 功能

- **配卡攻略**：853 套方案，其中 23 套 WFSim 武器参考、19 套基于 WFSim 战甲面板的本站搭配、811 套按装备类别与基础面板生成的「通用参考」，覆盖 686 个武器、122 个战甲和 40 个同伴条目。同一装备的多套方案在详情中切换，查价后可返回原卡槽。支持中文、英文、别名与 MOD 名搜索（「花甲」「毒囊」「阿利乌」）。
- **卡槽与容量**：八个常规槽按游戏顺序展示，战甲含光环、特殊功能槽与双赋能，武器含特殊功能与赋能，近战含架势；按基础 60 容量与槽位极性、光环/架势加成估算消耗。
- **紫卡计算**：423 个武器系列、32 个普通词条与 18 个融合词条，支持 3+1 / 2+1 / 3+0 / 2+0 四种组合，给出理论数值区间、流派洗卡建议及 WM 挂单样本价差；融合词条默认按武器类型与面板推荐（霰弹枪偏爆炸/毒气，直伤步枪偏病毒，触发流偏毒气/腐蚀），可在融合下拉框里手动换成其他复合元素，下方词条表按推荐优先级排序；选到弹药效率时给出等效发数换算（弹匣 ÷ (1 − 弹药效率)），并注明要顶满数值应走 2 正 1 负。选到弹药效率时给出等效发数换算（弹匣 ÷ (1 − 弹药效率)），并注明要顶满数值应走 2 正 1 负。
- **紫卡截图识别**：上传、拖入或 Ctrl+V 粘贴卡面截图，识别武器名与四行词条，自动推断组合与正负后填进数值栏；识别在浏览器本地完成（Tesseract + 中文语言包），图片不上传，结果可逐条改正。
- **中英维基对照**：卡槽里每个 MOD 都给出「市场查价 / 中文维基 / 英文维基」三个入口，中文维基缺页时可直接跳英文维基。
- **交易市场**：3,990 件物品的挂单索引，显示最多五条在线买卖挂单，15 秒缓存，点击订单复制私聊文本。
- **WFSim 榜单**：按 48 种条件组合查询武器榜单前三，结果缓存一小时，可直接查看对应配卡。
- **社区配卡**：本地账号发布、筛选、排序与复制方案，数据仅保存在本机 `.private/community.json`。
- **离线可用**：直接打开 `index.html` 即为离线版，配卡、紫卡与规则查询不依赖网络。

## 界面预览

点选卡槽查看满级属性、容量与极性，右侧同步显示卡面与中英对照。

![配卡详情](assets/screenshot_build.webp)

交易市场按 PC 在线挂单展示，点订单直接复制英文私聊。

![交易市场](assets/screenshot_market.webp)

紫卡分析给出当前组合下的词条范围与融合推荐，融合元素可按武器与流派切换，词条表按推荐优先级排序；可切换 3+1 / 2+1 / 3+0 / 2+0。

![紫卡分析](assets/screenshot_riven.webp)

## 快速开始

环境要求：Windows + Node.js 18 以上（在线查价使用系统自带的 `curl.exe`）。不需要安装任何第三方包。

1. 下载发布包，或克隆本仓库。
2. 双击 `启动工具.vbs`。服务在后台静默启动，不会出现命令行窗口，浏览器会自动打开 `http://127.0.0.1:16738/`。
3. 端口被占用时会依次尝试到 `16747`。**关掉浏览器里的页面，服务会在约 5 秒后自己退出**，不用再手动停；刷新（F5）不会误停；页面崩溃没能断开时，最多 3 分钟心跳过期后也会收尾。

发布包里只有 `启动工具.vbs` 和兜底用的 `停止工具.vbs`（一般用不到），不包含 `启动工具.cmd`。仓库里另存了一份 `启动工具.cmd`，只在需要前台看日志排查时用。

手动启动：

```bash
node server.cjs --open   # 启动并打开浏览器
node server.cjs          # 仅启动服务
node check.cjs           # 自检目录、卡槽、图标、紫卡区间与筛选组合
```

不启动服务、直接双击 `index.html` 时进入离线版，市场、WFSim 查询与紫卡截图识别会自动降级或不可用。

## 目录结构

| 路径 | 说明 |
| --- | --- |
| `index.html` / `style.css` | 单页入口与样式 |
| `app.js` | 界面渲染、配卡编辑、市场与交互逻辑 |
| `ocr.js` | 紫卡截图识别：图片预处理、OCR 调用、词条解析与结果确认 |
| `catalog.js` | 装备、MOD、赋能与物品目录 |
| `builds.js` | 853 套配卡方案与生成规则入口 |
| `riven.js` / `rules.js` | 紫卡区间计算与配卡校验规则 |
| `roster.js` | 装备条目、面板与关联数据 |
| `social.js` | 社区配卡前端逻辑 |
| `zh.js` | MOD / 赋能的中文说明与卡面联网地址（由 `tools/zh-build.cjs` 生成） |
| `server.cjs` / `community.cjs` | 本地 HTTP 服务与社区数据存储 |
| `check.cjs` | 无依赖自检脚本 |
| `assets/` | 卡面、装备插图与界面截图（轻量版不打包 `mod_*.webp`，卡面走联网） |
| `assets/tesseract/` | 紫卡识别的 tesseract.js 与中文语言包（约 15 MB，轻量版不打包，改从 CDN 取） |
| `使用说明.md` | 完整使用说明（配卡、紫卡、市场、社区、部署细节） |

## 数据来源

- 装备与 MOD 数据：[WFCD/warframe-items](https://github.com/WFCD/warframe-items)
- 挂单数据：[warframe.market 公开订单接口](https://docs.warframe.market/docs/api/orders/)
- 卡面图片：[灰机 Warframe 中文维基](https://warframe.huijiwiki.com/)
- MOD 词条核对：[Warframe 英文维基](https://wiki.warframe.com/)（中文维基缺页时的备用入口）
- 装备目录与译名参考：[WFSim](https://wfsim.app/zh)
- 融合与紫卡规则：U44.1 官方更新说明、[Riven Mods](https://wiki.warframe.com/w/Riven_Mods)

数据快照为 2026-12-14，不自动更新。

## 说明与免责

本项目是非官方玩家工具，与 Digital Extremes 无关联。游戏名称、卡面、图标及相关数据的权利归 Digital Extremes 等原权利人所有，仓库内素材仅用于非商业的粉丝工具展示，不在 MIT 许可范围内。攻略中的「通用参考」只作起步建议，未经逐套实战验证，具体以游戏内为准。

关于配卡的参考性需要说明：当前配卡在战甲方面由于数据不足，不具备参考性，后续会慢慢手动更新；武器配卡来源 WFSim，基本为极限配卡，可自行调整下位替代。

## 许可

源代码以 [MIT](LICENSE) 许可发布。卡面、图标与第三方数据的授权情况见 [NOTICE.md](NOTICE.md)。
