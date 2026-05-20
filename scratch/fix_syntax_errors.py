
import re

def fix_file(file_path):
    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
        content = f.read()
    
    # Fix mixed quotes in styles and assignments
    # Pattern: "something`
    content = re.sub(r'="([^"`\n]+)`', r'="\1"', content)
    # Pattern: `something"
    content = re.sub(r'=`([^"`\n]+)"', r'="\1"', content)
    
    # Fix getContext("2d`)
    content = content.replace('getContext("2d`)', 'getContext("2d")')
    content = content.replace('getContext(`2d")', 'getContext("2d")')
    
    # Fix finalToolId === "something`
    content = re.sub(r'finalToolId === "([^"`\n]+)`', r'finalToolId === "\1"', content)
    
    # Fix template literals with missing closing backtick
    # This is harder to do with regex reliably.
    
    # Fix specific known issues
    content = content.replace('border: `1px solid ${darkMode ? "rgba(79,70,229,0.25)" : "#C7D2FE"}', 'border: `1px solid ${darkMode ? "rgba(79,70,229,0.25)" : "#C7D2FE"}`')
    content = content.replace('background: `linear-gradient(135deg, ${color}, #7C3AED)', 'background: `linear-gradient(135deg, ${color}, #7C3AED)`')
    
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)

fix_file('src/app/pages/ToolPage.tsx')
print("File fixed.")
