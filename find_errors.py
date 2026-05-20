import sys

with open('src/app/pages/ToolPage.tsx', 'r', encoding='utf-8') as f:
    text = f.read()

state = 'NORMAL'
line_no = 1
start_line = 0

for i, c in enumerate(text):
    if c == '\n':
        line_no += 1
        
    if state == 'NORMAL':
        if c == '"':
            state = 'DOUBLE_QUOTE'
            start_line = line_no
        elif c == "'":
            state = 'SINGLE_QUOTE'
            start_line = line_no
        elif c == '`':
            state = 'TEMPLATE'
            start_line = line_no
        elif c == '/' and i+1 < len(text) and text[i+1] == '/':
            state = 'LINE_COMMENT'
        elif c == '/' and i+1 < len(text) and text[i+1] == '*':
            state = 'BLOCK_COMMENT'
    elif state == 'DOUBLE_QUOTE':
        if c == '"' and text[i-1] != '\\':
            state = 'NORMAL'
    elif state == 'SINGLE_QUOTE':
        if c == "'" and text[i-1] != '\\':
            state = 'NORMAL'
    elif state == 'TEMPLATE':
        if c == '`' and text[i-1] != '\\':
            state = 'NORMAL'
    elif state == 'LINE_COMMENT':
        if c == '\n':
            state = 'NORMAL'
    elif state == 'BLOCK_COMMENT':
        if c == '/' and text[i-1] == '*':
            state = 'NORMAL'

if state != 'NORMAL':
    print(f"File ended in state {state} starting at line {start_line}")
else:
    print("No unclosed literals found at top level.")
