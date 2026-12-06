# 刘佳乐的硬件展廊

使用 React Three Fiber 和 Three.js 制作的交互式个人展廊。沿走廊滚动、滑动或使用前进按钮，点击门扇即可进入硬件工作室、北京科创营、竞赛与实践、成果与下一站。竞赛房保留 4×4 奖状墙。

## 在线访问

https://ll12136.github.io/jiale-hardware-gallery/ —— 每次推送到 main 后，GitHub Actions（`.github/workflows/deploy.yml`）会执行 `npm ci --legacy-peer-deps` 与 `npm run build`（base 为 `/jiale-hardware-gallery/`），并把 `dist` 发布到 GitHub Pages。展品图片路径均为相对路径，改仓库名时只需同步 `vite.config.js` 的 base 与工作流里的 `VITE_BASE`。

## 本机运行

使用 Node.js 22.12 或更新版本。在仓库目录执行：

~~~sh
npm ci --legacy-peer-deps
npm run dev
~~~

打开终端显示的本机地址。生产构建使用 npm run build，可通过 npm run preview 预览。

## 来源与素材

走廊分段、墙体和漫游镜头改编自 [Tomasz Szmajda 的 portfolio-itom](https://github.com/ITomPoland/portfolio-itom/tree/3e82d28097eba435a47ac46f9988334379a5ac79)，原代码许可见 LICENSE。展示内容位于 src/exhibition.json；展品、照片、证书及据此绘制的装饰图仅用于本个人展廊，代码许可不授予展品再利用权。
