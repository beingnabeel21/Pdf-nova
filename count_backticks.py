with open('src/app/pages/ToolPage.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

count = 0
for i, c in enumerate(text):
    if c == '`':
        count += 1
        line_no = text[:i].count('\n') + 1
        if 5700 <= line_no <= 5765:
            print(f"Backtick #{count} at line {line_no}")

print(f"Total backticks up to line 5764: {count}")
