html_path = r'C:\Users\ROG\Desktop\新建文件夹\index.html'
with open(html_path, 'r', encoding='utf-8') as f:
    html = f.read()

script_start = html.find('<script>')
script_end = html.rfind('</script>')
js = html[script_start+8:script_end]

# Current state: parens 125/126 (1 extra ), braces 39/42 (3 extra })
# The extra ) came from replacing }}}}, { with }}), {
# We need to remove 1 extra ) and 3 extra }

# Find the IntersectionObserver callback structure
# It should be:
# IntersectionObserver(function(entries){
#   entries.forEach(function(entry){
#     if(entry.isIntersecting){
#       ...
#     }
#   })
# },{threshold:0.15,...});

# The extra ) is after the forEach callback. Let me find and fix.
# Pattern: }}), { threshold -> should be }}, { threshold

js = js.replace('}}), { threshold', '}}, { threshold')

# Now we have parens 125/125 but braces 39/41 (still 2 extra })
# The extra } are at the end of initAll function
# Pattern: console.log("Resume loaded OK");}\n} -> should be console.log("Resume loaded OK");}

js = js.replace('console.log("Resume loaded OK");}\n}', 'console.log("Resume loaded OK");}')

# Verify
ob = js.count('{')
cb = js.count('}')
op = js.count('(')
cp = js.count(')')
print(f'After fix: parens {op}/{cp}, braces {ob}/{cb}')

html = html[:script_start+8] + js + html[script_end:]
with open(html_path, 'w', encoding='utf-8') as f:
    f.write(html)
print('Saved. Size:', len(html))
