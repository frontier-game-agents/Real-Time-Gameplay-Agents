# Real-Time Gameplay Agents · V2

A bilingual research site on real-time gameplay, browser timing, supervised fine-tuning and multi-game PPO. The site includes recorded decisions, training examples, interactive timing diagrams, reward definitions and evaluation results.

The root and [English page](en/index.html) serve the English article. The [Chinese page](zh/index.html) serves the Chinese article. Both pages share the same measurements, media and controls. The site uses static files and relative URLs. No package installation or build service is required for deployment.

## 本地预览

在仓库根目录启动静态文件服务。

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 [英文首页](http://127.0.0.1:8000/) 或 [中文页](http://127.0.0.1:8000/zh/)。右上角可切换语言。站点使用相对路径，可以部署到组织域名下的项目子目录。

## 发布到组织的 GitHub Pages

1. 在 GitHub 组织下创建空仓库。下面以 `frontier-game-agents/Real-Time-Gameplay-Agents` 为例。仓库名和组织名可替换，不需要改变页面资源路径。新建时不勾选生成 README、许可证或 .gitignore。
2. 发布前确认网页正文、游戏实录、样本截图、Prompt 和测量数据都可以公开。浏览器能下载站点引用的文件。
3. 从已有本地 Git 仓库推送 `main`。以下命令适用于首次连接空远端。

```bash
git remote add origin https://github.com/frontier-game-agents/Real-Time-Gameplay-Agents.git
git push -u origin main
```

4. 在远端仓库打开 **Settings → Pages**。在 **Build and deployment** 中选择 **Deploy from a branch**，选择 **main** 和 **/ (root)**，然后保存。根目录已经包含 `.nojekyll`。
5. 在 **Actions** 中查看 Pages 部署状态。部署完成后，通过 **Settings → Pages → Visit site** 打开实际地址。按示例命名时，预期路径为 `https://frontier-game-agents.github.io/Real-Time-Gameplay-Agents/`，语言入口为 `en/` 和 `zh/`。

有关仓库权限、可见性和部署来源的说明见 [GitHub Pages 官方文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)。

## 更新内容

| 文件 | 用途 |
| --- | --- |
| `en/index.html`、`zh/index.html` | 两种语言的正文、表格和静态标签 |
| `index.html` | 从英文页同步生成的默认首页 |
| `reader.js` | 交互逻辑和动态文案，`tr(中文, English)` 根据页面语言选取文本 |
| `style.css` | 布局、排版、移动端样式 |
| `data/records.js` | 展示用样本、相对时间、训练曲线与评测数据 |
| `media/` | 原生回放视频、观测图片和训练样本截图 |
| `assets/` | 字体、字体许可、站点图标和公式 SVG |

修改英文正文后同步默认首页。提交前运行静态检查。

```bash
python3 tools/sync_home.py
python3 tools/check_site.py
```

The collection exceeds one million training decisions and is growing. The six-game comparison uses an earlier Qwen3.5-4B gameplay SFT checkpoint. The current site distinguishes available replays from pending uploads. The 43 catalog entries include game variants. Six games have paired SFT and PPO clips. The prompt explorer contains examples for 42 entries. MC-OOD has a diagnostic image only. The training chart shows the first 120 rounds. The 12-game weighting analysis comes from a separate run. Joint results across 40+ games are pending.

## Asset notes

The site includes local subsets of Archivo and Noto with their SIL Open Font License notices in `assets/`. The Chinese fallback is a subset of Droid Sans Fallback from the Android Open Source Project, packaged as WOFF for this site. See `assets/DroidSans-Apache-2.0.txt`. Game recordings and screenshots are research examples. Game names, images and trademarks belong to their respective owners.

