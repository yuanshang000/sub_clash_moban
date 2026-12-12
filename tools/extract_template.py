import json
import sys
from pathlib import Path


def main(src: str, out: str) -> None:
    text = Path(src).read_text(encoding="utf-8-sig")
    lines = text.splitlines()

    proxies_idx = next(i for i, ln in enumerate(lines) if ln.strip() == "proxies:")
    header = "\n".join(lines[:proxies_idx]).rstrip()

    rules_idx = next(i for i, ln in enumerate(lines) if ln.strip() == "rules:")
    rules = []
    for raw in lines[rules_idx + 1:]:
        stripped = raw.strip()
        if not stripped:
            continue
        if not stripped.startswith("- "):
            break
        value = stripped[2:].strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in ("'", '"'):
            value = value[1:-1]
        rules.append(value)

    payload = {"header": header, "rules": rules}
    body = json.dumps(payload, ensure_ascii=False, indent=2)
    content = (
        "(function (root, factory) {\n"
        '  if (typeof module !== "undefined" && module.exports) {\n'
        "    module.exports = factory();\n"
        "  } else {\n"
        "    root.ClashTemplateData = factory();\n"
        "  }\n"
        '})(typeof globalThis !== "undefined" ? globalThis : this, function () {\n'
        "  return " + body.replace("\n", "\n  ") + ";\n"
        "});\n"
    )
    Path(out).write_text(content, encoding="utf-8")
    print(f"header lines: {header.count(chr(10)) + 1}")
    print(f"rules: {len(rules)}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
