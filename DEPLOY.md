# SHIO 自动部署

适用于 Ubuntu 24.04、已安装 Nginx、拥有 sudo 权限的管理员和可从 GitHub 托管运行器访问的 SSH 服务。若 SSH 只允许家庭 IP，请保留限制，改用已有的安全网络通道或内网运行器。以下假设 shio 是新账号，网站位于独立域名或公网 IP 的根路径。

## 1. 在本机 PowerShell 生成专用密钥

```powershell
ssh-keygen -t ed25519 -f "$HOME/.ssh/shio_actions" -C shio-actions
Get-Content "$HOME/.ssh/shio_actions.pub"
```

为无人值守部署留空口令。若文件已存在，请勿覆盖。复制输出的整行公钥。私钥留在仓库外，不要发到聊天。

## 2. 在服务器管理员终端准备目录

```bash
sudo adduser --disabled-password --gecos "" shio
sudo install -d -o shio -g shio -m 755 /var/www/shio /var/www/shio/releases
sudo install -d -o shio -g shio -m 700 /home/shio/.ssh
sudo -u shio nano /home/shio/.ssh/authorized_keys
```

写入一行，格式为 `restrict ssh-ed25519 AAAA... shio-actions`，即 restrict、一个空格和刚才的完整公钥。Ctrl+O、回车保存，Ctrl+X 退出。无需给 shio 授予 sudo。

```bash
sudo chmod 600 /home/shio/.ssh/authorized_keys
sudo cat /etc/ssh/ssh_host_ed25519_key.pub
```

最后一条输出是服务器主机公钥，用于确认部署目标。请从可信的服务器控制台读取。

## 3. 配置 GitHub

在 [Actions Secrets](https://github.com/Shioalati/SHIO/settings/secrets/actions) 添加三个 Repository secrets。

| 名称 | 值 |
| --- | --- |
| SHIO_HOST | SSH 服务器 IP 或主机名，不带协议和端口 |
| SHIO_KEY | 本机私钥文件 shio_actions 的完整内容，含首尾行 |
| SHIO_KNOWN_HOSTS | 一行，格式为 `服务器IP ssh-ed25519 AAAA...`，用 SHIO_HOST 的值加空格和第 2 步输出的服务器主机公钥 |

本机用 `Get-Content -Raw "$HOME/.ssh/shio_actions" | Set-Clipboard` 复制私钥，粘贴到对应 Secret 后清空剪贴板。若端口不是 22，在 Actions 的 Variables 添加 SHIO_PORT，主机公钥行开头改为 `[服务器IP]:端口`。

只有可信人员应有权限修改 main 和工作流。参考 [GitHub Secrets 指南](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-secrets)。

## 4. 首次发布

在仓库根目录检查并提交，推送会触发部署。

```powershell
git add frontend .github/workflows/deploy.yml DEPLOY.md
git diff --cached --stat
git commit -m "Add SHIO frontend and automated deployment"
git push origin main
```

打开 [Actions](https://github.com/Shioalati/SHIO/actions) 查看结果。绿色表示构建和文件发布成功。确认服务器上已有 /var/www/shio/current/index.html，再接入 Nginx。

## 5. 一次性接入 Nginx

先运行 `sudo nginx -T` 检查现有站点。如果该域名已配置，在对应的 server 块中将 root 改为 /var/www/shio/current，保留原有 HTTPS 配置。若要新增站点，用 `sudo nano /etc/nginx/sites-available/shio` 写入以下内容。将 shio.example 换成已解析的域名，暂时没有域名就用服务器公网 IP。

```nginx
server {
    listen 80;
    server_name shio.example;
    root /var/www/shio/current;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
```

仅新增站点时执行第一行。若存在同名链接或出现域名冲突警告，先排查再重载。

```bash
sudo ln -s /etc/nginx/sites-available/shio /etc/nginx/sites-enabled/shio
sudo nginx -t && sudo systemctl reload nginx
curl -I -H 'Host: shio.example' http://127.0.0.1/
```

将 Host 替换为实际站点名，确认返回 200，再从外部浏览器访问。新站点示例仅提供 HTTP，正式使用域名时另行配置 HTTPS。

## 日常更新和回滚

推送到 main 且修改 frontend 或工作流时自动发布，也可在 Actions 手动运行。无需反复重载 Nginx。上传完毕才切换 current，未做线上健康检查。历史版本保留在 releases，按磁盘空间定期清理非当前版本。

需要回滚时，在服务器运行以下命令，先确认目标版本目录，再将 OLD_ID 替换为实际目录名。

```bash
cd /var/www/shio
ls -lt releases
readlink current
sudo -u shio test -s releases/OLD_ID/index.html &&
sudo -u shio ln -s releases/OLD_ID rollback &&
sudo -u shio mv -Tf rollback current
```

## 静态主页的 404 与搜索资源

当前站点只有一个 HTML 页面，更新日志和支持区使用页内锚点。发布 SEO 文件时，在 /etc/nginx/sites-available/shio 中找到提供 www.shioalati.org 静态页面的 server 块。若已有 location /，仅替换其中回退到 /index.html 的 try_files 行，避免重复定义 location。保留原有 TLS、域名跳转和 location = /api/visits 反向代理。

~~~nginx
location / {
    try_files $uri $uri/ =404;
}
~~~

检查没有把 404 改写成 200 的 error_page 规则。先备份现有配置，修改后执行 nginx -t && systemctl reload nginx。若未来引入前端路由，需单独处理有效路径。

上线后确认 / 返回 200，/robots.txt 返回纯文本，/sitemap.xml 返回 XML，/shio-share.png 返回 PNG，/api/visits 仍返回 JSON，任意不存在的路径返回 404。若 CDN 缓存了旧的 HTML，请刷新相应 URL 的缓存。
