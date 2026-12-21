# 邢奥飞 · 作品星图

![邢奥飞和七个作品入口](public/share.jpg)

用一张可操作的星图呈现个人资料和七个作品。标识取姓氏拼音首字母 X，两条飞行轨迹相交，其中一条指向星光。

- 点星体或作品名直接打开作品。桌面端悬停或用 Tab 聚焦可查看简介，触屏可切换到列表查看全部说明。两种视图共用同一组原生链接。
- 点头像查看职业经历和兴趣。微信显示原始二维码，邮箱支持复制或打开邮件应用。时间按西安所在时区显示。
- 右上角切换浅色、深色、跟随系统，偏好仅保存在当前浏览器。可暂停星图运动。开启系统减少动态效果时默认暂停，切换视图不播放位移动画。

## 运行与部署

使用 Node.js 20 或更新版本，无需安装项目依赖。

```sh
npm run dev    # http://127.0.0.1:3000
npm test       # 重新构建并测试内容、正式链接、资源与元信息
npm run build  # 生成 dist/
```

修改 `src/` 或 `public/` 后，开发服务器会重新构建，刷新浏览器即可查看。端口可通过环境变量 `PORT` 设置。

Cloudflare Pages 或 Vercel 选择普通静态项目，构建命令为 `npm run build`，输出目录为 `dist`。也可上传 `dist/` 内的文件到静态主机根目录。构建会清空 `dist/`，不要在其中维护源文件。无需服务端、密钥或路由重写。

## 维护

- `src/content.js` 集中维护个人资料、社交账号、七个作品及其地址。`profile.domain` 同时用于规范链接、分享图片、站点地图和 robots.txt。修改正式作品地址时同步更新测试中的域名约定。
- `src/page.js` 输出完整 HTML、结构化数据和分享元信息。`src/graphics.js` 提供内联图标，页面标识与网页图标共用 `public/favicon.svg`。修改标识或分享画面时同步更新 `apple-touch-icon.png` 和 1200 × 630 的 `share.jpg`。
- `public/style.css` 管理日夜配色、星图位置和列表。七个位置按作品顺序绑定，调整时同时检查横屏、竖屏和短屏下的 `--x`、`--y`、`--diameter`。
- `public/images/{light,dark}/` 是两组本地 WebP。星空、主星和卫星分别离线渲染，主星含小屏版本。每个作品的 `art` 对应两个目录中的同名卫星文件。
- `public/main.js` 处理主题、时间、弹窗、剪贴板与视图切换。`public/orbit.js` 按实际链接位置反推轨道，用 Canvas 画星空和路径。动画只移动光点和主星，页面隐藏或切换到列表时停止轨道动画。
- 浏览器缺少绘图能力时仍保留图像与链接。关闭 JavaScript 后可阅读个人资料，直接打开作品、社交链接、邮件应用及微信二维码。

## 验收要点

构建测试之外，分别用鼠标、键盘及触屏检查入口。检查 320px 小屏、手机横屏、平板和桌面两种视图，注意文字重叠和焦点是否被遮挡。切换系统配色并刷新，验证手动选择优先于系统。测试暂停与恢复、Esc 关闭弹窗、微信图片、复制邮箱及剪贴板不可用时的提示。

头像沿用第一版由[原图](https://raw.githubusercontent.com/aofly/images/main/logo.jpg)缩放编码的 WebP，[微信二维码](https://raw.githubusercontent.com/aofly/images/main/weixin.png)保留原文件。社交图标来自 [Simple Icons v13](https://github.com/simple-icons/simple-icons/tree/13.0.0)（CC0）。页面不请求第三方字体或脚本。
