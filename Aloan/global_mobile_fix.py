import os
import re

html_files = [f for f in os.listdir('.') if f.endswith('.html') and f not in ('admin.html', 'login.html')]

admin_li_pattern = r'\s*<li>\s*<a href="admin\.html"[^>]*>.*?Admin\s*</a>\s*</li>'
mobile_btn_pattern = r'<div class="mobile-nav__btn mobile-nav__toggler"[^>]*>.*?</div><!-- /\.mobile-nav__toggler -->'
mobile_btn_alt_pattern = r'<div class="mobile-nav__btn mobile-nav__toggler"[^>]*>.*?</div>\s*<!-- /\.mobile-nav__toggler -->'
mobile_btn_no_comment = r'<div class="mobile-nav__btn mobile-nav__toggler"[^>]*>(\s*<span[^>]*>.*?</span>\s*)*</div>'

fixed_mobile_btn = """<div class="mobile-nav__btn mobile-nav__toggler" style="cursor: pointer; flex-direction: column; justify-content: space-around; width: 30px; height: 25px; margin-right: 20px;">
                            <span style="display: block; width: 100%; height: 3px; background-color: #1e2a78; border-radius: 2px;"></span>
                            <span style="display: block; width: 100%; height: 3px; background-color: #1e2a78; border-radius: 2px;"></span>
                            <span style="display: block; width: 100%; height: 3px; background-color: #1e2a78; border-radius: 2px;"></span>
                        </div>"""

for file in html_files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()
    original_content = content

    # 1. Remove duplicate Admin links (keep only one)
    # Find all Admin links
    matches = re.finditer(admin_li_pattern, content, flags=re.DOTALL)
    match_list = list(matches)
    if len(match_list) > 1:
        # If more than 1, replace all but the first one with empty string
        # To do this safely, we reverse iterate and remove the extras
        for i in range(len(match_list) - 1, 0, -1):
            m = match_list[i]
            content = content[:m.start()] + content[m.end():]

    # 2. Fix the mobile toggler button globally
    # First try replacing with the comment
    if 'mobile-nav__toggler' in content:
        # Clean up any existing mobile toggler and replace with our styled one
        # Let's use a simpler regex that just finds the div and its inner spans
        content = re.sub(r'<div class="mobile-nav__btn mobile-nav__toggler"[^>]*>.*?</div>', fixed_mobile_btn, content, flags=re.DOTALL)

    if content != original_content:
        with open(file, 'w', encoding='utf-8') as f:
            f.write(content)

print(f"Global fixes applied for mobile menu button and duplicate Admin links!")
