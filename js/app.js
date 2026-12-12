/* Node2Clash - 界面交互 */
(function () {
  "use strict";

  var SAMPLE_BASE64 =
    "5Ymp5L2Z5rWB6YeP77yaODguODggR0IK6Led56a75LiL5qyh6YeN572u5Ymp5L2Z77yaMTIg5aSpCuWll+mkkOWIsOacn++8mjIwMjctMTItMzEKdm1lc3M6Ly9leUoySWpvaU1pSXNJbkJ6SWpvaThKK0hyZkNmaDdBZzZhYVo1cml2SURBeElId2c1NlM2NUw2TElpd2lZV1JrSWpvaWFHc3hMbVY0WVcxd2JHVXVZMjl0SWl3aWNHOXlkQ0k2SWpRME15SXNJbWxrSWpvaU1URXhNVEV4TVRFdE1qSXlNaTB6TXpNekxUUTBORFF0TlRVMU5UVTFOVFUxTlRVMUlpd2lZV2xrSWpvaU1DSXNJbk5qZVNJNkltRjFkRzhpTENKdVpYUWlPaUozY3lJc0ltaHZjM1FpT2lKalpHNHVaWGhoYlhCc1pTNWpiMjBpTENKd1lYUm9Jam9pTDNkeklpd2lkR3h6SWpvaWRHeHpJaXdpYzI1cElqb2lZMlJ1TG1WNFlXMXdiR1V1WTI5dElpd2labkFpT2lKamFISnZiV1VpZlE9PQp2bGVzczovL2FhYWFhYWFhLWJiYmItY2NjYy1kZGRkLWVlZWVlZWVlZWVlZUBzZzEuZXhhbXBsZS5jb206NDQzP2VuY3J5cHRpb249bm9uZSZzZWN1cml0eT10bHMmc25pPXd3dy5zaG9waWZ5LmNvbSZ0eXBlPXdzJmhvc3Q9Y2RuLmV4YW1wbGUuY29tJnBhdGg9JTJGdmxlc3MmZmxvdz14dGxzLXJwcngtdmlzaW9uJmZwPWNocm9tZSMlRjAlOUYlODclQjglRjAlOUYlODclQUMlMjAlRTYlOTYlQjAlRTUlOEElQTAlRTUlOUQlQTElMjAwMSUyMCU3QyUyMCVFNyVBNCVCQSVFNCVCRSU4Qgp0cm9qYW46Ly9kZW1vLXBhc3NAanAxLmV4YW1wbGUuY29tOjQ0Mz9zZWN1cml0eT10bHMmc25pPXd3dy5iaW5nLmNvbSZ0eXBlPXRjcCMlRjAlOUYlODclQUYlRjAlOUYlODclQjUlMjAlRTYlOTclQTUlRTYlOUMlQUMlMjAwMSUyMCU3QyUyMCVFNyVBNCVCQSVFNCVCRSU4QgpoeXN0ZXJpYTI6Ly9kZW1vLWh5MkB1czEuZXhhbXBsZS5jb206NDQzP3NuaT13d3cuYmluZy5jb20maW5zZWN1cmU9MSMlRjAlOUYlODclQkElRjAlOUYlODclQjglMjAlRTclQkUlOEUlRTUlOUIlQkQlMjAwMSUyMCU3QyUyMCVFNyVBNCVCQSVFNCVCRSU4QgpzczovL1lXVnpMVEkxTmkxblkyMDZaR1Z0Ynkxd1lYTnpAZGUxLmV4YW1wbGUuY29tOjgzODgjJUYwJTlGJTg3JUE5JUYwJTlGJTg3JUFBJTIwJUU1JUJFJUI3JUU1JTlCJUJEJTIwMDElMjAlN0MlMjAlRTclQTQlQkElRTQlQkUlOEI=";

  var $ = function (id) {
    return document.getElementById(id);
  };

  var els = {
    input: $("input"),
    inputCount: $("inputCount"),
    inputDetect: $("inputDetect"),
    dropzone: $("dropzone"),
    fileInput: $("fileInput"),
    sampleBtn: $("sampleBtn"),
    clearBtn: $("clearBtn"),
    convertBtn: $("convertBtn"),
    convertSpinner: $("convertSpinner"),
    convertIcon: $("convertIcon"),
    convertLabel: $("convertLabel"),
    status: $("status"),
    resultSummary: $("resultSummary"),
    yamlStat: $("yamlStat"),
    nodeStat: $("nodeStat"),
    yamlView: $("yamlView"),
    nodeList: $("nodeList"),
    copyYaml: $("copyYaml"),
    downloadYaml: $("downloadYaml"),
    copyNodes: $("copyNodes"),
    downloadNodes: $("downloadNodes"),
    downloadJson: $("downloadJson"),
    statMode: $("statMode"),
    statLinks: $("statLinks"),
    statLinksLabel: $("statLinksLabel"),
    statNodes: $("statNodes"),
    statErrors: $("statErrors"),
    statProtocols: $("statProtocols"),
    subInfo: $("subInfo"),
    decodedText: $("decodedText"),
    copyDecoded: $("copyDecoded"),
    downloadDecoded: $("downloadDecoded"),
    errorBlock: $("errorBlock"),
    errorList: $("errorList"),
    errorCount: $("errorCount"),
    templateSelect: $("templateSelect"),
    downloadTemplate: $("downloadTemplate"),
    badgeRules: $("badgeRules"),
    badgeGroups: $("badgeGroups"),
    footerTemplate: $("footerTemplate"),
    toast: $("toast"),
  };

  var state = {
    template: "lizi",
    yaml: "",
    decodedText: "",
    info: null,
    nodes: [],
    links: [],
    errors: [],
    infoLines: [],
  };

  var toastTimer = 0;

  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function truncate(text, max) {
    var value = String(text === undefined || text === null ? "" : text);
    if (value.length <= max) return value;
    return value.slice(0, max - 1) + "…";
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 B";
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(2) + " MB";
  }

  function byteLength(text) {
    if (typeof TextEncoder !== "undefined") {
      return new TextEncoder().encode(text).length;
    }
    return unescape(encodeURIComponent(text)).length;
  }

  function showToast(message, type) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.className = "toast" + (type === "err" ? " err" : "") + " show";
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      els.toast.className = "toast" + (type === "err" ? " err" : "");
    }, 1900);
  }

  function setStatus(message, type) {
    if (!message) {
      els.status.hidden = true;
      els.status.innerHTML = "";
      return;
    }
    var icon = type === "err" ? "i-alert" : type === "warn" ? "i-alert" : "i-check";
    els.status.hidden = false;
    els.status.className = "status " + (type || "ok");
    els.status.innerHTML =
      '<svg class="icon"><use href="#' +
      icon +
      '"></use></svg><span>' +
      message +
      "</span>";
  }

  function setLoading(loading) {
    els.convertBtn.disabled = loading;
    els.convertSpinner.hidden = !loading;
    els.convertIcon.style.display = loading ? "none" : "";
    els.convertLabel.textContent = loading ? "正在解析…" : "解码并转换为 Clash";
  }

  function updateTemplateUI() {
    if (!window.ClashGenerator || typeof ClashGenerator.templateInfo !== "function") return;
    var meta = ClashGenerator.templateInfo(state.template);
    if (els.badgeRules) els.badgeRules.textContent = meta.rules + " 条规则";
    if (els.badgeGroups) els.badgeGroups.textContent = meta.groups + " 个代理组";
    if (els.footerTemplate) {
      els.footerTemplate.textContent =
        state.template === "moban"
          ? "规则模板来自 " + meta.source + " · ACL4SSR 规则集"
          : "规则模板来自 " + meta.source + " · 源殇代理组";
    }
  }

  function copyText(text, label) {
    if (!text) {
      showToast("没有可复制的内容", "err");
      return;
    }
    var done = function () {
      showToast(label + " 已复制");
    };
    var fallback = function () {
      try {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-1000px";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        if (ok) done();
        else showToast("复制失败，请手动选择文本", "err");
      } catch (e) {
        showToast("复制失败，请手动选择文本", "err");
      }
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done, fallback);
    } else {
      fallback();
    }
  }

  function download(filename, text, mime) {
    if (!text) {
      showToast("没有可下载的内容", "err");
      return;
    }
    var blob = new Blob([text], { type: (mime || "text/plain") + ";charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1200);
    showToast("已开始下载 " + filename);
  }

  function cleanNode(node) {
    var copy = {};
    Object.keys(node).forEach(function (key) {
      if (key.charAt(0) === "_") return;
      copy[key] = node[key];
    });
    return copy;
  }

  /* ---------- tabs ---------- */

  function activateTab(name) {
    var tabs = document.querySelectorAll(".tab");
    var panels = document.querySelectorAll(".tab-panel");
    var i;
    for (i = 0; i < tabs.length; i += 1) {
      var isActive = tabs[i].getAttribute("data-tab") === name;
      tabs[i].classList.toggle("active", isActive);
      tabs[i].setAttribute("aria-selected", isActive ? "true" : "false");
    }
    for (i = 0; i < panels.length; i += 1) {
      panels[i].classList.toggle("active", panels[i].getAttribute("data-panel") === name);
    }
  }

  function bindTabs() {
    var tabs = document.querySelectorAll(".tab");
    for (var i = 0; i < tabs.length; i += 1) {
      tabs[i].addEventListener("click", function (event) {
        activateTab(event.currentTarget.getAttribute("data-tab"));
      });
    }
  }

  /* ---------- input detection ---------- */

  function updateInputMeta() {
    var raw = els.input.value;
    var lines = raw ? raw.split(/\r?\n/).length : 0;
    els.inputCount.textContent = raw.length ? raw.length + " 字符 · " + lines + " 行" : "0 字符";
    if (!raw.trim()) {
      els.inputDetect.textContent = "等待输入";
      return;
    }
    if (NodeParser.looksLikeClashYaml(raw)) {
      var proxyCount = (raw.match(/^[ \t]*\\?-\s*(?:\{\s*)?name\s*:/gm) || []).length;
      var rawLinks = NodeParser.extractLinks(raw);
      els.inputDetect.textContent =
        "检测到 Clash YAML · " +
        (proxyCount || "?") +
        " 个代理" +
        (rawLinks.length ? " + " + rawLinks.length + " 条节点链接" : "");
      return;
    }
    var links = NodeParser.extractLinks(raw);
    if (links.length) {
      els.inputDetect.textContent = "检测到 " + links.length + " 条节点链接";
      return;
    }
    var compact = raw.replace(/[\r\n\t ]+/g, "");
    if (/^[A-Za-z0-9+/=_-]+$/.test(compact) && compact.length >= 8 && /[A-Za-z]/.test(compact)) {
      els.inputDetect.textContent = "检测到 Base64 · " + compact.length + " 字符";
      return;
    }
    els.inputDetect.textContent = "未识别到节点链接";
  }

  /* ---------- yaml highlight ---------- */

  function highlightScalar(text) {
    if (!text) return "";
    var trimmed = text.trim();
    if (!trimmed) return escapeHtml(text);
    if (/^'.*'$/.test(trimmed)) return '<span class="tok-str">' + escapeHtml(text) + "</span>";
    if (/^(true|false)$/i.test(trimmed)) return '<span class="tok-bool">' + escapeHtml(text) + "</span>";
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) return '<span class="tok-num">' + escapeHtml(text) + "</span>";
    return escapeHtml(text);
  }

  function highlightLine(line, inRules) {
    if (!line) return "";
    if (/^\s*#/.test(line)) {
      return '<span class="tok-comment">' + escapeHtml(line) + "</span>";
    }
    var keyMatch = line.match(/^(\s*)(-\s+)?([A-Za-z0-9_.-]+)(:)(\s*)(.*)$/);
    if (keyMatch) {
      var out = escapeHtml(keyMatch[1]);
      if (keyMatch[2]) out += '<span class="tok-dash">' + escapeHtml(keyMatch[2]) + "</span>";
      out += '<span class="tok-key">' + escapeHtml(keyMatch[3]) + "</span>";
      out += '<span class="tok-punc">:</span>';
      out += escapeHtml(keyMatch[5]);
      out += highlightScalar(keyMatch[6]);
      return out;
    }
    var seqMatch = line.match(/^(\s*)(-\s+)(.*)$/);
    if (seqMatch) {
      var body = seqMatch[3];
      if (inRules) {
        var parts = body.split(",");
        if (parts.length > 1) {
          var policy = parts[parts.length - 1];
          var before = body.slice(0, body.length - policy.length);
          return (
            escapeHtml(seqMatch[1]) +
            '<span class="tok-dash">' +
            escapeHtml(seqMatch[2]) +
            "</span>" +
            escapeHtml(before) +
            '<span class="tok-key">' +
            escapeHtml(policy) +
            "</span>"
          );
        }
      }
      return (
        escapeHtml(seqMatch[1]) +
        '<span class="tok-dash">' +
        escapeHtml(seqMatch[2]) +
        "</span>" +
        highlightScalar(body)
      );
    }
    return escapeHtml(line);
  }

  function renderYaml() {
    if (!state.yaml) {
      els.yamlView.innerHTML =
        '<div class="empty-state"><svg class="icon huge"><use href="#i-code"></use></svg><strong>等待生成</strong><span>解析节点后，这里会显示完整的 clash.yaml</span></div>';
      els.yamlStat.textContent = "0 行 · 0 B";
      return;
    }
    var text = state.yaml.replace(/\n$/, "");
    var lines = text.split("\n");
    var html = [];
    var inRules = false;
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i];
      if (/^rules:/.test(line)) inRules = true;
      html.push(
        '<div class="code-line' +
          (inRules ? " is-rule" : "") +
          '">' +
          highlightLine(line, inRules) +
          "</div>"
      );
    }
    els.yamlView.innerHTML = html.join("");
    els.yamlStat.textContent = lines.length + " 行 · " + formatBytes(byteLength(state.yaml));
  }

  /* ---------- node cards ---------- */

  function buildTags(node) {
    var tags = [];
    if (node.network && node.network !== "tcp") tags.push(node.network);
    if (node.tls) tags.push("TLS");
    if (node["reality-opts"]) tags.push("Reality");
    var sni = node.servername || node.sni;
    if (sni) tags.push("SNI " + truncate(sni, 22));
    if (node.flow) tags.push(node.flow);
    if (node.plugin) tags.push("plugin " + node.plugin);
    if (node.cipher) tags.push(node.cipher);
    if (node.obfs) tags.push("obfs " + node.obfs);
    return tags;
  }

  function buildDetails(node) {
    var rows = [];
    function add(label, value) {
      if (value === undefined || value === null || value === "") return;
      rows.push([label, String(value)]);
    }
    add("server", node.server);
    add("port", node.port);
    add("network", node.network);
    add("tls", node.tls === true ? "true" : node.tls);
    add("sni", node.servername || node.sni);
    if (node["ws-opts"]) {
      add("ws path", node["ws-opts"].path);
      if (node["ws-opts"].headers) add("ws Host", node["ws-opts"].headers.Host);
    }
    if (node["grpc-opts"]) add("grpc", node["grpc-opts"]["grpc-service-name"]);
    if (node["h2-opts"]) add("h2 path", node["h2-opts"].path);
    add("flow", node.flow);
    add("plugin", node.plugin);
    add("cipher", node.cipher);
    return rows;
  }

  function renderNodes() {
    if (!state.nodes.length) {
      els.nodeList.innerHTML =
        '<div class="empty-state"><svg class="icon huge"><use href="#i-shield"></use></svg><strong>暂无节点</strong><span>解析成功后会以卡片形式展示每个节点</span></div>';
      els.nodeStat.textContent = "0 个节点";
      return;
    }
    var html = [];
    for (var i = 0; i < state.nodes.length; i += 1) {
      var node = state.nodes[i];
      var proto = String(node.type || "unknown").toLowerCase();
      var tags = buildTags(node);
      var details = buildDetails(node);
      var tagHtml = "";
      for (var t = 0; t < tags.length; t += 1) {
        tagHtml += '<span class="tag">' + escapeHtml(tags[t]) + "</span>";
      }
      var detailHtml = "";
      if (details.length) {
        detailHtml = '<details class="node-details"><summary>详情</summary><div class="kv-list">';
        for (var d = 0; d < details.length; d += 1) {
          detailHtml +=
            '<div class="kv"><span>' +
            escapeHtml(details[d][0]) +
            "</span><code>" +
            escapeHtml(truncate(details[d][1], 48)) +
            "</code></div>";
        }
        detailHtml += "</div></details>";
      }
      html.push(
        '<article class="node-card" style="--i:' +
          i +
          '">' +
          '<div class="node-top">' +
          '<span class="proto" data-proto="' +
          escapeHtml(proto) +
          '">' +
          escapeHtml(proto) +
          "</span>" +
          '<span class="node-name" title="' +
          escapeHtml(node.name) +
          '">' +
          escapeHtml(node.name) +
          "</span>" +
          '<button class="icon-btn" type="button" data-copy-index="' +
          i +
          '" title="复制原始链接"><svg class="icon"><use href="#i-copy"></use></svg></button>' +
          "</div>" +
          '<div class="node-server">' +
          escapeHtml(node.server + ":" + node.port) +
          "</div>" +
          (tagHtml ? '<div class="node-tags">' + tagHtml + "</div>" : "") +
          detailHtml +
          "</article>"
      );
    }
    els.nodeList.innerHTML = html.join("");
    els.nodeStat.textContent = state.nodes.length + " 个节点";
  }

  /* ---------- info ---------- */

  function renderInfo() {
    var info = state.info || {};
    var modeText = info.yaml
      ? info.nodes && info.nodes.length
        ? "Clash YAML + 节点链接"
        : "Clash YAML"
      : info.base64
        ? "Base64"
        : "明文链接";
    if (info.encoding) modeText += " · " + info.encoding;
    els.statMode.textContent = modeText;
    els.statMode.title = modeText;
    els.statLinks.textContent = String(info.yaml ? state.nodes.length : info.nodes ? info.nodes.length : 0);
    if (els.statLinksLabel) {
      els.statLinksLabel.textContent = info.yaml ? "代理条目" : "链接数量";
    }
    els.statNodes.textContent = String(state.nodes.length);
    els.statErrors.textContent = String(state.errors.length);

    var counts = {};
    state.nodes.forEach(function (node) {
      var type = String(node.type || "unknown").toLowerCase();
      counts[type] = (counts[type] || 0) + 1;
    });
    var entries = Object.keys(counts)
      .sort(function (a, b) {
        return counts[b] - counts[a];
      })
      .map(function (key) {
        return key + " " + counts[key];
      });
    els.statProtocols.textContent = entries.length ? entries.join(" · ") : "—";
    els.statProtocols.title = entries.join(" · ");

    if (state.infoLines.length) {
      var chips = [];
      var max = Math.min(state.infoLines.length, 40);
      for (var i = 0; i < max; i += 1) {
        chips.push('<span class="sub-chip">' + escapeHtml(truncate(state.infoLines[i], 260)) + "</span>");
      }
      if (state.infoLines.length > max) {
        chips.push('<span class="sub-chip">还有 ' + (state.infoLines.length - max) + " 行…</span>");
      }
      els.subInfo.innerHTML = chips.join("");
    } else {
      els.subInfo.innerHTML = '<div class="muted">暂无订阅信息</div>';
    }

    els.decodedText.textContent = state.decodedText || "暂无内容";

    if (state.errors.length) {
      els.errorBlock.hidden = false;
      els.errorCount.textContent = state.errors.length + " 条";
      els.errorList.innerHTML = state.errors
        .map(function (err) {
          return (
            "<li>第 " +
            escapeHtml(err.index) +
            " 条：" +
            escapeHtml(err.message) +
            '<span class="error-link">' +
            escapeHtml(truncate(err.link, 180)) +
            "</span></li>"
          );
        })
        .join("");
    } else {
      els.errorBlock.hidden = true;
      els.errorList.innerHTML = "";
      els.errorCount.textContent = "";
    }
  }

  function refreshButtons() {
    var hasYaml = !!state.yaml;
    var hasLinks = state.links.length > 0;
    var hasNodes = state.nodes.length > 0;
    var hasDecoded = !!state.decodedText;
    els.copyYaml.disabled = !hasYaml;
    els.downloadYaml.disabled = !hasYaml;
    els.copyNodes.disabled = !hasLinks;
    els.downloadNodes.disabled = !hasLinks;
    els.downloadJson.disabled = !hasNodes;
    els.copyDecoded.disabled = !hasDecoded;
    els.downloadDecoded.disabled = !hasDecoded;
  }

  /* ---------- convert ---------- */

  function resetResults() {
    state.yaml = "";
    state.decodedText = "";
    state.info = null;
    state.nodes = [];
    state.links = [];
    state.errors = [];
    state.infoLines = [];
    els.resultSummary.textContent = "还没有生成内容";
    renderYaml();
    renderNodes();
    renderInfo();
    refreshButtons();
    setStatus("");
  }

  function collectInfoLines(decodedText) {
    var lines = String(decodedText || "").split(/\r?\n/);
    var out = [];
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i].trim();
      if (!line) continue;
      if (NodeParser.isLink(line)) continue;
      if (/^[A-Za-z0-9+/=_-]{80,}$/.test(line)) continue;
      out.push(line);
    }
    return out;
  }

  function convert() {
    var raw = els.input.value;
    if (!raw.trim()) {
      setStatus("请先粘贴 Base64 订阅或节点链接。", "err");
      showToast("请先输入内容", "err");
      els.input.focus();
      return;
    }
    setStatus("");
    setLoading(true);
    setTimeout(function () {
      try {
        var info = NodeParser.decodeInput(raw);
        var linkParsed = NodeParser.parseNodes(info.nodes || []);
        var parsed = {
          proxies: linkParsed.proxies.concat(info.proxies || []),
          errors: (info.errors || []).concat(linkParsed.errors),
        };
        var decodedText = info.decodedText || raw.trim();

        state.info = info;
        state.links = (info.nodes || []).slice();
        state.nodes = parsed.proxies;
        state.errors = parsed.errors;
        state.decodedText = decodedText;
        state.infoLines = info.yaml ? [] : collectInfoLines(decodedText);
        state.yaml = "";

        if (!parsed.proxies.length) {
          renderInfo();
          renderNodes();
          renderYaml();
          refreshButtons();
          setLoading(false);
          if (info.yaml) {
            els.resultSummary.textContent = "未识别到 Clash 代理";
            setStatus("YAML 中没有解析到有效代理，请确认 proxies: 下的条目包含 type、server、port。", "err");
          } else {
            els.resultSummary.textContent = "未识别到节点链接";
            setStatus(
              "没有识别到节点链接。请确认输入是 Base64 订阅内容，或每行以 vmess://、vless://、trojan://、ss:// 等协议开头。",
              "err"
            );
          }
          activateTab("info");
          showToast(info.yaml ? "未识别到 Clash 代理" : "未识别到节点链接", "err");
          return;
        }

        try {
          state.yaml = ClashGenerator.generate(parsed.proxies, { template: state.template });
        } catch (genError) {
          state.yaml = "";
          renderInfo();
          renderNodes();
          renderYaml();
          refreshButtons();
          setLoading(false);
          els.resultSummary.textContent = "节点解析完成，但生成 YAML 失败";
          setStatus(escapeHtml(genError.message || String(genError)), "err");
          activateTab("info");
          showToast("生成失败", "err");
          return;
        }

        renderYaml();
        renderNodes();
        renderInfo();
        refreshButtons();
        setLoading(false);

        var total = parsed.proxies.length;
        var failed = parsed.errors.length;
        var yamlCount = (info.proxies || []).length;
        var linkCount = linkParsed.proxies.length;
        var templateMeta = ClashGenerator.templateInfo(state.template);
        els.resultSummary.textContent =
          "已生成 · " +
          total +
          " 个节点" +
          (info.yaml && linkCount ? "（YAML " + yamlCount + " + 链接 " + linkCount + "）" : "") +
          " · " +
          templateMeta.groups +
          " 个代理组 · " +
          templateMeta.rules +
          " 条规则" +
          (templateMeta.providers ? " · " + templateMeta.providers + " 个规则集" : "");
        if (failed) {
          setStatus(
            "成功解析 " +
              total +
              " 个节点，失败 " +
              failed +
              " 条。失败详情可在「解码信息」中查看。",
            "warn"
          );
          showToast("已生成，但有 " + failed + " 条失败", "err");
        } else {
          setStatus(
            info.yaml && linkCount
              ? "已合并 " +
                total +
                " 个节点（Clash YAML " +
                yamlCount +
                " 个 + 链接 " +
                linkCount +
                " 条）并生成完整规则。"
              : info.yaml
              ? "已导入 " + total + " 个 Clash 代理并生成完整规则模板。"
              : "解析完成，已按「" + templateMeta.label + "」生成 " + total + " 个节点与完整规则。",
            "ok"
          );
          showToast(info.yaml ? "已导入 Clash 代理" : "已生成 clash.yaml");
        }
        activateTab("yaml");
      } catch (error) {
        setLoading(false);
        setStatus("发生错误：" + escapeHtml(error && error.message ? error.message : String(error)), "err");
        showToast("转换失败", "err");
      }
    }, 40);
  }

  /* ---------- events ---------- */

  function readFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      els.input.value = String(reader.result || "");
      updateInputMeta();
      convert();
    };
    reader.onerror = function () {
      showToast("文件读取失败", "err");
    };
    reader.readAsText(file, "utf-8");
  }

  function bindEvents() {
    els.input.addEventListener("input", updateInputMeta);

    els.convertBtn.addEventListener("click", convert);

    if (els.templateSelect) {
      els.templateSelect.addEventListener("change", function () {
        state.template = els.templateSelect.value === "moban" ? "moban" : "lizi";
        updateTemplateUI();
        if (state.nodes.length) convert();
      });
    }

    if (els.downloadTemplate) {
      els.downloadTemplate.addEventListener("click", function () {
        try {
          var yaml = ClashGenerator.generateTemplate();
          download("clash_source_template.yaml", yaml, "text/yaml");
          showToast("源殇模板已下载");
        } catch (error) {
          showToast(error && error.message ? error.message : "模板导出失败", "err");
        }
      });
    }

    els.sampleBtn.addEventListener("click", function () {
      els.input.value = SAMPLE_BASE64;
      updateInputMeta();
      convert();
    });

    els.clearBtn.addEventListener("click", function () {
      els.input.value = "";
      updateInputMeta();
      resetResults();
      els.input.focus();
      showToast("已清空");
    });

    els.fileInput.addEventListener("change", function (event) {
      readFile(event.target.files && event.target.files[0]);
      event.target.value = "";
    });

    ["dragenter", "dragover"].forEach(function (name) {
      els.dropzone.addEventListener(name, function (event) {
        event.preventDefault();
        els.dropzone.classList.add("dragging");
      });
    });

    ["dragleave", "drop"].forEach(function (name) {
      els.dropzone.addEventListener(name, function (event) {
        event.preventDefault();
        if (name === "dragleave" && els.dropzone.contains(event.relatedTarget)) return;
        els.dropzone.classList.remove("dragging");
      });
    });

    els.dropzone.addEventListener("drop", function (event) {
      var files = event.dataTransfer && event.dataTransfer.files;
      if (files && files.length) readFile(files[0]);
    });

    document.addEventListener("dragover", function (event) {
      event.preventDefault();
    });
    document.addEventListener("drop", function (event) {
      event.preventDefault();
    });

    document.addEventListener("keydown", function (event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        convert();
      }
    });

    els.copyYaml.addEventListener("click", function () {
      copyText(state.yaml, "clash.yaml");
    });

    els.downloadYaml.addEventListener("click", function () {
      download("clash.yaml", state.yaml, "text/yaml");
    });

    els.copyNodes.addEventListener("click", function () {
      copyText(state.links.join("\n"), "节点链接");
    });

    els.downloadNodes.addEventListener("click", function () {
      download("nodes.txt", state.links.join("\n"), "text/plain");
    });

    els.downloadJson.addEventListener("click", function () {
      download("nodes.json", JSON.stringify(state.nodes.map(cleanNode), null, 2), "application/json");
    });

    els.copyDecoded.addEventListener("click", function () {
      copyText(state.decodedText, "解码文本");
    });

    els.downloadDecoded.addEventListener("click", function () {
      download("decoded.txt", state.decodedText, "text/plain");
    });

    els.nodeList.addEventListener("click", function (event) {
      var button = event.target.closest("[data-copy-index]");
      if (!button) return;
      var index = Number(button.getAttribute("data-copy-index"));
      var node = state.nodes[index];
      if (!node) return;
      copyText(node.__raw || JSON.stringify(cleanNode(node), null, 2), "节点链接");
    });
  }

  function init() {
    if (els.templateSelect) els.templateSelect.value = state.template;
    bindTabs();
    bindEvents();
    updateTemplateUI();
    updateInputMeta();
    resetResults();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
