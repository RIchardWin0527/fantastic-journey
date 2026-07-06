import re

html_path = r'C:\Users\ROG\Desktop\新建文件夹\index.html'
with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

# Find the threshold area
thresh_idx = html.find('threshold: 0.15')
before_thresh = html[thresh_idx-60:thresh_idx+5]
print('Before threshold:', repr(before_thresh))

# Find the script tag
script_start = html.find('<script>')
script_end = html.rfind('</script>')
js = html[script_start+8:script_end]

# Count braces in JS
ob = js.count('{')
cb = js.count('}')
op = js.count('(')
cp = js.count(')')
print(f'JS: parens {op}/{cp}, braces {ob}/{cb}')

# The IntersectionObserver structure should be:
# IntersectionObserver(function(entries){entries.forEach(function(entry){if(entry.isIntersecting){...}})},{threshold...});
# So before {threshold we need: }})
# Find and replace
io_pattern = r'\}\}\),?\s*\{'
matches = list(re.finditer(io_pattern, js))
for m in matches:
    context = js[max(0,m.start()-20):m.end()+20]
    print(f'Match at {m.start()}: {repr(context)}')

# Fix: replace the pattern right before {threshold
threshold_pos = js.find('threshold: 0.15')
# Go back to find the closing pattern
before_threshold = js[:threshold_pos-2]
# Find last occurrence of }}} or similar
# Replace everything from the last }}) before threshold with just }})
fixed_js = re.sub(r'\}\}\),?\s*({threshold)', r'}}),', js)
# Actually let me just find and replace precisely
# The area right before {threshold should be: }})
# Find the position
thresh_in_js = js.find('threshold: 0.15')
# Go back 2 chars from {threshold
before = js[:thresh_in_js-2]
# Find the last }}) or }}} pattern
# Replace the last few chars before threshold
if before.endswith('}}'):
    fixed_js = before + '),' + js[thresh_in_js-2:]
elif before.endswith('}}})'):
    fixed_js = before[:-1] + '),' + js[thresh_in_js-2:]
else:
    # Just find and replace
    fixed_js = js.replace('}}, { threshold', '}), { threshold')

# Count again
ob2 = fixed_js.count('{')
cb2 = fixed_js.count('}')
op2 = fixed_js.count('(')
cp2 = fixed_js.count(')')
print(f'After fix: parens {op2}/{cp2}, braces {ob2}/{cb2}')

html = html[:script_start+8] + fixed_js + html[script_end:]
with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)
print('Saved. Size:', len(html))
