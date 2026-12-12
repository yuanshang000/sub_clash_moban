const fs = require("fs");
const os = require("os");
const path = require("path");
const parser = require("../js/parser.js");
const clash = require("../js/clash.js");

function vmess(name) {
  const json = {
    v: "2",
    ps: name,
    add: "edge.example.com",
    port: "443",
    id: "11111111-2222-3333-4444-555555555555",
    aid: "0",
    scy: "auto",
    net: "ws",
    host: "edge.example.com",
    path: "/ws",
    tls: "tls",
  };
  return "vmess://" + Buffer.from(JSON.stringify(json), "utf8").toString("base64");
}

const links = [
  vmess("US: #1 - 100%"),
  vmess("US: #1 - 100%"),
  vmess("DIRECT"),
  vmess("- leading dash"),
  vmess("quote ' inside \" double"),
  vmess("emoji 🇯🇵 日本 | 1.5x"),
];

const parsed = parser.parseNodes(links);
const yaml = clash.generate(parsed.proxies);
const outFile = path.join(os.tmpdir(), "node2clash-names.yaml");
fs.writeFileSync(outFile, yaml, "utf8");
console.log("written:", outFile);
console.log("proxies:", parsed.proxies.map((p) => p.name).join(" | "));
console.log("errors:", parsed.errors.length);
