/* 测试多段 proxies: 合并，以及「节点链接 + proxies:」混合导入 */
"use strict";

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

var uuid = "4a805850-a2c4-42b3-898a-798f0c19c609";

function mangledBlock(name, server, port, path) {
  return [
    "proxies:\\",
    "&#x20; \\- name: " + name + "\\",
    "&#x20;   type: vless\\",
    "&#x20;   server: " + server + "\\",
    "&#x20;   port: " + port + "\\",
    "&#x20;   uuid: " + uuid + "\\",
    "&#x20;   udp: true\\",
    "&#x20;   network: ws\\",
    "&#x20;   ws-opts:\\",
    "&#x20;     path: " + path + "\\",
    "&#x20;     headers:\\",
    "&#x20;       Host: wuxianliuliang.ysyx.workers.dev\\",
  ];
}

/* ---------- 1. 同一份文本里两段 proxies: ---------- */

var multiBlocks = mangledBlock("proxy_1", "6xofoskc.cf.090227.xyz", 80, "/rbn6l0qi6d87").concat(
  mangledBlock("proxy_2", "g67prq7r.cf.090227.xyz", 8080, "/89ul83ez045o")
);
multiBlocks[multiBlocks.length - 1] = multiBlocks[multiBlocks.length - 1].replace(/\\$/, "");

var multiInfo = NodeParser.decodeInput(multiBlocks.join("\n"));
check("multi-block mode", multiInfo.mode, "yaml");
check("multi-block proxy count", multiInfo.proxies.length, 2);
check("multi-block error count", multiInfo.errors.length, 0);
check("multi-block first server", multiInfo.proxies[0].server, "6xofoskc.cf.090227.xyz");
check("multi-block last server", multiInfo.proxies[1].server, "g67prq7r.cf.090227.xyz");
check("multi-block last path", multiInfo.proxies[1]["ws-opts"].path, "/89ul83ez045o");

var multiYaml = ClashGenerator.generate(multiInfo.proxies);
var multiRoundTrip = NodeParser.parseClashYaml(multiYaml);
check("multi-block generated count", multiRoundTrip.proxies.length, 2);
check("multi-block generated errors", multiRoundTrip.errors.length, 0);
checkTrue("multi-block generated has both servers", multiYaml.indexOf("6xofoskc.cf.090227.xyz") >= 0 && multiYaml.indexOf("g67prq7r.cf.090227.xyz") >= 0);

/* ---------- 2. 相同节点重复粘贴时去重 ---------- */

var duplicated = mangledBlock("proxy_1", "6xofoskc.cf.090227.xyz", 80, "/rbn6l0qi6d87").join("\n") +
  "\n" +
  mangledBlock("proxy_1", "6xofoskc.cf.090227.xyz", 80, "/rbn6l0qi6d87").join("\n");
var duplicateInfo = NodeParser.decodeInput(duplicated);
check("duplicate proxy count", duplicateInfo.proxies.length, 1);

/* ---------- 3. trojan 链接 + YAML 混合 ---------- */

var mixed = [
  "trojan://[tq4DJzGiAv@xui.317923.xyz](mailto:tq4DJzGiAv@xui.317923.xyz):32046?security=tls&type=tcp&headerType=none#epyc",
  "proxies:",
  '- name: "US-Los Angeles-81993519-zbgz"',
  '  type: "http"',
  '  server: "138.199.35.198"',
  "  port: 9002",
  '  username: "null"',
  '  password: "null"',
  "  tls: true",
  "  skip-cert-verify: true",
].join("\n");

var mixedInfo = NodeParser.decodeInput(mixed);
check("mixed mode", mixedInfo.mode, "yaml+links");
check("mixed yaml flag", mixedInfo.yaml, true);
check("mixed yaml proxy count", mixedInfo.proxies.length, 1);
check("mixed yaml proxy type", mixedInfo.proxies[0].type, "http");
check("mixed link count", mixedInfo.nodes.length, 1);
check(
  "mixed markdown link normalized",
  mixedInfo.nodes[0],
  "trojan://tq4DJzGiAv@xui.317923.xyz:32046?security=tls&type=tcp&headerType=none#epyc"
);

var mixedLinks = NodeParser.parseNodes(mixedInfo.nodes);
check("mixed link parse errors", mixedLinks.errors.length, 0);
check("mixed trojan type", mixedLinks.proxies[0].type, "trojan");
check("mixed trojan password", mixedLinks.proxies[0].password, "tq4DJzGiAv");
check("mixed trojan server", mixedLinks.proxies[0].server, "xui.317923.xyz");
check("mixed trojan port", mixedLinks.proxies[0].port, 32046);

var mergedMixed = mixedLinks.proxies.concat(mixedInfo.proxies);
check("mixed merged count", mergedMixed.length, 2);

var mixedYaml = ClashGenerator.generate(mergedMixed);
var mixedRoundTrip = NodeParser.parseClashYaml(mixedYaml);
check("mixed generated count", mixedRoundTrip.proxies.length, 2);
check("mixed generated errors", mixedRoundTrip.errors.length, 0);
var mixedTypes = mixedRoundTrip.proxies.map(function (proxy) {
  return proxy.type;
}).sort();
check("mixed generated types", mixedTypes, ["http", "trojan"]);

/* ---------- 4. 两份完整配置拼接 ---------- */

function fullConfig(name, server) {
  return [
    "mixed-port: 7890",
    "proxies:",
    "  - name: " + name,
    "    type: trojan",
    "    server: " + server,
    "    port: 443",
    "    password: pass",
    "proxy-groups:",
    "  - name: 源殇",
    "    type: select",
    "    proxies:",
    "      - " + name,
    "rules:",
    "  - MATCH,源殇",
  ].join("\n");
}

var fullInfo = NodeParser.decodeInput(fullConfig("A", "a.example.com") + "\n" + fullConfig("B", "b.example.com"));
check("full-config mode", fullInfo.mode, "yaml");
check("full-config proxy count", fullInfo.proxies.length, 2);
check("full-config error count", fullInfo.errors.length, 0);
check("full-config servers", fullInfo.proxies.map(function (proxy) {
  return proxy.server;
}), ["a.example.com", "b.example.com"]);

if (failures) {
  console.log("\nFAILED: " + failures);
  process.exit(1);
}
console.log("\nALL MERGE CHECKS PASSED");
