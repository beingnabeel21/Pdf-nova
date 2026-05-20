with open('src/app/pages/ToolPage.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()[5600:5800]
with open('temp_backticks.txt', 'w', encoding='utf-8') as out:
    for i, l in enumerate(lines):
        if '`' in l:
            out.write(f'{5600+i+1}: {l.strip()}\n')
