(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) {
    module.exports = factory();
  } else {
    root.ClashMobanTemplateData = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  return {
    "id": "moban",
    "label": "ACL4SSR（clash_moban）",
    "source": "clash_moban.yaml",
    "header": "port: 7890\nsocks-port: 7891\nallow-lan: true\nmode: Rule\nlog-level: info\nexternal-controller: :9090\ndns:\n  enabled: true\n  nameserver:\n    - 119.29.29.29\n    - 223.5.5.5\n  fallback:\n    - 8.8.8.8\n    - 8.8.4.4\n    - tls://1.0.0.1:853\n    - tls://dns.google:853",
    "groups": [
      {
        "name": "🚀 节点选择",
        "type": "select",
        "proxies": [
          "♻️ 自动选择",
          "🇭🇰 香港节点",
          "🇺🇲 美国节点",
          "🇯🇵 日本节点",
          "🇸🇬 狮城节点",
          "🚀 手动切换",
          "DIRECT"
        ]
      },
      {
        "name": "🚀 手动切换",
        "type": "select",
        "proxies": [
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "♻️ 自动选择",
        "type": "url-test",
        "url": "http://www.gstatic.com/generate_204",
        "interval": 300,
        "tolerance": 50,
        "proxies": [
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "🌍 国外媒体",
        "type": "select",
        "proxies": [
          "🚀 节点选择",
          "♻️ 自动选择",
          "🎯 全球直连",
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "📲 电报信息",
        "type": "select",
        "proxies": [
          "🚀 节点选择",
          "🎯 全球直连",
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "💬 Ai平台",
        "type": "select",
        "proxies": [
          "🚀 节点选择",
          "🎯 全球直连",
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "Ⓜ️ 微软服务",
        "type": "select",
        "proxies": [
          "🎯 全球直连",
          "🚀 节点选择",
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "🍎 苹果服务",
        "type": "select",
        "proxies": [
          "🚀 节点选择",
          "🎯 全球直连",
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "📢 谷歌FCM",
        "type": "select",
        "proxies": [
          "🚀 节点选择",
          "🎯 全球直连",
          "♻️ 自动选择",
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "🎯 全球直连",
        "type": "select",
        "proxies": [
          "DIRECT",
          "🚀 节点选择",
          "♻️ 自动选择"
        ]
      },
      {
        "name": "🛑 全球拦截",
        "type": "select",
        "proxies": [
          "REJECT",
          "DIRECT"
        ]
      },
      {
        "name": "🍃 应用净化",
        "type": "select",
        "proxies": [
          "REJECT",
          "DIRECT"
        ]
      },
      {
        "name": "🐟 漏网之鱼",
        "type": "select",
        "proxies": [
          "🚀 节点选择",
          "🎯 全球直连",
          "♻️ 自动选择",
          "__ALL_PROXIES__"
        ]
      },
      {
        "name": "🇭🇰 香港节点",
        "type": "url-test",
        "url": "http://www.gstatic.com/generate_204",
        "interval": 600,
        "tolerance": 50,
        "include-all": true,
        "filter": "(港|HK|hk|Hong Kong|HongKong|hongkong)",
        "proxies": []
      },
      {
        "name": "🇯🇵 日本节点",
        "type": "url-test",
        "url": "http://www.gstatic.com/generate_204",
        "interval": 300,
        "tolerance": 50,
        "include-all": true,
        "filter": "(日本|川日|东京|大阪|泉日|埼玉|沪日|深日|JP|Japan)",
        "proxies": []
      },
      {
        "name": "🇸🇬 狮城节点",
        "type": "url-test",
        "url": "http://www.gstatic.com/generate_204",
        "interval": 300,
        "tolerance": 50,
        "include-all": true,
        "filter": "(新加坡|坡|狮城|SG|Singapore)",
        "proxies": []
      },
      {
        "name": "🇺🇲 美国节点",
        "type": "url-test",
        "url": "http://www.gstatic.com/generate_204",
        "interval": 300,
        "tolerance": 150,
        "include-all": true,
        "filter": "(美|波特兰|达拉斯|俄勒冈|凤凰城|费利蒙|硅谷|拉斯维加斯|洛杉矶|圣何塞|圣克拉拉|西雅图|芝加哥|US|United States)",
        "proxies": []
      }
    ],
    "rules": [
      "RULE-SET,LocalAreaNetwork,🎯 全球直连",
      "RULE-SET,UnBan,🎯 全球直连",
      "RULE-SET,BanAD,🛑 全球拦截",
      "RULE-SET,BanProgramAD,🍃 应用净化",
      "RULE-SET,GoogleFCM,📢 谷歌FCM",
      "RULE-SET,GoogleCN,🎯 全球直连",
      "RULE-SET,SteamCN,🎯 全球直连",
      "RULE-SET,Microsoft,Ⓜ️ 微软服务",
      "RULE-SET,Apple,🍎 苹果服务",
      "RULE-SET,Telegram,📲 电报信息",
      "RULE-SET,AI,💬 Ai平台",
      "RULE-SET,OpenAi,💬 Ai平台",
      "RULE-SET,ProxyMedia,🌍 国外媒体",
      "RULE-SET,ProxyLite,🚀 节点选择",
      "RULE-SET,ChinaDomain,🎯 全球直连",
      "RULE-SET,ChinaCompanyIp,🎯 全球直连",
      "GEOIP,CN,🎯 全球直连",
      "MATCH,🐟 漏网之鱼"
    ],
    "ruleProviders": {
      "LocalAreaNetwork": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/LocalAreaNetwork.list",
        "format": "text",
        "path": "./providers/LocalAreaNetwork.txt",
        "interval": 86400
      },
      "UnBan": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/UnBan.list",
        "format": "text",
        "path": "./providers/UnBan.txt",
        "interval": 86400
      },
      "BanAD": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/BanAD.list",
        "format": "text",
        "path": "./providers/BanAD.txt",
        "interval": 86400
      },
      "BanProgramAD": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/BanProgramAD.list",
        "format": "text",
        "path": "./providers/BanProgramAD.txt",
        "interval": 86400
      },
      "GoogleFCM": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/GoogleFCM.list",
        "format": "text",
        "path": "./providers/GoogleFCM.txt",
        "interval": 86400
      },
      "GoogleCN": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/GoogleCN.list",
        "format": "text",
        "path": "./providers/GoogleCN.txt",
        "interval": 86400
      },
      "SteamCN": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/SteamCN.list",
        "format": "text",
        "path": "./providers/SteamCN.txt",
        "interval": 86400
      },
      "Microsoft": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Microsoft.list",
        "format": "text",
        "path": "./providers/Microsoft.txt",
        "interval": 86400
      },
      "Apple": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Apple.list",
        "format": "text",
        "path": "./providers/Apple.txt",
        "interval": 86400
      },
      "Telegram": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Telegram.list",
        "format": "text",
        "path": "./providers/Telegram.txt",
        "interval": 86400
      },
      "AI": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/AI.list",
        "format": "text",
        "path": "./providers/AI.txt",
        "interval": 86400
      },
      "OpenAi": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/Ruleset/OpenAi.list",
        "format": "text",
        "path": "./providers/OpenAi.txt",
        "interval": 86400
      },
      "ProxyMedia": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyMedia.list",
        "format": "text",
        "path": "./providers/ProxyMedia.txt",
        "interval": 86400
      },
      "ProxyLite": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ProxyLite.list",
        "format": "text",
        "path": "./providers/ProxyLite.txt",
        "interval": 86400
      },
      "ChinaDomain": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaDomain.list",
        "format": "text",
        "path": "./providers/ChinaDomain.txt",
        "interval": 86400
      },
      "ChinaCompanyIp": {
        "type": "http",
        "behavior": "classical",
        "url": "https://raw.githubusercontent.com/ACL4SSR/ACL4SSR/master/Clash/ChinaCompanyIp.list",
        "format": "text",
        "path": "./providers/ChinaCompanyIp.txt",
        "interval": 86400
      }
    }
  };
});
