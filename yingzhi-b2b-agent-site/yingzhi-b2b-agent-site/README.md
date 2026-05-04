# 盈志电商B2B服务器｜AI智能体系统

这是一个可直接部署到 GitHub Pages 的静态整站，包含：

- PWA：支持安装到桌面/手机主屏，支持基础离线访问
- GitHub Pages 自动部署工作流
- AI智能体：可生成选题、脚本、小红书笔记、视频号旁白、客服话术、1688详情页、复盘建议
- 本地数据：选题库、数据复盘、知识记录会保存在当前浏览器 localStorage
- CSV导出：内容复盘数据可导出为表格

## 目录结构

```text
.
├── index.html
├── offline.html
├── manifest.webmanifest
├── service-worker.js
├── .nojekyll
├── css/
│   └── styles.css
├── js/
│   └── app.js
├── assets/
│   └── icons/
│       ├── icon-192.png
│       └── icon-512.png
└── .github/
    └── workflows/
        └── deploy.yml
```

## 本地直接使用

双击 `index.html` 即可打开。部分PWA能力需要通过本地服务或HTTPS环境使用。

推荐本地预览：

```bash
python3 -m http.server 8080
```

然后打开：

```text
http://localhost:8080
```

## GitHub Pages自动部署

1. 新建 GitHub 仓库，例如：`yingzhi-b2b-agent`。
2. 把本目录全部文件上传到仓库根目录。
3. 打开仓库 `Settings → Pages`。
4. Source 选择 `GitHub Actions`。
5. 推送到 `main` 分支后，工作流会自动部署。
6. 部署成功后，在 Actions 或 Pages 页面查看访问链接。

## AI智能体设置

网页右上或 AI智能体 页面点击「AI设置」。

不填 API Key：使用本地规则智能体，可以离线生成基础内容。

填写 OpenAI 兼容接口：

```text
API地址：https://api.openai.com/v1/chat/completions
模型名称：gpt-4o-mini 或你自己的模型名
API Key：你的Key
```

> 安全提醒：GitHub Pages 是纯前端静态站。API Key 会保存在当前浏览器 localStorage，并由浏览器直接请求AI接口。适合内部测试，不适合公开生产。正式生产建议增加后端代理或 Serverless 函数统一保管 Key。

## 后续可升级方向

- 登录账号与权限
- 云端数据库
- 团队协作
- 素材库上传
- 客户CRM
- 自动生成周报
- 后端AI代理
