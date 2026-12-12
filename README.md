# Node2Clash

把机场 Base64 订阅或节点链接转换成可直接使用的 `clash.yaml`。所有解析都在浏览器本地完成，不上传任何数据。

## 在线使用

<https://yuanshang000.github.io/sub_clash_moban/>

## 功能

- **Base64 订阅解码**：自动识别标准 Base64 / URL-safe Base64，自动补齐 padding，并保留订阅里的流量、到期时间等文字信息。
- **纯链接输入**：也可以直接粘贴一行一个的节点链接。
- **多段 `proxies:` 合并**：同一份文本里出现多个 `proxies:`（例如两份 YAML 直接拼接）时，会导入全部段落，不再只取第一段。
- **链接 + YAML 混合导入**：节点链接和 Clash `proxies:` 可以放在同一份输入里一起合并；聊天工具生成的 `[user@host](mailto:...)` 链接也会自动还原。
- **完整 Clash 配置**：生成头部设置、`proxies`、`proxy-groups`、`rules`，以及模板需要的 `rule-providers`。
- **双规则模板**：可在页面切换「源殇 617 条内置规则」或「ACL4SSR `clash_moban` 规则集」；后者会同时生成 `rule-providers` 与 `RULE-SET` 规则。
- **YAML 模板导出**：页面上的「下载源殇模板」固定导出 `clash_source_template.yaml`，其中 `proxies: ~`、`__ALL_PROXIES__` 均保留为占位符，方便继续编辑或交给其他转换工具。
- **源殇代理组**：内置 `源殇`、`自动选择`（url-test）、`故障转移`（fallback），以及 AI / 流媒体 / Telegram / 社交媒体 / Google / 游戏 / Apple / Microsoft / 广告拦截分组。
- **617 条规则**：来自 `clash_lizi.yaml`，包含国内外直连（DIRECT）、广告拦截、GEOIP CN、MATCH 等规则。
- **所见即所得**：YAML 行号 + 语法高亮，可直接复制或下载 `clash.yaml`。
- **节点管理**：节点卡片展示协议、服务器、传输方式等；节点链接可复制、下载为 txt，节点对象可下载为 JSON。
- **解码信息**：展示输入模式、链接数、有效节点、协议分布、失败原因和完整解码文本。

## 快速开始

直接双击 `index.html` 即可使用。若浏览器对本地文件的剪贴板权限有限制，可以启动一个本地静态服务器：

```powershell
cd D:\6\clash\node2clash
python -m http.server 8765
```

然后打开 <http://127.0.0.1:8765/>。

粘贴订阅后点击「解码并转换为 Clash」，或按 `Ctrl + Enter`。也可以把 `.txt` 文件拖进输入框。

## 支持的节点格式

| 协议 | 链接格式 |
| --- | --- |
| VMess | `vmess://<base64(JSON)>` |
| VLESS | `vless://uuid@host:port?...#name`，支持 TLS / Reality / ws / grpc / h2 / http |
| Trojan | `trojan://password@host:port?...#name` |
| Shadowsocks | SIP002、旧版 `ss://base64(method:password@host:port)`，支持 obfs / v2ray-plugin / shadow-tls |
| ShadowsocksR | `ssr://<base64>` |
| Hysteria2 | `hysteria2://` 或 `hy2://` |
| Hysteria | `hysteria://` |
| TUIC | `tuic://` |
| Snell | `snell://` |

VLESS、Hysteria2、TUIC 等协议需要 Clash Meta / Mihomo 内核。

合并规则：

- 多个 `proxies:` 段会全部读取，重复粘贴的完全相同的节点会自动去重。
- 同名但配置不同的节点会保留，生成 YAML 时自动追加序号（如 `proxy_1 2`）。
- 只识别文档顶层的 `proxies:`，不会把 `proxy-groups` 分组里的 `proxies:` 误当成节点列表。

## 生成内容

