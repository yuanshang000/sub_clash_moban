"""Extract the ACL4SSR-style clash_moban.yaml into a browser template module.

Usage:
    python tools/extract_moban.py ..\clash_moban.yaml js/template_moban.js
"""

import json
import re
import sys
from pathlib import Path

import yaml


def main(src: str, out: str) -> None:
    text = Path(src).read_text(encoding="utf-8-sig")
    lines = text.splitlines()

    proxies_idx = next(i for i, line in enumerate(lines) if re.match(r"^proxies\s*:", line))
    header = "\n".join(lines[:proxies_idx]).rstrip()

    data = yaml.safe_load(text) or {}
    groups = data.get("proxy-groups") or []
    rules = data.get("rules") or []
    providers = data.get("rule-providers") or {}

    for group in groups:
        if not isinstance(group, dict):
            continue
        if not isinstance(group.get("proxies"), list):
            group["proxies"] = []

    payload = {
        "id": "moban",
        "label": "ACL4SSR（clash_moban）",
        "source": Path(src).name,
        "header": header,
        "groups": groups,
        "rules": rules,
        "ruleProviders": providers,
    }
    body = json.dumps(payload, ensure_ascii=False, indent=2, sort_keys=False)
    content = (
        "(function (root, factory) {\n"
        '  if (typeof module !== "undefined" && module.exports) {\n'
        "    module.exports = factory();\n"
        "  } else {\n"
        "    root.ClashMobanTemplateData = factory();\n"
        "  }\n"
        '})(typeof globalThis !== "undefined" ? globalThis : this, function () {\n'
        "  return " + body.replace("\n", "\n  ") + ";\n"
        "});\n"
    )
    Path(out).write_text(content, encoding="utf-8")
    print(f"groups: {len(groups)}")
    print(f"rules: {len(rules)}")
    print(f"rule-providers: {len(providers)}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
