import re

with open('admin.html', 'r', encoding='utf-8') as f:
    text = f.read()

# Remove 'Back to Website'
text = text.replace('<a href="index-one-page.html">  Back to Website</a>', '')

# Add onclick to Logout button
text = text.replace('<button class="btn btn-outline">Logout</button>', 
                    '<button class="btn btn-outline" onclick="logoutAdmin()">Logout</button>')

# Add Auth logic to head
auth_script = """
    <script>
        if (localStorage.getItem('aloan_admin_auth') !== 'true') {
            window.location.href = 'login.html';
        }
        function logoutAdmin() {
            localStorage.removeItem('aloan_admin_auth');
            window.location.href = 'index-one-page.html';
        }
    </script>
"""

# Inject before closing head tag
text = text.replace('</head>', auth_script + '\n</head>')

with open('admin.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("admin.html updated successfully!")
