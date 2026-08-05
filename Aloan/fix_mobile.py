import re

with open('index-one-page.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Fix sticky header by fixing page-wrapper overflow
text = text.replace('<div class="page-wrapper">', '<div class="page-wrapper" style="overflow: visible !important;">')

# 2. Make mobile hamburger menu visible and ensure it works
mobile_btn_old = """<div class="mobile-nav__btn mobile-nav__toggler">
                            <span></span>
                            <span></span>
                            <span></span>
                        </div>"""

mobile_btn_new = """<div class="mobile-nav__btn mobile-nav__toggler" style="cursor: pointer; display: flex; flex-direction: column; justify-content: space-around; width: 30px; height: 25px; margin-right: 20px;">
                            <span style="display: block; width: 100%; height: 3px; background-color: #1e2a78; border-radius: 2px;"></span>
                            <span style="display: block; width: 100%; height: 3px; background-color: #1e2a78; border-radius: 2px;"></span>
                            <span style="display: block; width: 100%; height: 3px; background-color: #1e2a78; border-radius: 2px;"></span>
                        </div>"""

text = text.replace(mobile_btn_old, mobile_btn_new)

with open('index-one-page.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Updated index-one-page.html successfully!")
