with open('src/app/pages/ToolPage.tsx', 'r', encoding='utf-8') as f:
    text = f.read()
text = text.replace('import("jspd")', 'import("jspdf")')
with open('src/app/pages/ToolPage.tsx', 'w', encoding='utf-8') as f:
    f.write(text)
print("Patched jspd")
