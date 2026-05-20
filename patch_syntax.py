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

# From odd_backticks.py output:
replace_line(3208, '`${color}15"', '`${color}15`')
replace_line(3566, '"1.5px solid {border}`', '`1.5px solid ${border}`')
replace_line(3580, '"1.5px solid {border}`', '`1.5px solid ${border}`')
replace_line(3650, '"linear-gradient(135deg, ${color}, #7C3AED)`', '`linear-gradient(135deg, ${color}, #7C3AED)`')
replace_line(3725, '"1.5px solid {watermarkColor === c.id ? c.hex : border}`', '`1.5px solid ${watermarkColor === c.id ? c.hex : border}`')
replace_line(3726, '`${c.hex}15"', '`${c.hex}15`')
replace_line(3760, '"2px solid {rotateDegrees === rot.id ? color : border}`', '`2px solid ${rotateDegrees === rot.id ? color : border}`')
replace_line(3761, '`${color}10"', '`${color}10`')
replace_line(3790, '`${ color }10"', '`${color}10`')
replace_line(3801, '"2px solid {!splitExtractAll ? color : border}`', '`2px solid ${!splitExtractAll ? color : border}`')
replace_line(3802, '`${color}10"', '`${color}10`')
replace_line(3919, '"1.5px solid {pageNumberCover ? color : border}`', '`1.5px solid ${pageNumberCover ? color : border}`')
replace_line(4034, '"Page {n}`', '"Page {n}"') # Wait, I might have fixed this already manually, but let's just make it robust:
if '"Page {n}`' in lines[4033]: lines[4033] = lines[4033].replace('"Page {n}`', '"Page {n}"')
replace_line(4131, '`1px solid ${color}`35`', '`1px solid ${color}35`')
replace_line(4219, '"1.5px solid {border}`', '`1.5px solid ${border}`')
replace_line(4248, '"2px solid ${border}`', '`2px solid ${border}`')
replace_line(4269, '"2px solid ${border}`', '`2px solid ${border}`')
replace_line(4326, '"1.5px solid ${border}`', '`1.5px solid ${border}`')
replace_line(4336, '"1.5px solid ${border}`', '`1.5px solid ${border}`')
replace_line(4356, '"2px solid {signSubTab === tab.id ? "#EF4444" : "transparent"}`', '`2px solid ${signSubTab === tab.id ? "#EF4444" : "transparent"}`')
replace_line(4389, '"1px solid {signMethod === m.id ? color : "transparent"}`', '`1px solid ${signMethod === m.id ? color : "transparent"}`')
replace_line(4424, '"2px solid {signFont === f ? "#EF4444" : border}`', '`2px solid ${signFont === f ? "#EF4444" : border}`')
replace_line(4455, '"2px dashed {border}`', '`2px dashed ${border}`')
replace_line(4475, '"2px dashed ${border}`', '`2px dashed ${border}`')
replace_line(4481, '"${color}15`', '`${color}15`')
replace_line(4539, '"2px solid {signColor === c ? (darkMode ? "white" : "black") : "transparent"}`', '`2px solid ${signColor === c ? (darkMode ? "white" : "black") : "transparent"}`')
replace_line(4568, '"1px dashed ${border}`', '`1px dashed ${border}`')
replace_line(4719, '"${w}%`', '`${w}%`')
replace_line(4746, '"2px solid {compressLevel === lvl.id ? color : border}`', '`2px solid ${compressLevel === lvl.id ? color : border}`')
replace_line(4747, '`${color}10"', '`${color}10`')
replace_line(4791, '"${color}15`', '`${color}15`')
replace_line(4804, '"2px solid {pdfToWordEngine === "standard" ? color : border}`', '`2px solid ${pdfToWordEngine === "standard" ? color : border}`')
replace_line(4815, '"2px solid {pdfToWordEngine === "ocr" ? color : border}`', '`2px solid ${pdfToWordEngine === "ocr" ? color : border}`')
replace_line(4908, '"0 4px 12px ${color + \'33 }`', '`0 4px 12px ${color}33`')
replace_line(4952, '`0 4px 12px ${color}33"', '`0 4px 12px ${color}33`')
replace_line(5155, '{"Page {idx + 1}`}', '{`Page ${idx + 1}`}')
replace_line(5189, '`1px solid ${color} `35`', '`1px solid ${color}35`')

with open('src/app/pages/ToolPage.tsx', 'w', encoding='utf-8') as f:
    f.writelines(lines)
print("Done patching.")
