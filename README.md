# 李天娇 Li Tianjiao — TA Portfolio

游戏技术美术作品集，包含五个作品、About 与 Contact 页面。

现有网站：https://li-tianjiao-portfolio.famous-snipe-4221.chatgpt.site/

## 源码

- `web/`：页面、样式、交互、项目内容、字体、封面与首页短预览。
- `worker/index.js`：Cloudflare Worker 请求处理与 R2 媒体读取。
- `scripts/build-worker.mjs`：将前端文件打包为 Worker。
- `.openai/hosting.json`：现有 Sites 项目配置（不含凭证）。

## 本地预览

安装 Node.js 后执行：

```sh
node preview.cjs
```

访问 http://127.0.0.1:4173 。完整视频、详情图片及简历由现有站点的 R2 存储提供，未纳入 Git。需要完整离线预览时，将媒体按 `media-manifest.json` 的 key 放入本地 `reference-media/`；仅源码预览时，这些媒体请求会返回 404。首页短预览及封面已随源码保存。

## 构建

```sh
node scripts/build-worker.mjs
node scripts/validate-artifact.mjs
```

输出为 `dist/server/index.js`，生成文件不提交。部署需要 Cloudflare Workers 环境、名为 `BUCKET` 的 R2 绑定及对应媒体。媒体上传接口使用运行时秘密 `MEDIA_UPLOAD_KEY`，必须在部署平台配置，不能写入仓库。

本仓库是网站源码存档，不会自动启用 GitHub Pages，也不会迁移或改变现有网站及其访问权限。GitHub Pages 不支持本项目的 Worker/R2 后端；若迁移托管，需要另行配置媒体与路由。

## 媒体与第三方资源

`media-manifest.json` 记录本地媒体文件路径与大小，便于迁移核对；其中也可能包括历史媒体版本。现有媒体留在原站点存储。

英文字体 Apfel Grotezk 的许可证在 `web/fonts/OFL.txt`，HLS.js 的许可证在 `web/vendor/hls.LICENSE.txt`。作品、简历、图片与视频不因提交至仓库而授予额外使用许可。
