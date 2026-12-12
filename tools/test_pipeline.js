const fs = require("fs");
const os = require("os");
const path = require("path");
const parser = require("../js/parser.js");
const clash = require("../js/clash.js");

const appSource = fs.readFileSync(path.join(__dirname, "..", "js", "app.js"), "utf8");
const base64Match = appSource.match(/var SAMPLE_BASE64 =\s*\n?\s*"([^"]+)"/);
if (!base64Match) throw new Error("SAMPLE_BASE64 not found in app.js");
const base64 = base64Match[1];
const info = parser.decodeInput(base64);
console.log("link nodes:", info.nodes.length, "| base64:", info.base64, "| errors:", info.errors.length);

const parsed = parser.parseNodes(info.nodes);
console.log("proxies:", parsed.proxies.length, "| parse errors:", parsed.errors.length);

const yaml = clash.generate(parsed.proxies);
const outFile = path.join(os.tmpdir(), "node2clash-test.yaml");
fs.writeFileSync(outFile, yaml, "utf8");
console.log("written:", outFile);

console.log("yaml lines:", yaml.split("\n").length);
console.log("names:", parsed.proxies.map((n) => n.name).join(" | "));
console.log("types:", parsed.proxies.map((n) => n.type).join(" | "));

const checks = [
  ["header mixed-port", /^mixed-port: 7890$/m],
  ["proxies section", /^proxies:$/m],
  ["group 源殇", /^  - name: 源殇$/m],
  ["group 自动选择", /^  - name: 自动选择$/m],
  ["group 故障转移", /^  - name: 故障转移$/m],
  ["group 广告拦截", /^  - name: 🛑 广告拦截$/m],
  ["rule DIRECT", /^  - DOMAIN-SUFFIX,apple.com,DIRECT$/m],
  ["rule GEOIP CN", /^  - GEOIP,CN,DIRECT$/m],
  ["rule MATCH 源殇", /^  - MATCH,源殇$/m],
];

let failed = 0;
checks.forEach(([label, re]) => {
  const ok = re.test(yaml);
  if (!ok) failed += 1;
  console.log((ok ? "PASS" : "FAIL") + " - " + label);
});

const rulesPart = yaml.split(/^rules:$/m)[1] || "";
const groupsPart = (yaml.split(/^proxy-groups:$/m)[1] || "").split(/^rules:$/m)[0];
const ruleCount = (rulesPart.match(/^  - /gm) || []).length;
const groupCount = (groupsPart.match(/^  - name: /gm) || []).length;
console.log("rule count:", ruleCount, ruleCount === 617 ? "(OK)" : "(EXPECTED 617)");
console.log("group count:", groupCount, groupCount === 12 ? "(OK)" : "(EXPECTED 12)");
if (ruleCount !== 617 || groupCount !== 12) failed += 1;

const legacyRefs = (yaml.match(/宝可梦/g) || []).length;
console.log("legacy 宝可梦 refs:", legacyRefs, legacyRefs === 0 ? "(OK)" : "(EXPECTED 0)");
if (legacyRefs !== 0) failed += 1;

console.log(failed ? "SOME CHECKS FAILED" : "ALL CHECKS PASSED");
process.exit(failed ? 1 : 0);
