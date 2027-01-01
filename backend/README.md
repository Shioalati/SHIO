# SHIO 主页访问计数

每次加载主页发送一次 POST。只统计到达接口并成功写入的请求，不区分访客，不追溯历史。刷新会重复计数，脚本也可能刷量。Go 服务只持久化数字，Nginx 和 Cloudflare 的日志策略独立。数据文件为 /var/lib/shio-counter/visits.txt，单实例使用，独立于前端发布目录。

## 首次安装

在 Ubuntu 管理员终端运行以下命令。确认 8787 未被占用。x86_64 选择 amd64，aarch64 选择 arm64。

~~~bash
uname -m
sudo ss -ltn 'sport = :8787'
~~~

在本机安装包目录（包含 shio-counter-amd64 和 shio-counter-arm64）打开 PowerShell。按需修改架构，输入平时登录的管理员账号和主机地址。命令通过 scp 上传到管理员主目录，使用现有 SSH 登录方式，不要用受限的 shio 账号。

~~~powershell
$arch = 'amd64'
$server = Read-Host 'user@host'
scp "./shio-counter-$arch" ./shio-visits.service "${server}:"
~~~

若从 Git 新拉取项目，二进制文件不在 Git 内。可在 backend 目录运行以下 PowerShell 命令重新编译，在 backend 目录上传。

~~~powershell
$env:GOOS='linux'
$env:GOARCH=$arch
$env:CGO_ENABLED='0'
go build -buildvcs=false -trimpath -o "shio-counter-$arch" .
~~~

在 Ubuntu 上执行。若使用 ARM，将第一行改成 arch=arm64。

~~~bash
arch=amd64
sudo install -m 755 "$HOME/shio-counter-$arch" /usr/local/bin/shio-counter
sudo install -m 644 "$HOME/shio-visits.service" /etc/systemd/system/shio-visits.service
sudo systemctl daemon-reload
sudo systemctl enable --now shio-visits
curl -fsS http://127.0.0.1:8787/api/visits
~~~

首次 GET 应返回 {"count":0}，不增加访问量。无需对公网开放 8787。

## Nginx

备份站点配置，再编辑。

~~~bash
sudo cp -a /etc/nginx/sites-available/shio /etc/nginx/sites-available/shio.before-visits
sudo nano /etc/nginx/sites-available/shio
~~~

在实际提供 www.shioalati.org 主页的 server 块内，与 location / 同级添加以下内容，保留现有 HTTPS、重定向和 root。

~~~nginx
location = /api/visits {
    proxy_pass http://127.0.0.1:8787;
    proxy_cache off;
    proxy_next_upstream off;
    client_max_body_size 1k;
}
~~~

~~~bash
sudo nginx -t && sudo systemctl reload nginx
curl -fsS https://www.shioalati.org/api/visits
~~~

应返回 JSON 数字对象。确认后发布前端，打开主页并刷新，页脚应显示递增的累计次数。无需把服务器信息发给 AI。

## 维护

现有 Actions 仅发布前端。Go 服务更新需重新编译、上传，使用 install 替换程序后执行 sudo systemctl restart shio-visits。备份时保留数据文件。故障时查看 sudo journalctl -u shio-visits -n 30。撤销时移除新增 location、检查并重载 Nginx，再运行 sudo systemctl disable --now shio-visits。保留计数文件。

本地开发在 backend 下运行 go run -buildvcs=false .，并重启前端 Vite，开发计数只保存在本地。

## GitHub Actions 自动部署

后端工作流与前端独立。PR 仅测试，main 上的 backend 或后端工作流变更会触发检查。仅当仓库 Actions **变量** SHIO_BACKEND_ENABLED 为 true 时，才允许 main 发布。复用原有 SHIO_HOST、SHIO_KEY、SHIO_KNOWN_HOSTS 和可选的 SHIO_PORT。

### 现有 Ubuntu 服务器一次性设置

仅适用于已按上文安装的 x86_64 服务。先检查 backend/setup.sh。脚本保留原程序和数据目录，将服务启动路径改为 /opt/shio-counter/current，初始指向原程序，允许 shio 管理该目录并免密码重启这一个服务。持有部署密钥者将能以计数服务身份执行代码并修改计数数据。保护好 main 分支与部署密钥。

在本机仓库根目录执行 PowerShell，使用现有管理员登录方式。

~~~powershell
$server = Read-Host 'root@host'
scp ./backend/setup.sh "${server}:/root/shio-setup.sh"
~~~

在服务器 root 终端执行以下命令。脚本只用于首次配置，已有同名配置时会停止。

~~~bash
sed -i 's/\r$//' /root/shio-setup.sh
bash /root/shio-setup.sh
systemctl show shio-visits -p ExecStart
~~~

确认 ExecStart 包含 /opt/shio-counter/current，再到 GitHub Settings → Secrets and variables → Actions → Variables 新建仓库变量 SHIO_BACKEND_ENABLED，值为 true。打开 Actions → SHIO backend → Run workflow，选择 main 完成首次发布。只需启用一次。服务重启时可能短暂不可用。GET /api/visits 健康检查不会加次数。部署只更新二进制，修改服务配置需要管理员另行应用。

### 停止自动部署或恢复原程序

先删除上述仓库变量并等待正在运行的发布结束。若要恢复原始程序，在 root 终端确认原程序仍可用后执行以下命令。保留历史二进制和计数文件。

~~~bash
test -x /usr/local/bin/shio-counter &&
rm /etc/systemd/system/shio-visits.service.d/ci.conf /etc/sudoers.d/shio-visits &&
systemctl daemon-reload &&
systemctl restart shio-visits.service
curl -fsS http://127.0.0.1:8787/api/visits
~~~

程序按 SHA256 保存在 /opt/shio-counter，current 和 previous 分别指向现版、上一版。定期清理两者之外的旧程序。自动回滚仅切换程序，不恢复数据。若部署被强制中断，请检查服务状态。
