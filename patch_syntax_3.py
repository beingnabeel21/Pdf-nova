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

replace_line(4051, '{"${n}"}', '{"{n}"}')
replace_line(4052, 'value="Page {n} of {m}>', 'value="Page {n} of {m}">')
replace_line(5086, '"${pdfToImagePageCount} page${pdfToImagePageCount !== 1 ? "s" : ""} converted to {pdfToImageFormat.toUpperCase()} — ready to download as ZIP"', '`${pdfToImagePageCount} page${pdfToImagePageCount !== 1 ? "s" : ""} converted to ${pdfToImageFormat.toUpperCase()} — ready to download as ZIP`')
replace_line(5102, 'background: `${color} `10`, border: `1px solid ${color}`30`', 'background: `${color}10`, border: `1px solid ${color}30`')
replace_line(5364, 'pdf.save("presentation_${pmTopic.replace(/[^a-zA-Z0-9]/g, "_")}.pdf");', 'pdf.save(`presentation_${pmTopic.replace(/[^a-zA-Z0-9]/g, "_")}.pdf`);')

with open('src/app/pages/ToolPage.tsx', 'w', encoding='utf-8') as f:
    f.writelines(lines)
print("Done patching pass 3.")
