import re

with open('index-one-page.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Remove topbar
text = re.sub(r'<div class="topbar">.*?</div><!-- /\.topbar -->\s*', '', text, flags=re.DOTALL)

# 2. Add inline sticky styles to main header
old_header = '<header class="main-header main-header--one sticky-header sticky-header--normal">'
new_header = '<header class="main-header main-header--one sticky-header sticky-header--normal" style="position: sticky; top: 0; z-index: 1000; background: #ffffff; width: 100%; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">'
text = text.replace(old_header, new_header)

# 3. Add Admin to nav menu
admin_link = """<li><a href="contact.html">Contact</a></li>
                            <li>
                                <a href="admin.html" style="color: var(--easilon-base, #00c5d4); font-weight: bold;">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width: 14px; height: 14px; margin-right: 4px; position: relative; top: -2px;">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                                        <circle cx="12" cy="7" r="4"></circle>
                                    </svg>Admin
                                </a>
                            </li>"""
text = text.replace('<li><a href="contact.html">Contact</a></li>', admin_link)

with open('index-one-page.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Updated index-one-page.html successfully!")
