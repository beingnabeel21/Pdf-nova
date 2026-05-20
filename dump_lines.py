with open('src/app/pages/ToolPage.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()[5780:5850]
with open('debug_lines.txt', 'w', encoding='utf-8') as out:
    out.write("".join(lines))
