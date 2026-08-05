import os
import re

html_files = [f for f in os.listdir('.') if f.endswith('.html')]

for file in html_files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replace the exact template title suffix
    content = content.replace('|| Easilon || Modern Loan & Finance HTML Template', '| Aloan')
    content = content.replace('|| Easilon', '| Aloan')
    content = content.replace('Easilon', 'Aloan')  # Be careful, but this is a template so 'Easilon' shouldn't be part of actual text we want to keep
    
    # We want to keep css/js paths intact if they are named easilon.css, so let's revert those specific strings
    content = content.replace('Aloan.css', 'easilon.css')
    content = content.replace('Aloan.js', 'easilon.js')
    content = content.replace('Aloan-base', 'easilon-base')
    content = content.replace('Aloan-white', 'easilon-white')
    content = content.replace('Aloan-black', 'easilon-black')
    content = content.replace('var(--Aloan', 'var(--easilon')

    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)

print(f"Updated titles in {len(html_files)} HTML files!")

# Now let's fix the CSS globally for mobile and sticky nav
css_file = 'css/easilon.css'
if os.path.exists(css_file):
    with open(css_file, 'r', encoding='utf-8') as f:
        css = f.read()

    # Fix sticky header by changing page-wrapper overflow
    css = re.sub(r'(\.page-wrapper\s*\{[^}]*)overflow:\s*hidden;', r'\1overflow: clip;', css)

    # Make mobile toggle button explicitly visible
    mobile_btn_fix = """
.mobile-nav__btn span {
  background-color: #1e2a78 !important;
  height: 3px !important;
  border-radius: 2px !important;
}
.mobile-nav__toggler {
  cursor: pointer !important;
}
"""
    if '.mobile-nav__btn span {' in css:
        css = re.sub(r'\.mobile-nav__btn span\s*\{[^}]*\}', mobile_btn_fix, css)
    else:
        css += mobile_btn_fix

    with open(css_file, 'w', encoding='utf-8') as f:
        f.write(css)
    print("Updated easilon.css for sticky headers and mobile toggles!")
