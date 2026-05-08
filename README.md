# SHIPS 50th Static

SHIPS 50th Anniversary 首页静态复刻项目。  
当前项目基于 `Vite`，首页主 HTML、CSS、JS、JSON、商品图、弹层图和视频资源已经尽量本地化，仅保留 `/pages/*` 的回退代理。

## 本地运行

安装依赖：

```bash
npm install
```

启动开发环境：

```bash
npm run dev
```

本地开发时，`vite.config.js` 当前只代理这些路径：

- `/pages/*`

首页图片、视频和主样式资源会优先走项目本地 `public/` 目录。

## 本地构建

```bash
npm run build
```

构建产物输出到：

```text
dist
```

## 部署到 Vercel

### 方式一：Vercel 后台导入

1. 把项目代码上传到 GitHub。
2. 打开 [Vercel](https://vercel.com/) 并登录。
3. 点击 `Add New...` -> `Project`。
4. 选择这个仓库并导入。
5. Root Directory 选择当前项目目录：`ships-50th-static`。
6. Vercel 会自动识别为 `Vite` 项目。
7. 点击 `Deploy`。

当前项目已经包含 [vercel.json](</D:/2025-08-04/apps/ships-50th-static/vercel.json:1>)，默认会使用：

- `buildCommand`: `npm run build`
- `outputDirectory`: `dist`

并且已经配置好 rewrites，部署后不需要再手动补规则。

### 方式二：Vercel CLI

先安装 CLI：

```bash
npm i -g vercel
```

进入项目目录：

```bash
cd D:\2025-08-04\apps\ships-50th-static
```

首次部署：

```bash
vercel
```

正式生产部署：

```bash
vercel --prod
```

按照终端提示完成团队、项目名和目录确认即可。

## 为什么仍保留 rewrites

这个页面不只是一个纯静态 HTML。

首页脚本里仍然会跳转或引用部分 `.aspx` 页面路径，例如：

- `/pages/...`

因此保留了 `/pages/*` 的 rewrite / proxy 作为回退。

## 备注

- 当前版本已经把首页主 HTML、本地 CSS/JS/JSON/HTML 片段、商品图、弹层图和首页视频落到项目里。
- 资源补齐脚本在 [scripts/mirror_home_assets.py](</D:/2025-08-04/apps/ships-50th-static/scripts/mirror_home_assets.py:1>)。
- 如果后续还要继续本地化更多页面，可以复用这个脚本继续补资源。
