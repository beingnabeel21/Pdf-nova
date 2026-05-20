import re

with open('src/app/pages/ToolPage.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

def replace_line(num, old, new):
    idx = num - 1
    if old in lines[idx]:
        lines[idx] = lines[idx].replace(old, new)
        print(f"Patched line {num}")
    else:
        print(f"Failed to patch line {num}, could not find {old}")

replace_line(554, 'link.href = "https://fonts.googleapis.com/css2?family=${fontName.replace(/\s+/g, " + ")}&display=swap";', 'link.href = `https://fonts.googleapis.com/css2?family=${fontName.replace(/\\s+/g, "+")}&display=swap`;')
replace_line(3573, 'size=${12}', 'size={12}')
replace_line(3625, 'ref=${fileRef} type="file" multiple accept=".pd"', 'ref={fileRef} type="file" multiple accept=".pdf"')
replace_line(3634, 'size=${18}', 'size={18}')
replace_line(4384, 'title=${m.label}', 'title={m.label}')
replace_line(4452, 'onTouchEnd=${stopDrawing}', 'onTouchEnd={stopDrawing}')
replace_line(5076, 'size=${40}', 'size={40}')
replace_line(5368, 'size=${18}', 'size={18}')

# Now for the bad style bracket at 3206-3210
old_block = """                                      display: "flex", alignItems: "center", justifyContent: "center",
                                    }}
                                    cursor:isActive ? "pointer" : "default",
                                  background: isSelected ? `${color}15` : "transparent",
                            transition: "background 0.15s"
  }} >"""

new_block = """                                      display: "flex", alignItems: "center", justifyContent: "center",
                                      cursor: isActive ? "pointer" : "default",
                                      background: isSelected ? `${color}15` : "transparent",
                                      transition: "background 0.15s"
                                    }}>"""

text = "".join(lines)
if old_block in text:
    text = text.replace(old_block, new_block)
    print("Patched style block 3206-3210")
else:
    print("Failed to patch style block")
    
with open('src/app/pages/ToolPage.tsx', 'w', encoding='utf-8') as f:
    f.write(text)
print("Done patching pass 2.")
