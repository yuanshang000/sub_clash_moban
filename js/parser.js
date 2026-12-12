(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.NodeParser = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var LINK_RE = /^(vmess|vless|trojan|ss|ssr|hysteria2|hy2|hysteria|tuic|snell):\/\//i;
  var BASE64_RE = /^[A-Za-z0-9+/=_-]+$/;

  function decodeUtf8(bytes) {
    if (typeof TextDecoder !== "undefined") {
      return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
    }
    var out = "";
    for (var i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
    try {
      return decodeURIComponent(escape(out));
    } catch (e) {
      return out;
    }
  }

  function base64Decode(input) {
    var s = String(input == null ? "" : input).replace(/[\r\n\t ]+/g, "").trim();
    if (!s) throw new Error("空的 Base64 内容");
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    if (!BASE64_RE.test(s)) throw new Error("包含非 Base64 字符");
    if (/=/.test(s)) s = s.replace(/=+$/, "");
    if (s.length % 4 === 1) throw new Error("Base64 长度非法");
    while (s.length % 4) s += "=";

    var bytes;
    if (typeof Buffer !== "undefined" && typeof Buffer.from === "function") {
      bytes = Buffer.from(s, "base64");
    } else if (typeof atob === "function") {
      var bin = atob(s);
      bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    } else {
      throw new Error("当前环境不支持 Base64 解码");
    }
    return decodeUtf8(bytes);
  }

  function safeDecodeURIComponent(str) {
    try {
      return decodeURIComponent(str);
    } catch (e) {
      return str;
    }
  }

  function cleanHost(host) {
    return String(host == null ? "" : host)
      .trim()
      .replace(/^\[/, "")
      .replace(/\]$/, "");
  }

  function splitHostPort(hostport) {
    var hp = String(hostport || "").trim();
    if (!hp) return ["", ""];
    if (hp.charAt(0) === "[") {
      var end = hp.indexOf("]");
      if (end >= 0) {
        var rest = hp.slice(end + 1);
        return [hp.slice(1, end), rest.charAt(0) === ":" ? rest.slice(1) : ""];
      }
    }
    var idx = hp.lastIndexOf(":");
    if (idx === -1) return [hp, ""];
    return [hp.slice(0, idx), hp.slice(idx + 1)];
  }

  function decodeName(fragment) {
    if (!fragment) return "";
    return safeDecodeURIComponent(String(fragment).replace(/^#/, "")).trim();
  }

  function splitList(value) {
    if (!value) return [];
    return String(value)
      .split(",")
      .map(function (item) {
        return item.trim();
      })
      .filter(Boolean);
  }

  function parseQuery(raw) {
    var out = {};
    if (!raw) return out;
    var parts = String(raw).split("&");
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      var eq = parts[i].indexOf("=");
      if (eq === -1) {
        out[safeDecodeURIComponent(parts[i])] = "";
      } else {
        out[safeDecodeURIComponent(parts[i].slice(0, eq))] = safeDecodeURIComponent(parts[i].slice(eq + 1));
      }
    }
    return out;
  }

  function splitLink(link) {
    var noScheme = link.replace(/^[a-zA-Z0-9]+:\/\//, "");
    var fragment = "";
    var hashIdx = noScheme.indexOf("#");
    if (hashIdx >= 0) {
      fragment = noScheme.slice(hashIdx + 1);
      noScheme = noScheme.slice(0, hashIdx);
    }
    var query = "";
    var qIdx = noScheme.indexOf("?");
    if (qIdx >= 0) {
      query = noScheme.slice(qIdx + 1);
      noScheme = noScheme.slice(0, qIdx);
    }
    var path = "";
    var slashIdx = noScheme.indexOf("/");
    if (slashIdx >= 0) {
      path = noScheme.slice(slashIdx);
      noScheme = noScheme.slice(0, slashIdx);
    }
    var userinfo = "";
    var atIdx = noScheme.lastIndexOf("@");
    if (atIdx >= 0) {
      userinfo = noScheme.slice(0, atIdx);
      noScheme = noScheme.slice(atIdx + 1);
    }
    var hp = splitHostPort(noScheme);
    return {
      userinfo: userinfo,
      host: cleanHost(hp[0]),
      port: hp[1],
      path: path,
      query: parseQuery(query),
      fragment: fragment,
    };
  }

  function truthy(value) {
    if (value === true) return true;
    var v = String(value == null ? "" : value).trim().toLowerCase();
    return v === "1" || v === "true" || v === "yes" || v === "on";
  }

  function parseTransport(proxy, network, params, pathFallback) {
    var net = String(network || "tcp").toLowerCase();
    if (net === "tcp" || net === "none") return proxy;
    proxy.network = net;
    if (net === "ws") {
      var ws = { path: params.path || pathFallback || "/" };
      if (params.host) ws.headers = { Host: params.host };
      if (params.ed) ws["max-early-data"] = Number(params.ed);
      if (params.eh) ws["early-data-header-name"] = params.eh;
      proxy["ws-opts"] = ws;
    } else if (net === "grpc") {
      proxy["grpc-opts"] = {
        "grpc-service-name": params.serviceName || params.service || params.path || "",
      };
    } else if (net === "h2") {
      var h2 = { path: params.path || pathFallback || "/" };
      if (params.host) h2.host = splitList(params.host);
      proxy["h2-opts"] = h2;
    } else if (net === "http") {
      proxy["http-opts"] = {
        path: splitList(params.path || pathFallback || "/"),
        headers: params.host ? { Host: splitList(params.host) } : undefined,
      };
    } else if (net === "httpupgrade") {
      proxy["ws-opts"] = { path: params.path || pathFallback || "/" };
      if (params.host) proxy["ws-opts"].headers = { Host: params.host };
    }
    return proxy;
  }

  function parseVmess(link) {
    var raw = link.replace(/^vmess:\/\//i, "").trim();
    var json;
    try {
      json = JSON.parse(base64Decode(raw));
    } catch (e) {
      // some providers put raw JSON after vmess://
      json = JSON.parse(raw);
    }
    var server = cleanHost(json.add || json.server || "");
    if (!server) throw new Error("vmess 缺少服务器地址");
    var name = String(json.ps || json.name || "").trim() || "vmess-" + server;
    var proxy = {
      name: name,
      type: "vmess",
      server: server,
      port: Number(json.port) || 443,
      uuid: json.id || json.uuid || "",
      alterId: Number(json.aid) || 0,
      cipher: json.scy || "auto",
      udp: true,
    };
    var tls = String(json.tls || "").toLowerCase();
    if (tls === "tls" || tls === "reality" || json.tls === true) {
      proxy.tls = true;
      proxy["skip-cert-verify"] = true;
      var sni = json.sni || json.servername || json.host;
      if (sni) proxy.servername = sni;
    }
    if (json.fp) proxy["client-fingerprint"] = json.fp;
    if (json.alpn) proxy.alpn = splitList(json.alpn);
    var params = {
      host: json.host,
      path: json.path,
      serviceName: json.path,
      ed: json.ed,
      eh: json.eh,
    };
    return parseTransport(proxy, json.net || json.network || "tcp", params, json.path);
  }

  function parseVless(link) {
    var parts = splitLink(link);
    var q = parts.query;
    var server = parts.host;
    var proxy = {
      name: decodeName(parts.fragment) || "vless-" + server,
      type: "vless",
      server: server,
      port: Number(parts.port) || 443,
      uuid: safeDecodeURIComponent(parts.userinfo || ""),
      udp: true,
    };
    var security = String(q.security || "").toLowerCase();
    if (security === "tls" || security === "reality") {
      proxy.tls = true;
      proxy["skip-cert-verify"] = true;
      var sni = q.sni || q.peer || q.servername;
      if (sni) proxy.servername = sni;
    }
    if (security === "reality") {
      var reality = {};
      if (q.pbk) reality["public-key"] = q.pbk;
      if (q.sid) reality["short-id"] = q.sid;
      if (q.spx) reality["spider-x"] = q.spx;
      if (Object.keys(reality).length) proxy["reality-opts"] = reality;
    }
    if (q.flow) proxy.flow = q.flow;
    if (q.fp) proxy["client-fingerprint"] = q.fp;
    if (q.alpn) proxy.alpn = splitList(q.alpn);
    return parseTransport(proxy, q.type || "tcp", q, parts.path);
  }

  function parseTrojan(link) {
    var parts = splitLink(link);
    var q = parts.query;
    var server = parts.host;
    var proxy = {
      name: decodeName(parts.fragment) || "trojan-" + server,
      type: "trojan",
      server: server,
      port: Number(parts.port) || 443,
      password: safeDecodeURIComponent(parts.userinfo || ""),
      udp: true,
      "skip-cert-verify": q.allowInsecure !== undefined ? truthy(q.allowInsecure) : true,
    };
    var sni = q.sni || q.peer || q.servername;
    if (sni) proxy.sni = sni;
    if (q.alpn) proxy.alpn = splitList(q.alpn);
    if (q.fp) proxy["client-fingerprint"] = q.fp;
    return parseTransport(proxy, q.type || "tcp", q, parts.path);
  }

  function parseSSPlugin(plugin, proxy) {
    if (!plugin) return;
    var bits = String(plugin).split(";");
    var name = String(bits.shift() || "").trim().toLowerCase();
    var opts = {};
    for (var i = 0; i < bits.length; i++) {
      var eq = bits[i].indexOf("=");
      if (eq === -1) opts[bits[i].trim()] = true;
      else opts[bits[i].slice(0, eq).trim()] = bits[i].slice(eq + 1).trim();
    }
    if (name === "obfs-local" || name === "simple-obfs" || name === "obfs") {
      proxy.plugin = "obfs";
      proxy["plugin-opts"] = { mode: opts.obfs || "http" };
      if (opts["obfs-host"]) proxy["plugin-opts"].host = opts["obfs-host"];
    } else if (name === "v2ray-plugin") {
      proxy.plugin = "v2ray-plugin";
      proxy["plugin-opts"] = {
        mode: opts.mode || "websocket",
        host: opts.host || "",
        path: opts.path || "/",
        tls: truthy(opts.tls),
      };
    } else if (name === "shadow-tls") {
      proxy.plugin = "shadow-tls";
      proxy["plugin-opts"] = {
        host: opts.host || "",
        password: opts.password || "",
        version: Number(opts.version) || 3,
      };
    }
  }

  function parseSS(link) {
    var body = link.replace(/^ss:\/\//i, "");
    var fragment = "";
    var hashIdx = body.indexOf("#");
    if (hashIdx >= 0) {
      fragment = body.slice(hashIdx + 1);
      body = body.slice(0, hashIdx);
    }
    var query = "";
    var qIdx = body.indexOf("?");
    if (qIdx >= 0) {
      query = body.slice(qIdx + 1);
      body = body.slice(0, qIdx);
    }
    var method;
    var password;
    var host;
    var port;
    if (body.indexOf("@") >= 0) {
      var at = body.lastIndexOf("@");
      var rawCred = safeDecodeURIComponent(body.slice(0, at));
      var cred;
      try {
        cred = base64Decode(rawCred);
      } catch (e) {
        // 兼容未做 Base64 的 SIP002 明文写法
        cred = rawCred;
      }
      var colon = cred.indexOf(":");
      method = cred.slice(0, colon);
      password = cred.slice(colon + 1);
      var hp = splitHostPort(body.slice(at + 1));
      host = cleanHost(hp[0]);
      port = hp[1];
    } else {
      var decoded = base64Decode(body);
      var at2 = decoded.lastIndexOf("@");
      if (at2 === -1) throw new Error("ss 链接格式异常");
      var cred2 = decoded.slice(0, at2);
      var hp2 = splitHostPort(decoded.slice(at2 + 1));
      var colon2 = cred2.indexOf(":");
      method = cred2.slice(0, colon2);
      password = cred2.slice(colon2 + 1);
      host = cleanHost(hp2[0]);
      port = hp2[1];
    }
    var proxy = {
      name: decodeName(fragment) || "ss-" + host,
      type: "ss",
      server: host,
      port: Number(port) || 443,
      cipher: method,
      password: password,
      udp: true,
    };
    var q = parseQuery(query);
    if (q.plugin) parseSSPlugin(safeDecodeURIComponent(q.plugin), proxy);
    return proxy;
  }

  function parseSSR(link) {
    var decoded = base64Decode(link.replace(/^ssr:\/\//i, ""));
    var qIdx = decoded.indexOf("/?");
    var main = qIdx >= 0 ? decoded.slice(0, qIdx) : decoded;
    var params = parseQuery(qIdx >= 0 ? decoded.slice(qIdx + 2) : "");
    var parts = main.split(":");
    if (parts.length < 6) throw new Error("ssr 字段不足");
    var password = base64Decode(parts.slice(5).join(":"));
    var proxy = {
      name: decodeName(params.remarks ? base64Decode(params.remarks) : "") || "ssr-" + parts[0],
      type: "ssr",
      server: cleanHost(parts[0]),
      port: Number(parts[1]) || 443,
      protocol: parts[2],
      cipher: parts[3],
      obfs: parts[4],
      password: password,
      udp: true,
    };
    if (params.protoparam) proxy["protocol-param"] = base64Decode(params.protoparam);
    if (params.obfsparam) proxy["obfs-param"] = base64Decode(params.obfsparam);
    return proxy;
  }

  function parseHysteria2(link) {
    var parts = splitLink(link);
    var q = parts.query;
    var server = parts.host;
    var password = safeDecodeURIComponent(parts.userinfo || "");
    if (!password) password = q.auth || q.password || "";
    var proxy = {
      name: decodeName(parts.fragment) || "hysteria2-" + server,
      type: "hysteria2",
      server: server,
      port: Number(parts.port) || 443,
      password: password,
      udp: true,
      "skip-cert-verify": truthy(q.insecure) || truthy(q.allowInsecure) || truthy(q["skip-cert-verify"]),
    };
    var sni = q.sni || q.peer;
    if (sni) proxy.sni = sni;
    if (q.obfs) proxy.obfs = q.obfs;
    if (q["obfs-password"]) proxy["obfs-password"] = q["obfs-password"];
    if (q.alpn) proxy.alpn = splitList(q.alpn);
    return proxy;
  }

  function parseHysteria(link) {
    var parts = splitLink(link);
    var q = parts.query;
    var server = parts.host;
    var proxy = {
      name: decodeName(parts.fragment) || "hysteria-" + server,
      type: "hysteria",
      server: server,
      port: Number(parts.port) || 443,
      protocol: q.protocol || "udp",
      udp: true,
      "skip-cert-verify": truthy(q.insecure) || truthy(q.allowInsecure),
    };
    if (q.auth) proxy.auth = q.auth;
    var sni = q.peer || q.sni;
    if (sni) proxy.sni = sni;
    if (q.alpn) proxy.alpn = splitList(q.alpn);
    if (q.upmbps) proxy.up = q.upmbps + " Mbps";
    if (q.downmbps) proxy.down = q.downmbps + " Mbps";
    return proxy;
  }

  function parseTuic(link) {
    var parts = splitLink(link);
    var q = parts.query;
    var server = parts.host;
    var userinfo = safeDecodeURIComponent(parts.userinfo || "");
    var sep = userinfo.indexOf(":");
    var uuid = sep >= 0 ? userinfo.slice(0, sep) : userinfo;
    var password = sep >= 0 ? userinfo.slice(sep + 1) : "";
    var proxy = {
      name: decodeName(parts.fragment) || "tuic-" + server,
      type: "tuic",
      server: server,
      port: Number(parts.port) || 443,
      uuid: uuid,
      password: password,
      udp: true,
      "skip-cert-verify": truthy(q.allow_insecure) || truthy(q.insecure) || truthy(q["skip-cert-verify"]),
    };
    var sni = q.sni || q.peer;
    if (sni) proxy.sni = sni;
    if (q.alpn) proxy.alpn = splitList(q.alpn);
    proxy["congestion-controller"] = q.congestion_control || q.congestion || "bbr";
    proxy["udp-relay-mode"] = q.udp_relay_mode || "native";
    if (q.reduce_rtt !== undefined) proxy["reduce-rtt"] = truthy(q.reduce_rtt);
    if (q.disable_sni !== undefined) proxy["disable-sni"] = truthy(q.disable_sni);
    return proxy;
  }

  function parseSnell(link) {
    var parts = splitLink(link);
    var proxy = {
      name: decodeName(parts.fragment) || "snell-" + parts.host,
      type: "snell",
      server: parts.host,
      port: Number(parts.port) || 443,
      psk: safeDecodeURIComponent(parts.userinfo || ""),
      udp: true,
    };
    if (parts.query.version) proxy.version = Number(parts.query.version);
    if (parts.query.obfs) proxy["obfs-opts"] = { mode: parts.query.obfs };
    return proxy;
  }

  function parseLink(link) {
    var value = String(link || "").trim();
    var scheme = (value.match(/^([a-zA-Z0-9]+):\/\//) || [])[1];
    if (!scheme) throw new Error("无法识别的节点格式");
    switch (scheme.toLowerCase()) {
      case "vmess":
        return parseVmess(value);
      case "vless":
        return parseVless(value);
      case "trojan":
        return parseTrojan(value);
      case "ss":
        return parseSS(value);
      case "ssr":
        return parseSSR(value);
      case "hysteria2":
      case "hy2":
        return parseHysteria2(value);
      case "hysteria":
        return parseHysteria(value);
      case "tuic":
        return parseTuic(value);
      case "snell":
        return parseSnell(value);
      default:
        throw new Error("暂不支持的协议：" + scheme);
    }
  }

  function isLink(line) {
    return LINK_RE.test(normalizeMarkdownLinks(String(line || "")).trim());
  }

  function extractLinks(text) {
    var out = [];
    var lines = normalizeMarkdownLinks(String(text || "")).split(/\r?\n/);
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (linkInside(line)) out.push(line);
    }
    return out;
  }

  function linkInside(line) {
    if (!line) return false;
    var m = line.toLowerCase().match(/(vmess|vless|trojan|ssr|ss|hysteria2|hy2|hysteria|tuic|snell):\/\//);
    if (!m) return false;
    // 只接受以协议开头的行，避免把普通文本混入
    return LINK_RE.test(line);
  }

  function protocolOf(link) {
    var m = String(link).match(/^([a-zA-Z0-9]+):\/\//);
    return m ? m[1].toLowerCase().replace("hy2", "hysteria2") : "unknown";
  }

  // 聊天工具常把节点里的 user@host 自动转成 Markdown 链接，
  // 例如 trojan://[user@host](mailto:user@host):443，这里还原成原始链接。
  function normalizeMarkdownLinks(text) {
    return String(text == null ? "" : text).replace(
      /\[([^\]]*)\]\(([^)\s]+)\)/g,
      function (match, label, target) {
        var cleanLabel = String(label || "").trim();
        var cleanTarget = String(target || "").replace(/^mailto:/i, "").trim();
        if (LINK_RE.test(cleanLabel)) return cleanLabel;
        if (LINK_RE.test(cleanTarget)) return cleanTarget;
        if (/^mailto:/i.test(target)) return cleanLabel || cleanTarget;
        return match;
      }
    );
  }

  /* ---------- Clash YAML（proxies:）导入 ---------- */

  function codePointText(code) {
    if (!isFinite(code) || code <= 0 || code > 0x10ffff) return "";
    try {
      return String.fromCodePoint(code);
    } catch (e) {
      return "";
    }
  }

  function decodeHtmlEntities(text) {
    return String(text == null ? "" : text)
      .replace(/&#x([0-9a-fA-F]+);/g, function (match, hex) {
        return codePointText(parseInt(hex, 16));
      })
      .replace(/&#(\d+);/g, function (match, dec) {
        return codePointText(parseInt(dec, 10));
      })
      .replace(/&quot;/g, '"')
      .replace(/&apos;/g, "'")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&");
  }

  // 归一化从网页/聊天工具复制出来的畸形 YAML：
  // 行尾反斜杠（每行都带 \ 时视为换行符而非续行）、行首 "\-"、HTML 实体空格。
  function normalizeYamlText(text) {
    var source = String(text == null ? "" : text).replace(/\r\n?/g, "\n");
    var lines = source.split("\n");
    var trailing = 0;
    for (var i = 0; i < lines.length; i += 1) {
      if (/\\\s*$/.test(lines[i])) trailing += 1;
    }
    var structural = trailing >= 3;
    var out = [];
    for (var j = 0; j < lines.length; j += 1) {
      var line = lines[j];
      if (!structural) {
        out.push(line);
        continue;
      }
      out.push(
        line
          .replace(/\\\s*$/, "")
          .replace(/^([ \t]*)\\-/, function (match, lead) {
            return lead + "-";
          })
      );
    }
    return out.join("\n");
  }

  function foldYamlScalar(prev, next) {
    if (prev === null || prev === undefined) return next;
    return String(prev) + " " + next;
  }

  function looksLikeClashYaml(text) {
    var source = normalizeYamlText(decodeHtmlEntities(String(text == null ? "" : text)));
    if (!source.trim()) return false;
    if (/^[ \t]*proxies\s*:/m.test(source)) return true;
    var first = null;
    var lines = source.split(/\r?\n/);
    for (var i = 0; i < lines.length; i += 1) {
      if (lines[i].trim() && !/^[ \t]*#/.test(lines[i])) {
        first = lines[i];
        break;
      }
    }
    return !!first && /^[ \t]*-\s+(\{\s*)?name\s*:/.test(first);
  }

  function stripYamlComment(line) {
    var inSingle = false;
    var inDouble = false;
    for (var i = 0; i < line.length; i += 1) {
      var ch = line.charAt(i);
      if (inSingle) {
        if (ch === "'") {
          if (line.charAt(i + 1) === "'") i += 1;
          else inSingle = false;
        }
        continue;
      }
      if (inDouble) {
        if (ch === "\\") i += 1;
        else if (ch === '"') inDouble = false;
        continue;
      }
      if (ch === "'") inSingle = true;
      else if (ch === '"') inDouble = true;
      else if (ch === "#" && (i === 0 || /\s/.test(line.charAt(i - 1)))) {
        return line.slice(0, i);
      }
    }
    return line;
  }

  function splitYamlPair(text) {
    var inSingle = false;
    var inDouble = false;
    for (var i = 0; i < text.length; i += 1) {
      var ch = text.charAt(i);
      if (inSingle) {
        if (ch === "'") {
          if (text.charAt(i + 1) === "'") i += 1;
          else inSingle = false;
        }
        continue;
      }
      if (inDouble) {
        if (ch === "\\") i += 1;
        else if (ch === '"') inDouble = false;
        continue;
      }
      if (ch === "'") inSingle = true;
      else if (ch === '"') inDouble = true;
      else if (ch === ":" && (i + 1 === text.length || /\s/.test(text.charAt(i + 1)))) {
        return [text.slice(0, i).trim(), text.slice(i + 1).trim()];
      }
    }
    return null;
  }

  function splitYamlInline(text) {
    var parts = [];
    var buffer = "";
    var depth = 0;
    var inSingle = false;
    var inDouble = false;
    for (var i = 0; i < text.length; i += 1) {
      var ch = text.charAt(i);
      if (inSingle) {
        buffer += ch;
        if (ch === "'") {
          if (text.charAt(i + 1) === "'") {
            buffer += text.charAt(i + 1);
            i += 1;
          } else {
            inSingle = false;
          }
        }
        continue;
      }
      if (inDouble) {
        buffer += ch;
        if (ch === "\\") {
          buffer += text.charAt(i + 1);
          i += 1;
        } else if (ch === '"') {
          inDouble = false;
        }
        continue;
      }
      if (ch === "'") {
        inSingle = true;
        buffer += ch;
        continue;
      }
      if (ch === '"') {
        inDouble = true;
        buffer += ch;
        continue;
      }
      if (ch === "[" || ch === "{") depth += 1;
      else if (ch === "]" || ch === "}") depth -= 1;
      if (ch === "," && depth === 0) {
        parts.push(buffer.trim());
        buffer = "";
        continue;
      }
      buffer += ch;
    }
    if (buffer.trim()) parts.push(buffer.trim());
    return parts;
  }

  function flowBalance(text) {
    var balance = 0;
    var inSingle = false;
    var inDouble = false;
    for (var i = 0; i < text.length; i += 1) {
      var ch = text.charAt(i);
      if (inSingle) {
        if (ch === "'") {
          if (text.charAt(i + 1) === "'") i += 1;
          else inSingle = false;
        }
        continue;
      }
      if (inDouble) {
        if (ch === "\\") i += 1;
        else if (ch === '"') inDouble = false;
        continue;
      }
      if (ch === "'") inSingle = true;
      else if (ch === '"') inDouble = true;
      else if (ch === "{" || ch === "[") balance += 1;
      else if (ch === "}" || ch === "]") balance -= 1;
    }
    return balance;
  }

  function unescapeDoubleQuoted(body) {
    var out = "";
    for (var i = 0; i < body.length; i += 1) {
      var ch = body.charAt(i);
      if (ch !== "\\") {
        out += ch;
        continue;
      }
      var next = body.charAt(i + 1);
      i += 1;
      if (next === "n") out += "\n";
      else if (next === "t") out += "\t";
      else if (next === "r") out += "\r";
      else if (next === "0") out += "\0";
      else if (next === "u") {
        out += codePointText(parseInt(body.substr(i + 1, 4), 16));
        i += 4;
      } else if (next === "x") {
        out += codePointText(parseInt(body.substr(i + 1, 2), 16));
        i += 2;
      } else {
        out += next;
      }
    }
    return out;
  }

  function unquoteYamlKey(text) {
    var value = String(text == null ? "" : text).trim();
    if (
      value.length >= 2 &&
      ((value.charAt(0) === "'" && value.charAt(value.length - 1) === "'") ||
        (value.charAt(0) === '"' && value.charAt(value.length - 1) === '"'))
    ) {
      return String(parseYamlScalar(value));
    }
    return value;
  }

  function parseYamlScalar(text) {
    var value = String(text == null ? "" : text).trim();
    if (!value) return "";
    if (value.length >= 2 && value.charAt(0) === "'" && value.charAt(value.length - 1) === "'") {
      return value.slice(1, -1).replace(/''/g, "'");
    }
    if (value.length >= 2 && value.charAt(0) === '"' && value.charAt(value.length - 1) === '"') {
      return unescapeDoubleQuoted(value.slice(1, -1));
    }
    if (/^\[[\s\S]*\]$/.test(value)) {
      var listBody = value.slice(1, -1).trim();
      if (!listBody) return [];
      return splitYamlInline(listBody).map(parseYamlScalar);
    }
    if (/^\{[\s\S]*\}$/.test(value)) {
      var mapBody = value.slice(1, -1).trim();
      var map = {};
      if (mapBody) {
        splitYamlInline(mapBody).forEach(function (part) {
          var pair = splitYamlPair(part);
          if (pair) map[unquoteYamlKey(pair[0])] = parseYamlScalar(pair[1]);
        });
      }
      return map;
    }
    if (/^(true|false)$/i.test(value)) return value.toLowerCase() === "true";
    if (/^(null|~)$/i.test(value)) return null;
    if (/^[-+]?(\d+(\.\d+)?|\.\d+)([eE][-+]?\d+)?$/.test(value)) return Number(value);
    return value;
  }

  function tokenizeYaml(text) {
    var source = String(text == null ? "" : text).replace(/\r\n?/g, "\n");
    var rawLines = source.split("\n");
    var merged = [];
    for (var i = 0; i < rawLines.length; i += 1) {
      var line = rawLines[i];
      while (/\\\s*$/.test(line) && i + 1 < rawLines.length) {
        line = line.replace(/\\\s*$/, "") + rawLines[i + 1].trim();
        i += 1;
      }
      merged.push(line);
    }
    var tokens = [];
    for (var j = 0; j < merged.length; j += 1) {
      var stripped = stripYamlComment(merged[j]);
      if (!stripped.trim()) continue;
      var lead = (stripped.match(/^[ \t]*/) || [""])[0];
      var text = stripped.trim();
      var balance = flowBalance(text);
      while (balance > 0 && j + 1 < merged.length) {
        j += 1;
        var nextText = stripYamlComment(merged[j]).trim();
        if (!nextText) continue;
        text += " " + nextText;
        balance = flowBalance(text);
      }
      tokens.push({
        indent: lead.replace(/\t/g, "  ").length,
        text: text,
      });
    }
    return tokens;
  }

  function parseYamlBlock(tokens, index, indent) {
    if (index >= tokens.length) return [null, index];
    if (tokens[index].indent === indent && /^-\s?/.test(tokens[index].text)) {
      return parseYamlSequence(tokens, index, indent);
    }
    return parseYamlMapping(tokens, index, indent);
  }

  function parseYamlMapping(tokens, index, indent) {
    var result = {};
    var i = index;
    while (i < tokens.length && tokens[i].indent === indent && !/^-\s?/.test(tokens[i].text)) {
      var pair = splitYamlPair(tokens[i].text);
      if (!pair) {
        i += 1;
        continue;
      }
      var key = unquoteYamlKey(pair[0]);
      i += 1;
      if (pair[1] === "") {
        if (i < tokens.length && tokens[i].indent > indent) {
          var child = parseYamlBlock(tokens, i, tokens[i].indent);
          result[key] = child[0];
          i = child[1];
        } else {
          result[key] = null;
        }
      } else {
        result[key] = parseYamlScalar(pair[1]);
        while (
          i < tokens.length &&
          tokens[i].indent > indent &&
          !splitYamlPair(tokens[i].text)
        ) {
          result[key] = foldYamlScalar(result[key], tokens[i].text);
          i += 1;
        }
      }
    }
    return [result, i];
  }

  function parseYamlSequence(tokens, index, indent) {
    var result = [];
    var i = index;
    while (i < tokens.length && tokens[i].indent === indent && /^-\s?/.test(tokens[i].text)) {
      var text = tokens[i].text;
      var dash = (text.match(/^-\s*/) || ["-"])[0];
      var rest = text.slice(dash.length);
      var keyIndent = indent + dash.length;

      if (!rest) {
        i += 1;
        if (i < tokens.length && tokens[i].indent > indent) {
          var nested = parseYamlBlock(tokens, i, tokens[i].indent);
          result.push(nested[0]);
          i = nested[1];
        } else {
          result.push(null);
        }
        continue;
      }

      if (rest.charAt(0) === "{") {
        result.push(parseYamlScalar(rest));
        i += 1;
        continue;
      }

      var pair = splitYamlPair(rest);
      if (!pair) {
        var scalarItem = parseYamlScalar(rest);
        i += 1;
        while (
          i < tokens.length &&
          tokens[i].indent > indent &&
          !splitYamlPair(tokens[i].text)
        ) {
          scalarItem = foldYamlScalar(scalarItem, tokens[i].text);
          i += 1;
        }
        result.push(scalarItem);
        continue;
      }

      var item = {};
      var key = unquoteYamlKey(pair[0]);
      i += 1;
      if (pair[1] === "") {
        if (i < tokens.length && tokens[i].indent > keyIndent) {
          var valueBlock = parseYamlBlock(tokens, i, tokens[i].indent);
          item[key] = valueBlock[0];
          i = valueBlock[1];
        } else {
          item[key] = null;
        }
      } else {
        item[key] = parseYamlScalar(pair[1]);
        while (
          i < tokens.length &&
          tokens[i].indent > keyIndent &&
          !splitYamlPair(tokens[i].text)
        ) {
          item[key] = foldYamlScalar(item[key], tokens[i].text);
          i += 1;
        }
      }
      if (i < tokens.length && tokens[i].indent > indent && !/^-\s?/.test(tokens[i].text)) {
        var siblings = parseYamlMapping(tokens, i, tokens[i].indent);
        Object.keys(siblings[0]).forEach(function (name) {
          item[name] = siblings[0][name];
        });
        i = siblings[1];
      }
      result.push(item);
    }
    return [result, i];
  }

  function extractProxiesBlocks(text) {
    var source = String(text == null ? "" : text).replace(/\r\n?/g, "\n");
    var lines = source.split("\n");
    var blocks = [];
    var minKeyIndent = Infinity;
    for (var k = 0; k < lines.length; k += 1) {
      if (!lines[k].trim() || /^[ \t]*#/.test(lines[k])) continue;
      if (/^[ \t]*-\s/.test(lines[k])) continue;
      var keyMatch = lines[k].match(/^([ \t]*)[A-Za-z0-9_.-]+\s*:/);
      if (!keyMatch) continue;
      minKeyIndent = Math.min(minKeyIndent, keyMatch[1].replace(/\t/g, "  ").length);
    }
    for (var i = 0; i < lines.length; i += 1) {
      var match = lines[i].match(/^([ \t]*)proxies\s*:\s*(?:#.*)?$/);
      if (!match) continue;
      var baseIndent = match[1].replace(/\t/g, "  ").length;
      if (baseIndent !== minKeyIndent) continue;
      var end = lines.length;
      for (var j = i + 1; j < lines.length; j += 1) {
        if (!lines[j].trim() || /^[ \t]*#/.test(lines[j])) continue;
        var lead = (lines[j].match(/^[ \t]*/) || [""])[0];
        var leadLen = lead.replace(/\t/g, "  ").length;
        var isItem = /^[ \t]*-\s/.test(lines[j]);
        var isTopKey = !isItem && /^[ \t]*[A-Za-z0-9_.-]+:(\s|$)/.test(lines[j]);
        if (leadLen <= baseIndent && isTopKey) {
          end = j;
          break;
        }
      }
      var block = lines.slice(i + 1, end).join("\n");
      if (block.trim()) blocks.push(block);
      i = end - 1;
    }
    if (blocks.length) return blocks;

    var firstContent = null;
    for (var n = 0; n < lines.length; n += 1) {
      if (lines[n].trim() && !/^[ \t]*#/.test(lines[n])) {
        firstContent = lines[n];
        break;
      }
    }
    if (firstContent && /^[ \t]*-\s+/.test(firstContent)) return [source];
    return [];
  }

  function normalizeImportedProxy(item) {
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    if (!item.type || !item.server || item.port === undefined || item.port === null || item.port === "") {
      return null;
    }
    var proxy = {
      name: String(item.name || item.type + "-" + item.server),
      type: String(item.type).toLowerCase(),
      server: String(item.server),
      port: Number(item.port),
    };
    if (!isFinite(proxy.port)) proxy.port = item.port;
    Object.keys(item).forEach(function (key) {
      if (key === "name" || key === "type" || key === "server" || key === "port") return;
      if (key.charAt(0) === "_") return;
      proxy[key] = item[key];
    });
    return proxy;
  }

  function parseClashYaml(text) {
    var result = { detected: false, proxies: [], errors: [], text: "" };
    var raw = String(text == null ? "" : text);
    if (!looksLikeClashYaml(raw)) return result;
    var normalized = normalizeYamlText(decodeHtmlEntities(raw));
    var blocks = extractProxiesBlocks(normalized);
    if (!blocks.length) return result;
    result.detected = true;
    result.text = blocks.join("\n");

    var seen = {};
    blocks.forEach(function (block, blockIndex) {
      var tokens;
      try {
        tokens = tokenizeYaml(block);
      } catch (e) {
        result.errors.push({
          index: blockIndex + 1,
          link: "",
          message: "第 " + (blockIndex + 1) + " 段 YAML 解析失败：" +
            (e && e.message ? e.message : String(e)),
        });
        return;
      }
      if (!tokens.length) return;

      var parsed;
      try {
        parsed = parseYamlBlock(tokens, 0, tokens[0].indent)[0];
      } catch (e2) {
        result.errors.push({
          index: blockIndex + 1,
          link: "",
          message: "第 " + (blockIndex + 1) + " 段 YAML 解析失败：" +
            (e2 && e2.message ? e2.message : String(e2)),
        });
        return;
      }

      var items = Array.isArray(parsed) ? parsed : parsed && typeof parsed === "object" ? [parsed] : [];
      items.forEach(function (item, index) {
        var proxy = normalizeImportedProxy(item);
        if (!proxy) {
          result.errors.push({
            index: (blockIndex + 1) + "-" + (index + 1),
            link: JSON.stringify(item || {}).slice(0, 160),
            message: "代理缺少 type / server / port",
          });
          return;
        }
        var signature = proxySignature(proxy);
        if (seen[signature]) return;
        seen[signature] = true;
        result.proxies.push(proxy);
      });
    });
    return result;
  }

  function proxySignature(proxy) {
    function stable(value) {
      if (Array.isArray(value)) return value.map(stable);
      if (value && typeof value === "object") {
        var out = {};
        Object.keys(value)
          .sort()
          .forEach(function (key) {
            out[key] = stable(value[key]);
          });
        return out;
      }
      return value;
    }
    return JSON.stringify(stable(proxy));
  }

  function decodeInput(input) {
    var info = {
      mode: "raw",
      base64: false,
      encoding: "",
      inputLength: String(input || "").length,
      decodedLength: 0,
      decodedText: "",
      nodes: [],
      errors: [],
    };
    var trimmed = String(input || "").trim();
    if (!trimmed) return info;
    var directLinks = extractLinks(trimmed);

    if (looksLikeClashYaml(trimmed)) {
      var clash = parseClashYaml(trimmed);
      if (clash.detected) {
        info.mode = directLinks.length ? "yaml+links" : "yaml";
        info.yaml = true;
        info.proxies = clash.proxies;
        info.errors = clash.errors;
        info.nodes = directLinks;
        var blockText = clash.text || trimmed;
        info.decodedText = directLinks.length
          ? directLinks.join("\n") + "\n" + blockText
          : blockText;
        info.decodedLength = info.decodedText.length;
        return info;
      }
    }

    var compact = trimmed.replace(/[\r\n\t ]+/g, "");
    var decodedWhole = null;
    if (BASE64_RE.test(compact) && compact.length >= 8 && /[A-Za-z]/.test(compact)) {
      try {
        var candidate = base64Decode(compact);
        if (candidate.indexOf("://") >= 0) decodedWhole = candidate;
      } catch (e) {
        decodedWhole = null;
      }
    }

    if (decodedWhole != null) {
      info.mode = "base64";
      info.base64 = true;
      info.encoding = /[-_]/.test(compact) ? "URL-safe Base64" : "标准 Base64";
      info.decodedText = decodedWhole;
      info.nodes = extractLinks(decodedWhole);
    } else {
      if (directLinks.length) {
        info.mode = "raw";
        info.decodedText = trimmed;
        info.nodes = directLinks;
      } else {
        // 逐行尝试 Base64（多段订阅常见）
        var collected = [];
        var lines = trimmed.split(/\r?\n/);
        var usedBase64 = false;
        for (var i = 0; i < lines.length; i++) {
          var line = lines[i].trim();
          if (!line) continue;
          if (isLink(line)) {
            collected.push(line);
            continue;
          }
          try {
            var seg = base64Decode(line);
            var segLinks = extractLinks(seg);
            if (segLinks.length) {
              collected = collected.concat(segLinks);
              usedBase64 = true;
            }
          } catch (e2) {
            // 忽略无法识别的行
          }
        }
        if (collected.length) {
          info.mode = usedBase64 ? "base64" : "raw";
          info.base64 = usedBase64;
          info.encoding = usedBase64 ? "标准 Base64（逐行）" : "";
          info.decodedText = collected.join("\n");
          info.nodes = collected;
        }
      }
    }

    info.decodedLength = info.decodedText.length;
    info.stats = {};
    for (var n = 0; n < info.nodes.length; n++) {
      var proto = protocolOf(info.nodes[n]);
      info.stats[proto] = (info.stats[proto] || 0) + 1;
    }
    return info;
  }

  function parseNodes(links) {
    var proxies = [];
    var errors = [];
    for (var i = 0; i < links.length; i++) {
      try {
        var proxy = parseLink(links[i]);
        proxy.__raw = links[i];
        proxies.push(proxy);
      } catch (e) {
        errors.push({ index: i + 1, link: links[i], message: e && e.message ? e.message : String(e) });
      }
    }
    return { proxies: proxies, errors: errors };
  }

  return {
    base64Decode: base64Decode,
    decodeInput: decodeInput,
    extractLinks: extractLinks,
    isLink: isLink,
    looksLikeClashYaml: looksLikeClashYaml,
    parseClashYaml: parseClashYaml,
    parseLink: parseLink,
    parseNodes: parseNodes,
    protocolOf: protocolOf,
  };
});
