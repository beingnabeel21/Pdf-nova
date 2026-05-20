with open('src/app/pages/ToolPage.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    count = l.count('`')
    if count % 2 != 0:
        print(f"Line {i+1} has {count} backticks: {l.strip()}")
