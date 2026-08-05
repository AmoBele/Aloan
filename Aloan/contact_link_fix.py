import os
import re

html_files = [f for f in os.listdir('.') if f.endswith('.html') and f not in ('admin.html', 'login.html')]

updated_count = 0

for file in html_files:
    with open(file, 'r', encoding='utf-8') as f:
        content = f.read()

    original_content = content

    # Replace contact.html with index-one-page.html#contact in the nav bar
    content = content.replace('href="contact.html">Contact</a>', 'href="index-one-page.html#contact">Contact</a>')
    
    # Just to cover if there are any other places pointing to contact.html that should point to the section
    # Actually, just replacing 'contact.html' might be fine but it might break other things if they specifically wanted contact.html.
    # The user said "when i press contact it should take me here on this section". So the main menu is the target.

    if content != original_content:
        with open(file, 'w', encoding='utf-8') as f:
            f.write(content)
        updated_count += 1

print(f"Successfully updated Contact link in {updated_count} HTML files!")
