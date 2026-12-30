<h1 align="center">
  <a href="#三次去镰仓">
    <picture>
      <source media="(max-width: 640px)" srcset="docs/preview/journal-mobile.jpg">
      <img src="docs/preview/journal.jpg" width="100%" alt="两个人的旅行手记">
    </picture>
  </a>
</h1>

<p align="center">
  <strong>你去过，我去过，后来我们一起去。</strong><br>
  一本可以自托管的双人旅行手记。各自登录，共用一张足迹地图和一条时间轴。
</p>

<p align="center">
  <a href="#快速开始"><strong>快速开始</strong></a> ·
  <a href="docs/DEPLOYMENT.md">部署指南</a> ·
  <a href="docs/PRIVATE-BACKUP-RESTORE.md">备份与恢复</a> ·
  <a href="README.en.md">English</a>
</p>

## 三次去镰仓

第一次，我坐过了站，偶然发现一家布丁店。第二次，你照着我画的地图找到了它。第三次，我们一起去。

地图上只有一个镰仓。点开它，三次到访按时间排开，**每次都有自己的日期、同行人、手记和相册**。

<picture>
  <source media="(max-width: 640px)" srcset="docs/preview/kamakura-mobile.jpg">
  <img src="docs/preview/kamakura.jpg" width="100%" alt="镰仓的三次到访。2022 年我独自去，2024 年你独自去，2026 年我们一起去，发现彼此当年坐在同一张桌旁。">
</picture>

<p align="center"><sub>截图来自实际应用。镰仓的故事是虚构示例，新建的手记从空白开始。</sub></p>

## 快速开始

单容器 + SQLite 单文件，无需外部数据库或缓存服务，512 MB 内存即可运行。在安装了 Docker 的电脑或服务器上运行以下命令（Linux AMD64，默认仅本机开放）：

```sh
docker run -d --name travel-journal -p 127.0.0.1:3000:3000 -v travel-journal-data:/app/data ghcr.io/zby909/travel-planner-next:latest
```

<details>
<summary><strong>使用 Docker Compose 启动（适合 NAS / 1Panel / VPS）</strong></summary>

```yaml
services:
  travel-journal:
    image: ghcr.io/zby909/travel-planner-next:latest
    container_name: travel-journal
    restart: unless-stopped
    ports:
      - "127.0.0.1:3000:3000"
    volumes:
      - travel-journal-data:/app/data

volumes:
  travel-journal-data:
```

</details>

