
import re

def fix_all_mixed_quotes(file_path):
    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
        lines = f.readlines()
    
    new_lines = []
    for i, line in enumerate(lines):
        # Fix mixed double quote and backtick in style objects
        # e.g. padding: "24px` -> padding: "24px"
        # e.g. cursor: `pointer" -> cursor: "pointer"
        
        # Rule 1: "something` -> "something"
        line = re.sub(r'"([^"`\n]+)`', r'"\1"', line)
        # Rule 2: `something" -> "something" (usually safest if it was meant to be a string)
        line = re.sub(r'`([^"`\n]+)"', r'"\1"', line)
        
        # Rule 3: Fix backtick followed by " instead of `
        # e.g. maxWidth: `400px" -> maxWidth: "400px"
        # This is already covered by Rule 2.
        
        # Rule 4: Fix unterminated backticks in styles (common in this file)
        # e.g. border: `1px solid ${border}` (missing closing backtick)
        if 'border: `1px solid ${' in line and '}`' not in line and '}"' not in line:
            if '}' in line:
                line = line.replace('}', '}`')
        
        # Rule 5: Fix setTimeout(() => ${
        if 'setTimeout(() => ${' in line:
            line = line.replace('${', '{')
        
        # Rule 6: Fix specific corrupted emoji lines
        if "dY'" in line:
            line = line.replace("dY'", "💡")
            
        new_lines.append(line)
    
    with open(file_path, 'w', encoding='utf-8') as f:
        f.writelines(new_lines)

fix_all_mixed_quotes('src/app/pages/ToolPage.tsx')
print("All mixed quotes fixed.")
