
def find_unbalanced_backticks(file_path):
    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
        lines = f.readlines()
    
    in_backtick = False
    start_line = -1
    
    for i, line in enumerate(lines):
        count = line.count('`')
        # This is a very simple check, doesn't account for escaped backticks
        # but in this file, escaped backticks are rare.
        for char in line:
            if char == '`':
                in_backtick = not in_backtick
                if in_backtick:
                    start_line = i + 1
                else:
                    start_line = -1
    
    if in_backtick:
        print(f"Unbalanced backtick starting at line {start_line}")
        # Print a few lines around it
        for j in range(max(0, start_line-2), min(len(lines), start_line+5)):
            print(f"{j+1}: {lines[j].strip()}")
    else:
        print("No unbalanced backticks found.")

find_unbalanced_backticks('src/app/pages/ToolPage.tsx')