- `proxies`：所有成功解析的节点，名称自动去重；与保留名（如 `DIRECT`）冲突时会追加「节点」。
- **源殇模板**的 `proxy-groups`：
  - `源殇`：手动选择，包含「自动选择」「故障转移」和全部节点。
  - `自动选择`：`url-test`，每 86400 秒测速。
  - `故障转移`：`fallback`，每 7200 秒检测。
  - 其余分组均包含全部节点，并按原模板把 `源殇` / `DIRECT` / `REJECT` 放在合适位置。
- **ACL4SSR 模板**的 `proxy-groups`：完全沿用 `clash_moban.yaml` 的 17 个分组；`__ALL_PROXIES__` 会展开为全部节点，`include-all` / `filter` 地区分组保持原样。
- **源殇模板**的 `rules`：617 条规则全部保留，包括所有直连规则；模板中的旧分组目标 `宝可梦` 会自动改写为 `源殇`。
- **ACL4SSR 模板**的 `rules`：18 条 `RULE-SET` / `GEOIP` / `MATCH` 规则，以及 16 个 `rule-providers` 原样生成。

## 项目结构

```text
node2clash/
├─ index.html              页面结构
├─ assets/styles.css       浅色界面样式
├─ templates/
│  └─ clash_source_template.yaml   源殇 617 条规则的 YAML 模板
├─ js/
│  ├─ template.js          从 clash_lizi.yaml 提取的头部与 617 条规则
│  ├─ template_moban.js    从 clash_moban.yaml 提取的分组、规则与 rule-providers
│  ├─ parser.js            Base64 解码、链接识别、各协议解析
│  ├─ clash.js             clash.yaml 生成器
│  └─ app.js               页面交互、复制 / 下载 / 信息展示
└─ tools/
   ├─ extract_template.py  重新生成 js/template.js
   ├─ extract_moban.py     重新生成 js/template_moban.js
   ├─ export_templates.js  导出 templates/clash_source_template.yaml
   ├─ test_pipeline.js     Base64 → 节点 → YAML 全链路测试
   ├─ test_names.js        特殊节点名的 YAML 转义测试
   ├─ test_moban_template.js  ACL4SSR 模板生成与回读测试
   └─ test_template_export.js  YAML 模板导出测试
```

## 更新规则模板

修改 `../clash_lizi.yaml` 后，在项目根目录执行：

```powershell
python tools\extract_template.py ..\clash_lizi.yaml js\template.js
```

模板里保留的是原始 `宝可梦` 分组目标，生成时会自动改写为 `源殇`，因此直接重新提取模板也不会丢失重命名。

修改 `../clash_moban.yaml` 后，在项目根目录执行：

```powershell
python tools\extract_moban.py ..\clash_moban.yaml js\template_moban.js
```

`clash_moban.yaml` 里的 `proxies: ~` 只是占位，生成时会替换为实际节点；`__ALL_PROXIES__` 会展开为全部节点。

如果修改了源殇模板，可重新导出 YAML 模板文件：

```powershell
node tools\export_templates.js
```

ACL4SSR 模板仍可用于生成完整配置，但不再导出独立的 YAML 模板文件。

导出文件位于 `templates/`，可直接编辑；使用时把 `__ALL_PROXIES__` 替换为节点名称列表，或继续通过 Node2Clash 生成完整配置。

## 开发测试

```powershell
node tools\test_pipeline.js
node tools\test_names.js
node tools\test_merge.js
node tools\test_moban_template.js
node tools\test_template_export.js
```

`test_merge.js` 覆盖多段 `proxies:`、重复节点去重、链接 + YAML 混合，以及两份完整配置拼接。测试会在系统临时目录生成 YAML 文件，并输出节点数量、规则数量与关键断言结果。

## 说明

- 规则和分组名称与 `clash_lizi.yaml` 保持一致。
- ACL4SSR 模板的规则和分组名称与 `clash_moban.yaml` 保持一致。
- 节点里的 `allowInsecure` / `insecure` 会转换为 Clash 的 `skip-cert-verify`。
- 重复节点名会自动追加序号，保证代理组引用唯一。
- 所有数据只存在于当前页面内存中，刷新即清空。
