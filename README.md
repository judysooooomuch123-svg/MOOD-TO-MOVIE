# Mood-to-Movie

移动端优先的选片 Web Demo：通过 **Colour**（颜色氛围）或 **Object**（电影意象）匹配一部可观看的电影。

## 本地运行

需要 [Node.js](https://nodejs.org/) 18+（含 npm）。

```bash
cd "Mood to Movie"
npm install
npm run build:data   # 从 ../Movie_List_V1.csv 生成电影数据并复制海报
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)，建议用开发者工具切换到手机尺寸（390px 宽）。

## 数据更新

编辑上级目录的 `Movie_List_V1.csv` 或替换 `public/posters/{序号}.png` 后执行：

```bash
npm run build:data
```

## 部署

```bash
npm run build
```

可部署到 [Vercel](https://vercel.com/)（框架选 Next.js）。

## 技术栈

- Next.js 15 · React 19 · TypeScript
- Tailwind CSS · Framer Motion
- 电影数据：`lib/movies-data.ts`（由 CSV 生成）
- 片单：`localStorage`