1. 打开 [首次布置](http://localhost:3000/setup)，给手记取名，创建管理员账号。网页默认选择 **仅我们两人可见**。
2. 点 **记录旅行**，新建地点或选择「重访已有地点」。保存手记后，再把照片放进这次到访的相册。
3. 准备好邀请对方时，按[部署指南](docs/DEPLOYMENT.md)配置 HTTPS 和反向代理。用你们都能访问的网址登录，在 **编辑室 → 成员与邀请** 生成一次性链接。对方可在 24 小时内打开链接，设置自己的密码。

数据库和照片保存在 `travel-journal-data` 卷里。升级时请先[导出备份](docs/PRIVATE-BACKUP-RESTORE.md)，再把原卷挂载到新容器的 `/app/data`。

> [!IMPORTANT]
> 通过环境变量或命令行创建管理员时，未设置可见性的站点默认**公开展示**。上传私人内容前，请在「编辑室 → 站点设置」确认公开范围。切换为私密后，访客已保存的副本仍会保留。

## 一起用这本手记

- **出发前**，把想去的地方放进心愿单。需要安排日程时再建计划，记下日期、预算和攻略链接。计划与花费只在编辑室可见。
- **旅途中**，搜地名填入坐标，写几句见闻。两个人可以分别补记，保存时会检查对方是否已经改过同一篇手记。
- **回来后**，从计划带入日期和同行人，或直接记录一次旅行。给照片排序、配字，把喜欢的一张选作首页封面。
- **想重温时**，在地图上找一个地方，或按同行人筛选足迹。误删的到访可以从回收站找回。

<picture>
  <source media="(max-width: 640px)" srcset="docs/preview/footprint-map-mobile.jpg">
  <img src="docs/preview/footprint-map.jpg" width="100%" alt="离线足迹地图：支持国家、省份、城市三级切换，用三种颜色区分我们一起去过、我单独去过和你单独去过的地方。">
</picture>

<p align="center"><sub>离线国家 / 省份 / 城市三级足迹地图，按同行人区分颜色，不依赖外部地图 API。图中足迹为虚构示例。</sub></p>

<details>
<summary><strong>照片、容量与备份</strong></summary>

- 网页相册支持 JPG、PNG、WebP 和 AVIF，单张原图最大 20 MiB。上传后转换为 WebP，生成缩略图并移除 EXIF 和 GPS 信息。
- 每个地点默认最多 **120 张且压缩后合计不超过 24 MiB**。历次到访和回收站里的照片共用额度，管理员可在站点设置中调整。
- 归档地点会同时隐藏相关手记、照片和时间轴记录，恢复后重新展示。归档心愿会保留关联计划。
- 升级前，管理员从 `/admin/restore` 下载包含数据库和照片的 ZIP，另存到站点之外。恢复时在空白实例上传，校验并确认后重启。详见[备份与恢复](docs/PRIVATE-BACKUP-RESTORE.md)。

</details>

<details>
<summary><strong>页面与常用入口</strong></summary>

| 去哪里 | 路径 |
| --- | --- |
| 首页、心愿单、目的地详情 | `/` · `/#destinations` · `/destinations/[id]` |
| 地点目录、时间轴、足迹地图 | `/visited` · `/visited#timeline` · `/visited#footprint-map` |
| 某个地点的历次到访 | `/visited/[id]` |
| 首次布置、接受邀请、登录 | `/setup` · `/invite/[token]` · `/login` |
| 编辑室、记录旅行 | `/admin` · `/admin/places/new` |
| 成员与邀请、站点设置、备份与恢复 | `/admin/users` · `/admin/settings` · `/admin/restore` |
| 健康检查 | `/api/health` |

旧版 `/memories` 链接会跳转到旅行足迹。每个实例最多启用两个账号，停用的历史账号不占名额。

</details>

<details>
<summary><strong>本地开发与测试</strong></summary>

项目使用 Next.js App Router、React、TypeScript、Prisma、SQLite 和 Sharp。安装 Node.js 22.13 或更高版本后，在新克隆的仓库根目录启动开发环境：

```sh
npm ci
cp .env.example .env
npm run db:generate
npm run db:deploy
npm run dev
```

在受信任的本地网络中打开 [首次布置](http://localhost:3000/setup)。本地数据库默认位于 `data/travel.db`，照片位于 `data/uploads/`。也可在启动前运行 `npm run user:create -- owner "管理员" ADMIN`，按提示输入两次密码。

```sh
npm run lint
npm run typecheck
npm run build
```

浏览器测试、历史数据迁移、导入、生产启动和备份恢复均使用独立测试数据。命令与环境要求见[开发指南](docs/DEVELOPMENT.md)。

</details>

## 文档与许可

[部署与升级](docs/DEPLOYMENT.md) · [开发指南](docs/DEVELOPMENT.md) · [AI 与 CLI 导入](docs/AI-CLI.md) · [隐私与安全](docs/PRIVACY-AND-SECURITY.md) · [参与贡献](CONTRIBUTING.md) · [报告安全问题](SECURITY.md)

使用 `travelctl` 和 [travel-import](skills/travel-import/SKILL.md) 整理已有资料时，先生成草稿，确认预览后再提交。独立 HTML 攻略可另行部署，旅行计划只保存链接。

项目仍在开发中。原创代码和文档采用 [MIT 许可证](LICENSE)。字体、地图、照片和依赖各有授权条款。历史版本包含部分标为 CC BY-SA 的照片，重新分发前请核对[第三方素材说明](docs/THIRD-PARTY-NOTICES.md)和[发布检查清单](docs/OPEN-SOURCE-RELEASE-CHECKLIST.md)。
