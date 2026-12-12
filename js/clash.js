/* Node2Clash - clash.yaml 生成器
 * 依赖 js/template.js 暴露的 ClashTemplateData
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("./template.js"), require("./template_moban.js"));
  } else {
    root.ClashGenerator = factory(root.ClashTemplateData, root.ClashMobanTemplateData);
  }
})(typeof self !== "undefined" ? self : this, function (Template, MobanTemplate) {
  "use strict";

  var MAIN_GROUP = "源殇";
  var LEGACY_MAIN_GROUP = "宝可梦";
  var DEFAULT_TEMPLATE = "lizi";

  var GROUP_NAMES = {
    "源殇": "select",
    "自动选择": "url-test",
    "故障转移": "fallback",
    "🤖 AI 服务": "select",
    "📺 流媒体": "select",
    "📲 Telegram": "select",
    "📱 社交媒体": "select",
    "🌐 Google 服务": "select",
    "🎮 游戏平台": "select",
    "🍎 Apple 服务": "select",
    "🪟 Microsoft 服务": "select",
    "🛑 广告拦截": "select",
  };

  var RESERVED = {
    DIRECT: true,
    REJECT: true,
    "REJECT-DROP": true,
    PASS: true,
    COMPATIBLE: true,
    GLOBAL: true,
    __ALL_PROXIES__: true,
  };
  Object.keys(GROUP_NAMES).forEach(function (name) {
    RESERVED[name] = true;
  });

  function isPlainObject(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
  }

  function isComposite(value) {
    return !!value && typeof value === "object";
  }

  function sanitizeName(name) {
    return String(name === undefined || name === null ? "" : name)
      .replace(/[\r\n\t]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function uniqueName(base, used) {
    var name = base || "节点";
    if (RESERVED[name]) name = name + " 节点";
    if (!used[name]) {
      used[name] = true;
      return name;
    }
    var i = 2;
    while (used[name + " " + i]) i += 1;
    used[name + " " + i] = true;
    return name + " " + i;
  }

  function retargetRule(rule) {
    var text = String(rule);
    if (text.indexOf(LEGACY_MAIN_GROUP) === -1) return text;
    return text
      .split(",")
      .map(function (part) {
        return part === LEGACY_MAIN_GROUP ? MAIN_GROUP : part;
      })
      .join(",");
  }

  function buildGroups(nodeNames) {
    var all = nodeNames.slice();
    var main = ["自动选择", "故障转移"].concat(all);
    return [
      { name: MAIN_GROUP, type: "select", proxies: main },
      {
        name: "自动选择",
        type: "url-test",
        proxies: all.slice(),
        url: "http://www.gstatic.com/generate_204",
        interval: 86400,
      },
      {
        name: "故障转移",
        type: "fallback",
        proxies: all.slice(),
        url: "http://www.gstatic.com/generate_204",
        interval: 7200,
      },
      { name: "🤖 AI 服务", type: "select", proxies: [MAIN_GROUP].concat(all) },
      { name: "📺 流媒体", type: "select", proxies: [MAIN_GROUP, "DIRECT"].concat(all) },
      { name: "📲 Telegram", type: "select", proxies: [MAIN_GROUP].concat(all) },
      { name: "📱 社交媒体", type: "select", proxies: [MAIN_GROUP, "DIRECT"].concat(all) },
      { name: "🌐 Google 服务", type: "select", proxies: [MAIN_GROUP].concat(all) },
      { name: "🎮 游戏平台", type: "select", proxies: [MAIN_GROUP, "DIRECT"].concat(all) },
      { name: "🍎 Apple 服务", type: "select", proxies: [MAIN_GROUP, "DIRECT"].concat(all) },
      { name: "🪟 Microsoft 服务", type: "select", proxies: [MAIN_GROUP, "DIRECT"].concat(all) },
      { name: "🛑 广告拦截", type: "select", proxies: ["REJECT", "DIRECT"].concat(all) },
    ];
  }

  function plainSafe(text) {
    if (!text) return false;
    if (/^[\s#&*!|>'"%@`\[\]{},?:-]/.test(text)) return false;
    if (/\s$/.test(text)) return false;
    if (/:\s/.test(text) || /\s#/.test(text)) return false;
    if (/[\r\n\t]/.test(text)) return false;
    if (/^(true|false|null|yes|no|on|off|~)$/i.test(text)) return false;
    if (/^[-+]?(\d+(\.\d+)?|\.\d+)([eE][-+]?\d+)?$/.test(text)) return false;
    if (/^0x[0-9a-fA-F]+$/.test(text)) return false;
    return true;
  }

  function yamlScalar(value) {
    if (value === null) return "null";
    if (typeof value === "boolean") return value ? "true" : "false";
    if (typeof value === "number") return isFinite(value) ? String(value) : "0";
    var text = String(value).replace(/[\r\n]+/g, " ");
    if (plainSafe(text)) return text;
    return "'" + text.replace(/'/g, "''") + "'";
  }

  function yamlKey(key) {
    if (/^[A-Za-z_][A-Za-z0-9_.-]*$/.test(key)) return key;
    return yamlScalar(key);
  }

  function emitObject(obj, indent, lines) {
    Object.keys(obj).forEach(function (key) {
      var value = obj[key];
      if (key.charAt(0) === "_" || value === undefined || value === null) return;
      if (isComposite(value)) {
        if (Array.isArray(value) && !value.length) {
          lines.push(indent + yamlKey(key) + ": []");
          return;
        }
        if (!Array.isArray(value) && !Object.keys(value).length) {
          lines.push(indent + yamlKey(key) + ": {}");
          return;
        }
        lines.push(indent + yamlKey(key) + ":");
        emitComposite(value, indent + "  ", lines);
        return;
      }
      lines.push(indent + yamlKey(key) + ": " + yamlScalar(value));
    });
  }

  function emitArray(arr, indent, lines) {
    arr.forEach(function (item) {
      if (isPlainObject(item)) {
        var sub = [];
        emitObject(item, indent + "  ", sub);
        if (!sub.length) {
          lines.push(indent + "- {}");
          return;
        }
        sub[0] = indent + "- " + sub[0].slice((indent + "  ").length);
        Array.prototype.push.apply(lines, sub);
        return;
      }
      if (Array.isArray(item)) {
        lines.push(indent + "-");
        emitArray(item, indent + "  ", lines);
        return;
      }
      lines.push(indent + "- " + yamlScalar(item));
    });
  }

  function emitComposite(value, indent, lines) {
    if (Array.isArray(value)) emitArray(value, indent, lines);
    else emitObject(value, indent, lines);
  }

  function cleanProxy(node) {
    var copy = {};
    Object.keys(node).forEach(function (key) {
      var value = node[key];
      if (key.charAt(0) === "_") return;
      if (value === undefined || value === null) return;
      copy[key] = value;
    });
    return copy;
  }

  function prepareProxies(nodes, extraReserved) {
    if (!Array.isArray(nodes) || !nodes.length) {
      throw new Error("没有可用的节点，请先输入节点或 Base64 订阅内容");
    }

    var used = {};
    (extraReserved || []).forEach(function (name) {
      if (name) used[name] = true;
    });
    Object.keys(RESERVED).forEach(function (name) {
      used[name] = true;
    });

    var proxies = [];
    nodes.forEach(function (node) {
      if (!node || !node.type || !node.server || !node.port) return;
      var copy = cleanProxy(node);
      copy.name = uniqueName(sanitizeName(node.name || node.type + "-" + node.server), used);
      proxies.push(copy);
    });

    if (!proxies.length) {
      throw new Error("没有解析到有效节点（缺少类型 / 服务器 / 端口）");
    }
    return proxies;
  }

  function cloneGroup(group) {
    var copy = {};
    Object.keys(group).forEach(function (key) {
      if (key === "proxies") {
        copy.proxies = Array.isArray(group.proxies) ? group.proxies.slice() : [];
      } else {
        copy[key] = group[key];
      }
    });
    return copy;
  }

  function appendUnique(target, values) {
    values.forEach(function (value) {
      if (target.indexOf(value) === -1) target.push(value);
    });
  }

  function buildMobanGroups(nodeNames) {
    if (!MobanTemplate || !Array.isArray(MobanTemplate.groups)) {
      throw new Error("ACL4SSR 模板缺失，请确认 js/template_moban.js 已加载");
    }
    return MobanTemplate.groups.map(function (group) {
      var copy = cloneGroup(group);
      var expanded = [];
      (copy.proxies || []).forEach(function (item) {
        if (item === "__ALL_PROXIES__") {
          appendUnique(expanded, nodeNames);
        } else if (expanded.indexOf(item) === -1) {
          expanded.push(item);
        }
      });
      copy.proxies = expanded;
      return copy;
    });
  }

  function generateLizi(nodes) {
    if (!Template || !Template.header || !Array.isArray(Template.rules)) {
      throw new Error("规则模板缺失，请确认 js/template.js 已加载");
    }

    var proxies = prepareProxies(nodes, Object.keys(GROUP_NAMES));

    var groups = buildGroups(
      proxies.map(function (proxy) {
        return proxy.name;
      })
    );

    var lines = [];
    lines.push(Template.header.replace(/\s+$/, ""));
    lines.push("");
    lines.push("proxies:");
    emitArray(proxies, "  ", lines);
    lines.push("");
    lines.push("proxy-groups:");
    emitArray(groups, "  ", lines);
    lines.push("");
    lines.push("rules:");
    Template.rules.forEach(function (rule) {
      lines.push("  - " + yamlScalar(retargetRule(rule)));
    });
    lines.push("");
    return lines.join("\n");
  }

  function generateMoban(nodes) {
    if (
      !MobanTemplate ||
      !MobanTemplate.header ||
      !Array.isArray(MobanTemplate.groups) ||
      !Array.isArray(MobanTemplate.rules)
    ) {
      throw new Error("ACL4SSR 模板缺失，请确认 js/template_moban.js 已加载");
    }

    var groupNames = MobanTemplate.groups.map(function (group) {
      return group.name;
    });
    var proxies = prepareProxies(nodes, groupNames);
    var groups = buildMobanGroups(
      proxies.map(function (proxy) {
        return proxy.name;
      })
    );

    var lines = [];
    lines.push(MobanTemplate.header.replace(/\s+$/, ""));
    lines.push("");
    lines.push("proxies:");
    emitArray(proxies, "  ", lines);
    lines.push("");
    lines.push("proxy-groups:");
    emitArray(groups, "  ", lines);
    lines.push("");
    lines.push("rules:");
    MobanTemplate.rules.forEach(function (rule) {
      lines.push("  - " + yamlScalar(rule));
    });

    var providers = MobanTemplate.ruleProviders || {};
    if (Object.keys(providers).length) {
      lines.push("");
      lines.push("rule-providers:");
      emitObject(providers, "  ", lines);
    }
    lines.push("");
    return lines.join("\n");
  }

  function templateInfo(id) {
    var templateId = id === "moban" ? "moban" : DEFAULT_TEMPLATE;
    if (templateId === "moban") {
      var groups = MobanTemplate && Array.isArray(MobanTemplate.groups) ? MobanTemplate.groups.length : 0;
      var rules = MobanTemplate && Array.isArray(MobanTemplate.rules) ? MobanTemplate.rules.length : 0;
      var providers =
        MobanTemplate && MobanTemplate.ruleProviders ? Object.keys(MobanTemplate.ruleProviders).length : 0;
      return {
        id: "moban",
        label: MobanTemplate && MobanTemplate.label ? MobanTemplate.label : "ACL4SSR（clash_moban）",
        source: MobanTemplate && MobanTemplate.source ? MobanTemplate.source : "clash_moban.yaml",
        groups: groups,
        rules: rules,
        providers: providers,
      };
    }
    return {
      id: "lizi",
      label: "源殇 · 内置规则",
      source: "clash_lizi.yaml",
      groups: Object.keys(GROUP_NAMES).length,
      rules: Template && Array.isArray(Template.rules) ? Template.rules.length : 0,
      providers: 0,
    };
  }

  function generate(nodes, options) {
    var templateId = typeof options === "string" ? options : options && options.template;
    return templateId === "moban" ? generateMoban(nodes) : generateLizi(nodes);
  }

  function generateTemplate() {
    if (!Template || !Template.header || !Array.isArray(Template.rules)) {
      throw new Error("规则模板缺失，请确认 js/template.js 已加载");
    }
    var lines = [];
    lines.push(Template.header.replace(/\s+$/, ""));
    lines.push("");
    lines.push("proxies: ~");
    lines.push("");
    lines.push("proxy-groups:");
    emitArray(buildGroups(["__ALL_PROXIES__"]), "  ", lines);
    lines.push("");
    lines.push("rules:");
    Template.rules.forEach(function (rule) {
      lines.push("  - " + yamlScalar(retargetRule(rule)));
    });
    lines.push("");
    return lines.join("\n");
  }

  return {
    generate: generate,
    generateTemplate: generateTemplate,
    buildGroups: buildGroups,
    buildMobanGroups: buildMobanGroups,
    templateInfo: templateInfo,
    yamlScalar: yamlScalar,
    MAIN_GROUP: MAIN_GROUP,
    GROUP_NAMES: GROUP_NAMES,
  };
});
