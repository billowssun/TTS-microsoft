<!-- project-overview:start -->
> **项目简介**：基于 Azure AI Speech 的文本转语音工具，支持中文及方言音色、情绪与语速选择、在线播放与 MP3 下载，音频由微软直接传到浏览器。
<!-- project-overview:end -->

# 微软语音合成 (Azure TTS)

基于 Azure AI Speech 的文本转语音工具，输对访问密码后，服务端只发一张 10 分钟有效的临时令牌，浏览器拿着它直连微软合成。订阅密钥不会出现在浏览器里，音频也不占用 Vercel 流量。

## 功能

- 文本转语音合成，支持 Azure Neural TTS / Dragon HD / Flash 音色
- 中文、方言、粤语、吴语、台式国语等音色，列表每天从微软自动更新
- 按音色显示可用的情绪；可调语速（微软的 HD 和 Omni 音色不支持）
- 长文本自动分段合成，再拼成一个文件
- 在线预览与 MP3 下载
- 访问密码锁
- Azure 订阅密钥只保存在服务端环境变量中

## 部署到 Vercel

1. Fork 或导入本项目。
2. 在 Vercel 项目 Settings -> Environment Variables 中添加：
   - `SPEECH_KEY`：Azure 语音服务 API 密钥
   - `SPEECH_REGION`：Azure 区域，例如 `southeastasia`
   - `APP_ACCESS_PASSWORD`：访问密码，不填则所有人都进不去
3. 部署后打开页面即可使用。

`vercel.json` 会执行 `npm run build`，静态文件输出到 `dist`。服务端函数有三个：

- `api/auth.js`：验证访问密码
- `api/token.js`：用密钥换临时令牌
- `api/tts.js`：备用线路，只在浏览器连不上微软时代为合成

## 本地使用

需要 Node.js 18 或更高版本。

```powershell
$env:SPEECH_KEY="你的 Azure Speech Key"
$env:SPEECH_REGION="southeastasia"
npm start
```

然后访问 `http://localhost:3000`。

本地运行没有密码锁。直接双击打开 `index.html` 拿不到临时令牌，因此不会完成语音合成。

## Azure 服务配置建议

| 项目 | 推荐值 |
|------|--------|
| 区域 | `southeastasia` |
| 定价层 | Free F0 或按实际用量选择 |

## 技术栈

- 原生 HTML / CSS / JavaScript
- Node.js 服务端 API
- Azure AI Speech TTS REST API

## Cloudflare Pages 上的限量保护

不输密码也能用，但按字数限量：每段最多 4000、每人每天 8000、全站每天 16000 计费字符（一个汉字算 2 个），到量自动停，北京时间零点恢复。数字在 `lib/pages.mjs` 的 `LIMITS` 里改。

- 需要绑定 D1 数据库 `LIMITS_DB`，并设置变量 `PUBLIC_MODE=on`；缺一个就只认密码，不会变成公开接口。
- 密钥 `SPEECH_KEY` 和 `APP_ACCESS_PASSWORD` 只填在 Cloudflare 后台；区域不是 southeastasia 时再填 `SPEECH_REGION`。
- 输入密码后不限量，音频由浏览器直连微软。
