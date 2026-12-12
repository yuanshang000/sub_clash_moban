/* 测试 Clash YAML（proxies:）导入 */
"use strict";

var fs = require("fs");
var os = require("os");
var path = require("path");
var NodeParser = require("../js/parser.js");
var ClashGenerator = require("../js/clash.js");

var failures = 0;

function check(label, actual, expected) {
  var ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures += 1;
  console.log((ok ? "[PASS] " : "[FAIL] ") + label + " => " + JSON.stringify(actual));
}

function checkTrue(label, value) {
  if (!value) failures += 1;
  console.log((value ? "[PASS] " : "[FAIL] ") + label);
}

var lines = [
  "proxies:",
  "  # 注释行",
  '  - name: "🇭🇰 香港 &#x20;01"',
  "    type: vless",
  "    server: hk1.example.com",
  "    port: 443",
  "    uuid: aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb",
  "    network: ws",
  "    tls: true",
  "    udp: true",
  "    servername: www.example.com",
  "    ws-opts:",
  "      path: /ws?ed=2048",
  "      headers:",
  "        Host: cdn.example.com",
  "  - name: 'US: #1 - 100%'",
  "    type: trojan",
  "    server: us1.example.com",
  "    port: 8443",
  '    password: "p@ss:word #1"',
  "    sni: us1.example.com",
  "    skip-cert-verify: true",
  "    alpn: [h2, http/1.1]",
  "  - name: 日本 续行",
  "    type: hysteria2",
  "    server: jp1.example.com",
  "    port: 443",
  "    password: longpass\\",
  "      word123",
  "    obfs: salamander",
  "    obfs-password: obfspass",
  "",
  "proxy-groups:",
  "  - name: ignored",
  "    type: select",
  "    proxies: [DIRECT]",
];
var sample = lines.join("\n");

var yaml = NodeParser.parseClashYaml(sample);
checkTrue("detected proxies block", yaml.detected === true);
check("proxy count", yaml.proxies.length, 3);
check("error count", yaml.errors.length, 0);
check("first type", yaml.proxies[0].type, "vless");
check("first server", yaml.proxies[0].server, "hk1.example.com");
check("first port", yaml.proxies[0].port, 443);
check("first name decoded", /香港\s+01/.test(yaml.proxies[0].name), true);
check("ws path", yaml.proxies[0]["ws-opts"].path, "/ws?ed=2048");
check("ws Host header", yaml.proxies[0]["ws-opts"].headers.Host, "cdn.example.com");
check("quoted name keeps #", yaml.proxies[1].name, "US: #1 - 100%");
check("quoted password keeps #", yaml.proxies[1].password, "p@ss:word #1");
check("boolean", yaml.proxies[1]["skip-cert-verify"], true);
check("inline array", yaml.proxies[1].alpn, ["h2", "http/1.1"]);
check("continuation joined", yaml.proxies[2].password, "longpassword123");
check("last field", yaml.proxies[2]["obfs-password"], "obfspass");

var groupsAt = lines.indexOf("proxy-groups:");
var bare = lines.slice(2, groupsAt).join("\n").replace(/^  /gm, "");
var bareParsed = NodeParser.parseClashYaml(bare);
checkTrue("bare list detected", bareParsed.detected === true);
check("bare list count", bareParsed.proxies.length, 3);

var info = NodeParser.decodeInput(sample);
check("decodeInput mode", info.mode, "yaml");
check("decodeInput proxies", info.proxies.length, 3);

var generated = ClashGenerator.generate(yaml.proxies);
checkTrue("generated has proxies", /\nproxies:\n/.test(generated));
checkTrue("generated has 源殇 group", generated.indexOf("- name: 源殇") >= 0);
checkTrue("generated has 617 rules", generated.split("\n").filter(function (line) {
  return /^  - .+,/.test(line);
}).length === 617);

var roundTrip = NodeParser.parseClashYaml(generated);
check("round-trip count", roundTrip.proxies.length, 3);
check("round-trip error count", roundTrip.errors.length, 0);
check("round-trip name", roundTrip.proxies[1].name, "US: #1 - 100%");

var refPath = path.join(__dirname, "..", "..", "clash_lizi.yaml");
var ref = fs.readFileSync(refPath, "utf8");
var refParsed = NodeParser.parseClashYaml(ref);
var refSection = ref.slice(ref.indexOf("proxies:"), ref.indexOf("proxy-groups:"));
var refExpected = (refSection.match(/^[ \t]*-\s+(\{\s*)?name\s*:/gm) || []).length;
checkTrue("reference detected", refParsed.detected === true);
check("reference proxy count", refParsed.proxies.length, refExpected);
check("reference error count", refParsed.errors.length, 0);

var outPath = path.join(os.tmpdir(), "n2c_yaml_roundtrip.yaml");
fs.writeFileSync(outPath, generated, "utf8");
console.log("written: " + outPath);

var refGenerated = ClashGenerator.generate(refParsed.proxies);
var refOut = path.join(os.tmpdir(), "n2c_yaml_reference.yaml");
fs.writeFileSync(refOut, refGenerated, "utf8");
console.log("written: " + refOut);

if (failures) {
  console.log("\nFAILED: " + failures);
  process.exit(1);
}
console.log("\nALL YAML CHECKS PASSED");
