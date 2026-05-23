# 在手机上使用「潮汐 · 入眠」

## 方式一：立刻预览（无需安装 Node）

在 Mac 终端执行：

```bash
bash /Users/YES/tide-sleep/scripts/preview.sh
```

终端会显示两个地址：

| 设备 | 地址 |
|------|------|
| Mac 本机 | `http://127.0.0.1:8765` |
| iPhone / Android | `http://你的Mac局域网IP:8765` |

手机必须与 Mac 连接**同一 Wi‑Fi**，用 Safari / Chrome 打开局域网地址即可。

### 添加到主屏幕（推荐）

1. 用手机 Safari 打开上面的局域网地址  
2. 点底部 **分享** → **添加到主屏幕**  
3. 之后从桌面图标打开，全屏、无地址栏，体验接近 App  

数据保存在手机浏览器里，与 Mac 预览互不相通（各自独立）。

---

## 方式二：正式长期使用（需 Node.js）

1. 安装 Node.js：https://nodejs.org  
2. 在项目目录执行：

```bash
cd /Users/YES/tide-sleep
npm install
npm run dev
```

3. 手机与 Mac 同 Wi‑Fi，访问终端里 `Network:` 那一行的地址（例如 `http://192.168.1.8:5173`）  
4. 同样用 **添加到主屏幕**

构建静态版本（可部署到网上，手机随时打开）：

```bash
npm run build
npx serve dist -p 3000
```

也可把 `dist` 文件夹拖到 [Netlify Drop](https://app.netlify.com/drop) 获得 HTTPS 链接，再在手机收藏。

---

## 在 Cursor 里看预览

1. 运行 `bash scripts/preview.sh`  
2. 在 Cursor 内置浏览器或系统浏览器打开 `http://127.0.0.1:8765`  
3. 开发者工具可切换为 iPhone 尺寸（仅布局参考，触摸仍以真机为准）
