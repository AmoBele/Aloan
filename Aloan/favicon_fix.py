import os
import re

html_files = [f for f in os.listdir('.') if f.endswith('.html')]

for file in html_files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    # Replace all favicon-related hrefs with images/w.png
    content = re.sub(r'href="[^"]*apple-touch-icon[^"]*"', 'href="images/w.png"', content)
    content = re.sub(r'href="[^"]*favicon-32x32[^"]*"', 'href="images/w.png"', content)
    content = re.sub(r'href="[^"]*favicon-16x16[^"]*"', 'href="images/w.png"', content)
    content = re.sub(r'href="[^"]*favicon\.ico"', 'href="images/w.png"', content)
    
    # Also clean up the meta description while we're in the head
    old_desc = 'Aloan is a modern Loan &amp; Finance HTML Template. We specially designed this template for quick loans, finance businesses, loan calculators, credit card loans, home loans, car loans, mortgages, financial, banking, and all other loan and finance-related businesses.'
    new_desc = 'Aloan provides fast, reliable student loans to help you focus on your education.'
    content = content.replace(old_desc, new_desc)

    with open(file, 'w', encoding='utf-8') as f:
        f.write(content)

print(f"Updated favicons in {len(html_files)} HTML files!")
