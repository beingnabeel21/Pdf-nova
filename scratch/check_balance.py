
def check_balance(file_path):
    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
        lines = f.readlines()
    
    backtick_open = False
    backtick_start = -1
    
    double_quote_open = False
    double_quote_start = -1
    
    single_quote_open = False
    single_quote_start = -1
    
    for i, line in enumerate(lines):
        j = 0
        while j < len(line):
            char = line[j]
            
            # Skip escaped characters
            if char == '\\' and j + 1 < len(line):
                j += 2
                continue
            
            if char == '`':
                if not double_quote_open and not single_quote_open:
                    backtick_open = not backtick_open
                    backtick_start = i + 1 if backtick_open else -1
            elif char == '"':
                if not backtick_open and not single_quote_open:
                    double_quote_open = not double_quote_open
                    double_quote_start = i + 1 if double_quote_open else -1
            elif char == "'":
                if not backtick_open and not double_quote_open:
                    single_quote_open = not single_quote_open
                    single_quote_start = i + 1 if single_quote_open else -1
            
            # If a quote is open, it usually should end on the same line (except for backticks)
            j += 1
        
        if double_quote_open:
            print(f"Unclosed double quote starting at line {double_quote_start}")
            double_quote_open = False # Reset for next line to find more
        if single_quote_open:
            print(f"Unclosed single quote starting at line {single_quote_start}")
            single_quote_open = False # Reset
            
    if backtick_open:
        print(f"Unclosed backtick starting at line {backtick_start}")

check_balance('src/app/pages/ToolPage.tsx')
