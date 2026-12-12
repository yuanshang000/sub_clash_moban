const fs = require("fs");
const os = require("os");
const path = require("path");
const parser = require("../js/parser.js");
const clash = require("../js/clash.js");

const nodes = [
  {
    name: "🇭🇰 香港 01",
    type: "trojan",
    server: "hk.example.com",
    port: 443,
    password: "secret",
    sni: "www.bing.com",
  },
  {
    name: "🇺🇸 美国 01",
    type: "vless",
    server: "us.example.com",
    port: 443,
    uuid: "11111111-2222-3333-4444-555555555555",
    tls: true,
  },
];

const yaml = clash.generate(nodes, { template: "moban" });
const outFile = path.join(os.tmpdir(), "node2clash-moban.yaml");
fs.writeFileSync(outFile, yaml, "utf8");
console.log("written:", outFile);

const info = clash.templateInfo("moban");
console.log("template:", info);

const manualStart = yaml.indexOf("  - name: 🚀 手动切换");
const manualEnd = yaml.indexOf("  - name: ", manualStart + 1);
const manualGroup = yaml.slice(manualStart, manualEnd);

const checks = [
  ["port 7890", /^port: 7890$/m],
  ["mode Rule", /^mode: Rule$/m],
  ["proxies section", /^proxies:$/m],
  ["手动切换 group", /^  - name: 🚀 手动切换$/m],
  ["香港节点 group", /^  - name: 🇭🇰 香港节点$/m],
  ["include-all", /^    include-all: true$/m],
  ["regional filter", /^    filter: \(港\|HK\|hk\|Hong Kong\|HongKong\|hongkong\)$/m],
  ["empty regional proxies", /^    proxies: \[\]$/m],
  ["RULE-SET LocalAreaNetwork", /^  - RULE-SET,LocalAreaNetwork,🎯 全球直连$/m],
  ["RULE-SET AI", /^  - RULE-SET,AI,💬 Ai平台$/m],
  ["MATCH", /^  - MATCH,🐟 漏网之鱼$/m],
  ["rule-providers section", /^rule-providers:$/m],
  ["provider LocalAreaNetwork", /^  LocalAreaNetwork:$/m],
  ["provider URL", /^    url: https:\/\/raw\.githubusercontent\.com\/ACL4SSR\/ACL4SSR\/master\/Clash\/LocalAreaNetwork\.list$/m],
  ["no placeholder", /__ALL_PROXIES__/, true],
  ["manual group has HK node", /🇭🇰 香港 01/],
  ["manual group has US node", /🇺🇸 美国 01/],
];

let failed = 0;
checks.forEach(([label, re, negate]) => {
  const text = label.startsWith("manual group") ? manualGroup : yaml;
  const ok = negate ? !re.test(text) : re.test(text);
  if (!ok) failed += 1;
  console.log((ok ? "PASS" : "FAIL") + " - " + label);
});

const rulesPart = (yaml.split(/^rules:$/m)[1] || "").split(/^rule-providers:$/m)[0];
const groupsPart = (yaml.split(/^proxy-groups:$/m)[1] || "").split(/^rules:$/m)[0];
const ruleCount = (rulesPart.match(/^  - /gm) || []).length;
const groupCount = (groupsPart.match(/^  - name: /gm) || []).length;
const providerCount = (yaml.split(/^rule-providers:$/m)[1] || "").match(/^  [A-Za-z0-9]+:$/gm) || [];
console.log("rule count:", ruleCount, ruleCount === 18 ? "(OK)" : "(EXPECTED 18)");
console.log("group count:", groupCount, groupCount === 17 ? "(OK)" : "(EXPECTED 17)");
console.log("provider count:", providerCount.length, providerCount.length === 16 ? "(OK)" : "(EXPECTED 16)");
if (ruleCount !== 18 || groupCount !== 17 || providerCount.length !== 16) failed += 1;

const roundTrip = parser.decodeInput(yaml);
console.log("round-trip proxies:", (roundTrip.proxies || []).length, "| errors:", (roundTrip.errors || []).length);
if ((roundTrip.proxies || []).length !== 2 || (roundTrip.errors || []).length !== 0) failed += 1;

const collisionYaml = clash.generate(
  [{ name: "🚀 节点选择", type: "trojan", server: "node.example.com", port: 443, password: "p" }],
  { template: "moban" }
);
const collisionOk = /^  - name: 🚀 节点选择 2$/m.test(collisionYaml);
console.log((collisionOk ? "PASS" : "FAIL") + " - group-name collision renamed");
if (!collisionOk) failed += 1;

console.log(failed ? "SOME CHECKS FAILED" : "ALL MOBAN TEMPLATE CHECKS PASSED");
process.exit(failed ? 1 : 0);
