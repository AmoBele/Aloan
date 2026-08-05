import os
import re

html_files = [f for f in os.listdir('.') if f.endswith('.html') and f not in ('admin.html', 'login.html')]

admin_link = """<li><a href="contact.html">Contact</a></li>
                            <li>
                                <a href="admin.html" style="color: var(--easilon-base, #00c5d4); font-weight: bold;">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px; margin-right: 4px; position: relative; top: -2px;">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                        <circle cx="12" cy="7" r="4"></circle>
                                    </svg>Admin
                                </a>
                            </li>"""

updated_count = 0

for file in html_files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    # 1. Remove topbar completely
    content = re.sub(r'<div class="topbar">.*?</div><!-- /\.topbar -->\s*', '', content, flags=re.DOTALL)

    # 2. Add inline sticky styles to main header
    # Some pages might have 'main-header--one', 'main-header--two', etc.
    # We find `<header class="main-header... ">` or similar and inject the style if not already there
    if 'style="position: sticky;' not in content:
        content = re.sub(
            r'(<header class="main-header[^"]*")',
            r'\1 style="position: sticky; top: 0; z-index: 1000; background: #ffffff; width: 100%; box-shadow: 0 4px 10px rgba(0,0,0,0.05);"',
            content
        )

    # 3. Add Admin to nav menu, but only if it's not already there
    if 'Admin</a>' not in content and '<li><a href="contact.html">Contact</a></li>' in content:
        content = content.replace('<li><a href="contact.html">Contact</a></li>', admin_link)
        
    # 4. Also fix the `.page-wrapper` overflow globally in the HTML just in case
    content = content.replace('<div class="page-wrapper">', '<div class="page-wrapper" style="overflow: visible !important;">')
    
    # 5. Fix mobile toggler to not have display: flex inline (in case we messed it up somewhere)
    content = content.replace('style="cursor: pointer; display: flex;', 'style="cursor: pointer;')

    if content != original_content:
        with open(file, 'w', encoding='utf-8') as f:
            f.write(content)
        updated_count += 1

print(f"Successfully updated nav/header in {updated_count} HTML files!")
