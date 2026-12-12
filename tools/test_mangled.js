/* 测试网页复制产生的畸形 YAML：行尾 \、行首 \-、&#x20; 空格、长 UA 折行 */
"use strict";

var NodeParser = require("../js/parser.js");
var ClashGenerator = require("../js/clash.js");

var failures = 0;
function check(label, actual, expected) {
  var ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures += 1;
  console.log((ok ? "[PASS] " : "[FAIL] ") + label + " => " + JSON.stringify(actual));
}

var uuid = "4a805850-a2c4-42b3-898a-798f0c19c609";
function proxy(index, server, port, path, uaLines) {
  var out = [
    "\\- name: proxy_" + index + "\\",
    "&#x20; type: vless\\",
    "&#x20; server: " + server + "\\",
    "&#x20; port: " + port + "\\",
    "&#x20; uuid: " + uuid + "\\",
    "&#x20; udp: true\\",
    "&#x20; network: ws\\",
    "&#x20; ws-opts:\\",
    "&#x20;   path: " + path + "\\",
    "&#x20;   headers:\\",
  ];
  uaLines.forEach(function (line, index) {
    out.push((index === 0 ? "&#x20;     " : "&#x20;       ") + line + "\\");
  });
  out.push("&#x20;     Host: wuxianliuliang.ysyx.workers.dev\\");
  return out;
}

var lines = ["proxies:\\"];
lines = lines.concat(
  proxy(1, "6xofoskc.cf.090227.xyz", 80, "/rbn6l0qi6d87", [
    "User-Agent: Mozilla/5.0 (Windows NT 6.1; Win64; x64) AppleWebKit/537.36 (KHTML,",
    "like Gecko) Chrome/58.0.3029.110 Safari/537.36",
  ]),
  proxy(2, "g67prq7r.cf.090227.xyz", 8080, "/89ul83ez045o", [
    "User-Agent: Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/537.36 (KHTML, like",
    "Gecko) Chrome/36.0.1985.125 Safari/537.36",
  ]),
  proxy(3, "a10eeknk.cf.090227.xyz", 8880, "/dtx75f58uves", [
    "User-Agent: Mozilla/5.0 (Windows; U; Windows NT 6.1; en-US) AppleWebKit/534.7",
    "(KHTML, like Gecko) Chrome/7.0.517.44 Safari/534.7",
  ]),
  proxy(4, "3rtxgfwa.cf.090227.xyz", 2052, "/fsuskspd2pwh", [
    "User-Agent: Mozilla/5.0 (Windows NT 6.3; Win64; x64) AppleWebKit/537.36 (KHTML,",
    "like Gecko) Chrome/62.0.3202.94 Safari/537.36",
  ]),
  proxy(5, "4bv7w8hg.cf.090227.xyz", 2082, "/3fp30cc6j63s", [
    "User-Agent: Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/537.36 (KHTML, like",
    "Gecko) Chrome/39.0.2171.95 Safari/537.36",
  ]),
  proxy(6, "z9981ncj.cf.090227.xyz", 2086, "/hsh1kcq8uuww", [
    "User-Agent: Mozilla/5.0 (Windows NT 6.3; Win64; x64) AppleWebKit/537.36 (KHTML,",
    "like Gecko) Chrome/69.0.3497.100 Safari/537.36",
  ]),
  proxy(7, "2st7wk1a.cf.090227.xyz", 2095, "/ivgoocd8vcb3", [
    "User-Agent: Mozilla/5.0 (Windows NT 6.1; Win64; x64) AppleWebKit/537.36 (KHTML,",
    "like Gecko) Chrome/67.0.3396.87 Safari/537.36",
  ])
);
lines[lines.length - 1] = lines[lines.length - 1].replace(/\\$/, "");
var input = lines.join("\n");

var info = NodeParser.decodeInput(input);
check("mode", info.mode, "yaml");
check("proxy count", info.proxies.length, 7);
check("error count", info.errors.length, 0);
check("first server", info.proxies[0].server, "6xofoskc.cf.090227.xyz");
check("first port", info.proxies[0].port, 80);
check("first path", info.proxies[0]["ws-opts"].path, "/rbn6l0qi6d87");
check(
  "first UA folded",
  info.proxies[0]["ws-opts"].headers["User-Agent"],
  "Mozilla/5.0 (Windows NT 6.1; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.36"
);
check(
  "first Host",
  info.proxies[0]["ws-opts"].headers.Host,
  "wuxianliuliang.ysyx.workers.dev"
);
check("last port", info.proxies[6].port, 2095);
check("last name", info.proxies[6].name, "proxy_7");

var generated = ClashGenerator.generate(info.proxies);
var roundTrip = NodeParser.parseClashYaml(generated);
check("generated proxies", roundTrip.proxies.length, 7);
check("generated groups", (generated.match(/^  - name: /gm) || []).length >= 13, true);
check("generated rules 617", (generated.match(/^  - .+,/gm) || []).length, 617);

if (failures) {
  console.log("\nFAILED: " + failures);
  process.exit(1);
}
console.log("\nALL MANGLED YAML CHECKS PASSED");
