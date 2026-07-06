html_path = r'C:\Users\ROG\Desktop\新建文件夹\index.html'
with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

script_start = html.find('<script>')
script_end = html.rfind('</script>')
js = html[script_start+8:script_end]

ob = js.count('{')
cb = js.count('}')
op = js.count('(')
cp = js.count(')')
print(f'Start: parens {op}/{cp}, braces {ob}/{cb}')

# The issue: we have 125 open parens but 126 close parens, and 39 open braces but 42 close braces
# We added too many closing chars. Let me fix by removing the extra ones.

# Find the threshold area
thresh_idx = js.find('threshold: 0.15')
before_thresh = js[thresh_idx-30:thresh_idx+10]
print(f'Before threshold: [{before_thresh}]')

# The correct pattern should be:
# ...forEach(function(entry){if(entry.isIntersecting){...}})},{threshold:0.15,...});
# That's: }})},{threshold
# Currently we have: }}}},{threshold (too many })

# Let me replace the exact pattern
# Find: }}, { threshold -> replace with: }}, { threshold
# But we have extra } chars. Let me count them.

# Actually the simplest fix: just remove 1 extra } and 1 extra )
# The extra ) came from our replacement. Let me undo.

# Find the pattern and fix it precisely
# Current: ...}}), { threshold...
# Should be: ...}}), { threshold...
# Wait, that looks right. The issue is elsewhere.

# Let me look at the initAll function closing
last_brace = js.rfind('}')
second_last = js.rfind('}', 0, last_brace - 1)
print(f'Last brace at {last_brace}: ...{js[last_brace-20:last_brace+5]}')
print(f'Second last brace at {second_last}: ...{js[second_last-20:second_last+5]}')

# The initAll function should end with: console.log("Resume loaded OK"); }
# Let me check
log_idx = js.find('console.log("Resume loaded OK")')
if log_idx >= 0:
    after_log = js[log_idx:log_idx+60]
    print(f'After log: [{after_log}]')

# Fix: remove extra closing braces
# Replace the end of JS
if js.endswith('console.log("Resume loaded OK");}}'):
    js = js.replace('console.log("Resume loaded OK");}}', 'console.log("Resume loaded OK");}')
    print('Removed extra } at end')

# Also check the IntersectionObserver area
thresh_idx2 = js.find('threshold: 0.15')
before2 = js[thresh_idx2-15:thresh_idx2+5]
print(f'Before threshold (2): [{before2}]')

# Fix the IO closing: should be }}, {threshold not }}}}, {threshold
io_fix = js.replace('}}, { threshold', '}), { threshold')
if io_fix != js:
    js = io_fix
    print('Fixed IO closing')

# Verify
ob2 = js.count('{')
cb2 = js.count('}')
op2 = js.count('(')
cp2 = js.count(')')
print(f'Final: parens {op2}/{cp2}, braces {ob2}/{cb2}')

html = html[:script_start+8] + js + html[script_end:]
with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)
print('Saved. Size:', len(html))
