const fs = require("fs");
const path = require("path");
const clash = require("../js/clash.js");

const outputDir = path.join(__dirname, "..", "templates");
fs.mkdirSync(outputDir, { recursive: true });

const staleMoban = path.join(outputDir, "clash_moban_template.yaml");
if (fs.existsSync(staleMoban)) fs.unlinkSync(staleMoban);

const output = path.join(outputDir, "clash_source_template.yaml");
fs.writeFileSync(output, clash.generateTemplate(), "utf8");
console.log("written:", output);
