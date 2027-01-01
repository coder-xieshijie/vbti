[← 回到 README](../README.md)

# 把第 2 题改成你们群里的梗

先打开 [index.html](../index.html) 玩一局。只想换台词时，先保留题目的位置和选项代号，这样原来的匹配和海报都可以继续用。

## 让 MiniMax Code 改一题

在项目目录里打开 MiniMax Code，把下面这段交给它。用其他编辑器也可以手动完成。

> 请在 src/questions.js 里找到「40 分钟后恢复」这道题，把 FISH 的选项改成「先看一个教程。再回来，教程已经出到第二季了。」保留 FISH 代号、题目顺序和其他选项。执行 node tools/build.mjs 和 node tools/verify-distribution.mjs，确认通过后打开 index.html，点到第 2 题，检查手机宽度下按钮里的字能不能完整显示。

题面顺序由 `questionOrder` 控制。显示的第 2 题对应 `questions[9]`，数组下标还关联判分和进度。改完源码要重新构建，直接改生成的 HTML 会被覆盖。

## 本地构建

只体验网页无需安装依赖。构建使用 Node.js 20 或更高版本和 WebP 命令行工具 `cwebp`。macOS 可以用 `brew install node webp`，其他系统请确保两条命令都在 PATH 中。

```sh
node tools/build.mjs
node tools/verify-distribution.mjs
```

构建会将 27 张原图压到 540 × 540，连同脚本、样式、许可说明嵌进单个 `index.html`。检查脚本会遍历 104,976 种常规答卷、2,048 种经历子集和 176 组人格与经历组合。

### 换角色和台词

1. 在 [types.js](../src/types.js) 搜索 `KING`，找到「赛博昏君」。改名字、介绍和人物关系时，保留代号。
2. 对应图片是 [king.png](../assets/roster-simple/king.png)。替换为正方形白底 PNG，缩到 54 像素仍能看清轮廓。原图保留足够的白边，避免角色贴边。
3. [prompts.json](../assets/prompts.json) 记录精简阶段的提示词。将人物代号转成小写，取 `prefixOverrides[代号]` 或默认的 `prefix`，再接上 `scenes[代号]`。这些是带参考图的编辑提示词，可用现有角色图继续改画。旧版参考图未随附，不能据此精确复刻生成过程。
4. 在 [poster.js](../src/poster.js) 改单角色的 `QUIPS` 和组合海报台词，在 [minimax.js](../src/minimax.js) 改角色挑战。重建后看一下手机和电脑的海报。
5. 新增身份还涉及两条判分线索、图鉴、追问和测试中的总数。第一次二创建议先替换一个现有角色。

### 判分怎么工作

[engine.js](../src/engine.js) 用 `matchBase` 找出两个相关场景都命中的候选。多人同时命中时，`compareHabits` 去掉候选共有的标签，再看其余答案支持谁。为了让更常出现的标签少占便宜，用实际支持题数除以等概率选项下的期望支持题数。达到最高值九成的候选都保留。这个数只用于候选排序。

只有一位完整候选胜出时自动确定。其余情况让玩家补充选择，也允许跳过。特别经历由 `matchEvents` 独立处理。原版 104,976 种答卷中，85,454 种直接确定、8,638 种有并列、10,884 种缺完整线索。这些是组合计数，不能当成真人分布。改了判分规则后先检查差异，再决定是否更新回归测试。

## 配置分享入口

[config.json](../config.json) 默认的 `quizUrl` 为空，离线海报不会画出无效二维码。已有测试站点时填入它的公开 HTTPS 地址，重建后扫码回到测试。二维码会跟随构建时的配置，移动站点后需要重新构建。不要填带凭据或临时签名的网址。

`showMiniMax` 控制网站和新生成海报里的品牌展示。开启时结果页保留工具入口，桌面端的小二维码指向 MiniMax Code。关闭时保留可复制挑战，隐藏工具链接和品牌署名。已生成的 MP4、截图不会随配置改变。

## 浏览器测试和动画

可选工具使用 Python 3.10+。生成测试二维码只需要 qrcode，浏览器测试和渲染需要 Playwright。以下命令从项目根目录执行。

```sh
python3 -m venv .venv
source .venv/bin/activate
python3 -m pip install -r requirements.txt
python3 -m playwright install chromium
node tools/build.mjs
python3 tools/e2e-verify.py
```

本机已装 Chrome 时也可以跳过安装 Chromium，将 `CHROME_PATH` 设置为浏览器可执行文件的完整路径。构建程序默认调用 `python3`，可用 `PYTHON` 环境变量指定安装了 qrcode 的解释器。

视频需要带 libx264 的 FFmpeg 和中文字体。先看五个关键帧，再渲染 18 秒竖屏动画。下面的命令会把新片和测试一起打包为可离线打开的页面。

```sh
python3 promo/render.py dist/stills --proof
python3 promo/render.py
python3 promo/package.py --video dist/action.mp4
```

成片在 `dist/action.mp4`，合并入口在 `dist/play.html`。只想打包随附的原版动画，可以直接用 `python3 promo/package.py`。

[动作脚本](../promo/action.js) 负责角色关节与字幕，[拟声时间表](../promo/lines.json) 每行依次是开始秒数、角色、元音串、音高数组和每个音节的时长。元音与音高数量要相同。口型和 [合成器](../promo/chatter.py) 读取同一份时间表。角色动作和字幕独立绘制，改题库不会自动改编动画。
