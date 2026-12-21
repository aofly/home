# 邢奥飞 · xingaofei.com

![骑行秦岭](public/share.jpg)

热爱科技，享受生活。首屏的三幅风景可以用箭头或横向轻扫切换。日间和夜间各有一套配色与画面，默认跟随系统。页面在构建时生成，浏览器关闭 JavaScript 时仍可阅读个人介绍、访问作品和打开微信二维码。

## 本地运行

使用 Node.js 20 或更新版本，无需安装第三方依赖。

```sh
npm run dev
```

打开 <http://127.0.0.1:3000>。修改 `src/` 或 `public/` 后会自动构建，刷新浏览器查看变化。可通过环境变量 `PORT` 更改端口。

```sh
npm test       # 构建并检查页面内容、链接、资源和元信息
npm run build  # 重新生成 dist/
```

## 内容与文件

- **`src/content.js`** 集中维护个人资料、联系方式、作品和画面。作品的 `art` 对应 `src/graphics.js` 的图形。每幅画需要在 `public/images/` 中提供同名的 `.webp` 和 `-night.webp`。
- `src/page.js` 生成页面结构、SEO 和分享元信息。`src/graphics.js` 生成日轮刻度和作品线稿。
- `public/style.css` 管理布局和主题。`public/main.js` 处理切图、导航、弹窗与剪贴板。主题偏好只保存在本地浏览器。
- `public/favicon.svg` 是页眉图形和网页图标的共同来源。更换标识或姓名时同步更新 `apple-touch-icon.png` 和 `share.jpg`。
- `scripts/` 包含构建脚本和本地服务器。`test/` 使用 Node.js 内置测试运行器。

头像由[原图](https://raw.githubusercontent.com/aofly/images/main/logo.jpg)缩放并编码为 WebP，[微信二维码](https://raw.githubusercontent.com/aofly/images/main/weixin.png)保留原文件。社交平台图标来自 [Simple Icons v13](https://github.com/simple-icons/simple-icons/tree/13.0.0)（CC0）。所有页面资源均本地托管。

## 静态部署

在 Cloudflare Pages 或 Vercel 中选择普通静态项目，构建命令填 `npm run build`，输出目录填 `dist`。也可将 `dist/` 内的文件完整上传至静态主机根目录。构建会清空该目录，请勿在其中维护源文件。

项目不需要环境密钥、服务端进程或路由重写。正式域名来自 `profile.domain`，用于规范链接、分享图片地址与站点地图。
