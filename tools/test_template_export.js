const fs = require("fs");
const path = require("path");
const clash = require("../js/clash.js");

function section(text, start, end) {
  return (text.split(new RegExp("^" + start + ":$", "m"))[1] || "").split(
    new RegExp("^" + end + ":$", "m")
  )[0];
}

function count(text, re) {
  return (text.match(re) || []).length;
}

const source = clash.generateTemplate();

const sourceGroups = count(section(source, "proxy-groups", "rules"), /^  - name: /gm);
const sourceRules = count(section(source, "rules", "rule-providers"), /^  - /gm);
const mobanTemplatePath = path.join(__dirname, "..", "templates", "clash_moban_template.yaml");

const checks = [
  ["source proxies: ~", /^proxies: ~$/m.test(source)],
  ["source placeholder", /__ALL_PROXIES__/.test(source)],
  ["source 12 groups", sourceGroups === 12],
  ["source 617 rules", sourceRules === 617],
  ["source old main group renamed", !/^  - name: 宝可梦$/m.test(source) && /^  - name: 源殇$/m.test(source)],
  ["moban template removed", !fs.existsSync(mobanTemplatePath)],
];

let failed = 0;
checks.forEach(([label, ok]) => {
  if (!ok) failed += 1;
  console.log((ok ? "PASS" : "FAIL") + " - " + label);
});

console.log("source:", sourceGroups, "groups /", sourceRules, "rules");

console.log(failed ? "SOME CHECKS FAILED" : "ALL TEMPLATE EXPORT CHECKS PASSED");
process.exit(failed ? 1 : 0);
