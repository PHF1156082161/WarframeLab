# 星际工坊 · WarframeLab

Warframe 国际服的配卡、紫卡与交易市场本地查询工具。纯前端 + 一个零依赖的 Node.js 本地服务，双击即可使用。

Warframe build / riven / market companion for the global server. Zero-dependency Node.js localhost tool, no build step.

[![Release](https://img.shields.io/github/v/release/PHF1156082161/WarframeLab)](https://github.com/PHF1156082161/WarframeLab/releases/latest)

**v1.32 · Windows 桌面版**

桌面版（不需要 Node.js，不弹浏览器）：

- [WarframeLab-v1.31.0-setup.exe](https://github.com/PHF1156082161/WarframeLab/releases/download/v1.31/WarframeLab-v1.31.0-setup.exe) 安装版，带开始菜单与桌面快捷方式，可正常卸载。此版起只发安装包，不再提供免安装单文件。v1.32 是网页层更新，装好这个安装包后启动会提示「有 N 个文件可增量更新」，点「立即更新」即可升级到 v1.32，不用重下安装包。

浏览器版（需要 Node.js 18 以上）：

- [WarframeLab-v1.3.zip](https://github.com/PHF1156082161/WarframeLab/releases/download/v1.3/WarframeLab-v1.3.zip) 完整版，内置卡图和中文 OCR 引擎。
- [WarframeLab-v1.3-lite.zip](https://github.com/PHF1156082161/WarframeLab/releases/download/v1.3/WarframeLab-v1.3-lite.zip) 不带本地卡图和 OCR 引擎，按需联网加载。

exe 双击即用；zip 版解压后双击 `启动工具.vbs`，默认浏览器自动打开，后台服务不显示命令行窗口。建议联网使用。

## 功能

- **配卡攻略**：853 套方案，覆盖 686 个武器、122 个战甲和 40 个同伴条目。同一装备的多套方案在详情中切换，查价后可返回原卡槽。支持中文、英文、别名与 MOD 名搜索（「花甲」「毒囊」「阿利乌」）。
- **卡槽与容量**：八个常规槽按游戏顺序展示，战甲含光环、特殊功能槽与双赋能，武器含特殊功能与赋能，近战含架势；按基础 60 容量与槽位极性、光环/架势加成估算消耗。
- **紫卡分析**支持 423 个武器系列、32 个普通词条与 18 个融合词条。选择路线后，词条区间表、自选紫卡和截图分析按推荐顺序排列，标示推荐负、可接受负、普通负与致命负。支持四种正负组合、融合配方、弹药效率换算、WFSim 前三用词和 WM 挂牌价差。
- **截图识别**支持上传、拖入与 Ctrl+V 粘贴，浏览器内识别，对照原图校正后应用。未识别武器需自行选择，未满级或识别误差可能导致数值超界。
- **截图转配卡**：新建配卡里点「截图识别」，直接丢一张游戏升级界面截图，按卡名自动认出 8 个常规槽、光环/架势、特殊功能与赋能并装进卡槽，认出来的装备名也会一起切换。识别出的候选可以逐条勾掉再装入，图片不上传，全程本地处理。截图越清晰越准，视频压缩图容易认错。
- **中英维基对照**：卡槽里每个 MOD 都给出「市场查价 / 中文维基 / 英文维基」三个入口，中文维基缺页时可直接跳英文维基。
- **交易市场**：3,990 件物品的挂单索引，显示最多五条在线买卖挂单，15 秒缓存，点击订单复制私聊文本。
- **WFSim 榜单**：按 48 种条件组合查询武器榜单前三，结果缓存一小时，可直接查看对应配卡。
- **社区配卡**：本地账号发布、筛选、排序与复制方案，数据仅保存在本机 `.private/community.json`。


## 界面预览

点选卡槽查看满级属性、容量与极性，右侧同步显示卡面，下方给出市场查价、中文维基、英文维基三个入口。

![配卡详情](assets/screenshot_build.webp)

交易市场按 PC 在线挂单展示，点订单直接复制英文私聊。

![交易市场](assets/screenshot_market.webp)

紫卡分析给出当前组合下的词条范围与融合推荐，融合元素可按武器与流派切换，词条表按推荐优先级排序；可切换 3+1 / 2+1 / 3+0 / 2+0。

![紫卡分析](assets/screenshot_riven_v13.png)

## 快速开始

环境要求：Windows 10/11。**桌面版 exe 不需要装 Node.js，也不需要浏览器**；vbs/zip 版需要 Node.js 18 以上（在线查价使用系统自带的 `curl.exe`），不需要第三方包。

exe 版（推荐）：

1. 下载 `WarframeLab-v1.31.0-setup.exe`（安装版）。
2. 双击运行，应用会在自己的窗口里打开页面，不再弹浏览器。
3. 关掉窗口就退出，没有常驻后台服务。

vbs/zip 版：

1. 下载发布包，或克隆本仓库。
2. 双击 `启动工具.vbs`。服务在后台静默启动，不会出现命令行窗口，浏览器会自动打开 `http://127.0.0.1:16738/`。
3. 端口被占用时会依次尝试到 `16747`。**关掉浏览器里的页面，服务会在约 5 秒后自己退出**，不用再手动停；刷新（F5）不会误停；页面崩溃没能断开时，最多 3 分钟心跳过期后也会收尾。

发布包里只有 `启动工具.vbs` 和兜底用的 `停止工具.vbs`（一般用不到）。

## 版本更新

### v1.32

- 新建配卡支持上传游戏内截图，自动识别卡名并装进卡槽：本地 OCR，图片不外传；整块与稀疏两种排版各识别一遍，每行只取最像的一张，Prime / 暗影 / 执刑官 / 镀层 与其基础版互斥只留一张。
- 修掉桌面版点「截图识别」必报「识别失败：未知错误」的问题：OCR 引擎在后台线程里的脚本路径改成绝对地址，Electron 内核不再拒绝。
- 两三个字的短卡名（盲怒、适应这类）按配卡库使用频率兜底，`盲X` 直接判成盲怒；长名优先具体版本，`暗影 聚精会神` 不会被降级成 `聚精会神`。
- 小图先放大到 4 倍再识别，视频截帧这种低分辨率截图也能读到卡名。
- 主页默认排序改按 WFSim 热度：同类轮流、每天轮换位置，不再每次打开都是 Wisp、托里德。
- 同伴分类补全中文名（守护、库娃、库狛、扑猎达赛、狐帕菲拉等），「重型武器」更名「空战武器」，新增「守护武器」分类。
- 桌面版支持增量更新：只拉取哈希变化的网页层文件，几十 KB 级别；装新安装包后旧补丁自动失效。
- 只发 NSIS 安装包，不再提供免安装单文件；仓库里移除调试用的 `启动工具.cmd`。

### v1.31 及更早

见 [Releases](https://github.com/PHF1156082161/WarframeLab/releases)。

页面右下角会自动比对 GitHub 最新 Release：有新版本时提示「有新版本 vX」，点「下载」跳发布页，点 × 忽略这个版本直到下次启动。检查结果缓存 6 小时，不联网时静默跳过。当前版本号只写在 `version.js` 一处。

桌面版另有一条增量通道：界面和数据的 js / css / html 属于「网页层」，改动后由 `node tools/make-web-manifest.cjs` 生成 `web.json` 清单（每个文件的 sha1）。桌面版启动时向 `/update/check` 问一句，只把哈希不同的那几个文件拉到 `%APPDATA%\WarframeLab\web` 覆盖，点「立即更新」后刷新页面即可，**不用重新下载两百多兆的安装包**。典型一次更新只有几十 KB 到一两百 KB；exe 外壳（Electron 主进程）改动时才需要重新发安装包。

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
| `guide.js` | 洗卡路线、实测分析、面板估算及市场价差 |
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
