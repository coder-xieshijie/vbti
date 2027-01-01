[![VBTI · 你是哪种 AI 玩家？](docs/cover.png)](https://github.com/coder-xieshijie/vbti/archive/refs/heads/main.zip)

<p align="center">
  <a href="https://github.com/coder-xieshijie/vbti/archive/refs/heads/main.zip"><b>下载完整项目</b></a>　·　
  <a href="promo/action.mp4">看 18 秒动画</a>　·　
  <a href="docs/remix.md">改成自己的测试</a>
</p>

# VBTI · AI 玩家精神状态测试

你跟 AI 聊了半小时创业计划。它说「建议您先别辞职」。你回……

- **A**　「你先退下。」新建对话，直到有个懂朕的。
- **B**　「抱歉，怪我没讲清楚。辛苦你再听我讲一遍。」
- **C**　「好的。」它还在打理由，我已经撤回了辞职信。

选了 A？先别急着戴皇冠。还得看看另外九道题里，你是怎么对待 AI 的。

**VBTI**（Vibe-coding Brainrot Type Indicator）是一款像素风的 AI 玩家自嘲测试。10 道情境题，16 种基础人格，11 段特别经历。能测出一个「乐子人」，也能测出一个花了 200 块接 50 块单子的「乐子人 ＋ 大冤种」。

<p align="center">
  <img src="docs/question.png" width="29%" alt="第 2 题，额度 40 分钟后恢复">
  <img src="docs/result.png" width="29%" alt="乐子人 ＋ 大冤种的真实答卷结果">
  <img src="docs/poster.png" width="32%" alt="分享海报，本来只想看个乐子，结账发现乐子是我">
</p>

## 玩一局

在 GitHub 上打开 [index.html](index.html)，点击右上角的 **Download raw file**，用浏览器打开下载的文件就能玩。想先看昏君把 AI 赶走、鹈鹕蹬车蹬到起飞，可以直接看 [MP4](promo/action.mp4)，或解压完整工程后打开 [带片头的入口](promo/trailer.html)。

- 手机和电脑都能答，答到一半可以回来接着做。结果页可以回看选项、切换特别经历、生成横竖两种海报。
- 答题、匹配和画海报都在浏览器里完成，无需账号、后端或 API Key。进度和图鉴保存在本地，清理浏览器数据可能丢失。
- 结果页有一条和角色有关的小挑战。复制后可以去 MiniMax Code 试试，网页不会自动发送答卷。

## 你可能遇到谁

![16 种基础人格和 11 段特别经历的像素图鉴](docs/cast.png)

同一个「包工头」可以因为提效后工作翻倍，解锁「吗喽」，也可以因为自己花钱补贴甲方，解锁「大冤种」。人格描述你平常怎么用 AI，经历记录你碰上过什么事。

每种基础人格都关联两个场景。两个场景都选中才进入优先候选，多人入围时再看其他答案里的共同习惯。差距太小或线索不足时，请你自己补选。特别经历可以跳过，也可以选多条，分享时挑一条放上海报。

仅供娱乐。请别拿这个给同事打绩效，尤其是你的「最佳搭子」。

## 改一个自己的版本

想把「今日额度已用完」改成你们群里最常见的翻车现场？打开 [题库](src/questions.js)，搜索「40 分钟」，先改台词，保留选项代号。装好 Node.js 和能在终端调用的 `cwebp` 后运行以下命令。

```sh
node tools/build.mjs
node tools/verify-distribution.mjs
```

重新打开 `index.html` 就能看到变化。[二创指南](docs/remix.md) 里有一份可以直接交给 MiniMax Code 的改题提示词，还有换角色、调判分、配置扫码入口和重做动画的方法。

| 想改什么 | 从这里开始 |
| --- | --- |
| 题目与选项、角色介绍 | [questions.js](src/questions.js) · [types.js](src/types.js) |
| 匹配与追问 | [engine.js](src/engine.js) · [全量检查](tools/verify-distribution.mjs) |
| 27 张角色原图与绘制提示词 | [PNG](assets/roster-simple/) · [prompts.json](assets/prompts.json) |
| 海报上的梗、角色专属挑战 | [poster.js](src/poster.js) · [minimax.js](src/minimax.js) |
| 二维码和品牌展示 | [config.json](config.json) |
| 动画关节、口型、拟声和音乐 | [action.js](promo/action.js) · [lines.json](promo/lines.json) · [chatter.py](promo/chatter.py) |

## 贡献一个梗

欢迎写下当时的场景、你干了什么、最后发生了什么。比如「让 AI 写个脚本省十分钟，花五个小时修它的 Bug」。请用自己的话讲，删掉公司名、客户信息和聊天截图里的隐私。

## 创作与许可

使用 MiniMax Code 辅助开发，像素角色由 GPT Image 生成，经人工选稿和多轮调整。宣传片用 Canvas 逐帧画动作，Python 合成游戏式拟声和配乐。

代码采用 [MIT](LICENSE)。人物、文案、图片、音视频的许可范围及第三方品牌说明见 [NOTICE](NOTICE.md)。
