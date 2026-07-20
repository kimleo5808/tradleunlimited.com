# 部署接线手动步骤（需要账号操作，一次性）

## 1. GitHub 远程仓库

本机没装 gh CLI，两种方式任选：

**方式 A（推荐，装 gh 后我可代办后续）**
```
winget install GitHub.cli
gh auth login
gh repo create tradleunlimited --private --source . --push
```

**方式 B（网页手动）**
1. github.com 新建仓库 `tradleunlimited`（Private 即可，不要初始化 README）
2. 回到项目目录执行：
```
git remote add origin https://github.com/<你的用户名>/tradleunlimited.git
git push -u origin main
```

## 2. Cloudflare Pages

1. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git
2. 选择 `tradleunlimited` 仓库，构建配置：
   - Framework preset: **Astro**
   - Build command: `pnpm build`
   - Build output directory: `dist`
3. 部署成功后 → Custom domains → 添加 `tradleunlimited.com`（域名 DNS 在 Cloudflare 时自动接管，按提示确认即可）
4. 建议同时把 `www.tradleunlimited.com` 做 301 重定向到裸域（Bulk Redirects 或 Pages 自带）

## 3. 上线后（Phase 5 再做）

- Google Search Console 验证域名 + 提交 `https://tradleunlimited.com/sitemap-index.xml`
- Bing Webmaster 同步导入
