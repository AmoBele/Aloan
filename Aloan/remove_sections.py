import re

with open('index.html', 'r', encoding='utf-8') as f:
    content = f.read()

# Remove the About section
content = re.sub(r'<section class="about-one section-space" id="about">.*?</section><!-- /.about-one -->', '', content, flags=re.DOTALL)
# Just in case the end comment is different:
content = re.sub(r'<section class="about-one.*?</section><!-- /.*?about-one.*?-->', '', content, flags=re.DOTALL)
# A safer way using regex to match the exact tags:
# It's better to just use a script that counts tags or use bs4. Let's try bs4 first.
