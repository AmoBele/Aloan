import http.server
import socketserver
import os

PORT = 8000

class CustomHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path):
        # Default behavior gets the actual path
        actual_path = super().translate_path(path)
        
        # If the path doesn't exist, and it doesn't have an extension, try adding .html
        if not os.path.exists(actual_path) and not os.path.splitext(actual_path)[1]:
            html_path = actual_path + '.html'
            if os.path.exists(html_path):
                return html_path
                
        return actual_path

Handler = CustomHTTPRequestHandler

with socketserver.TCPServer(("", PORT), Handler) as httpd:
    print("Serving at port", PORT)
    print("Automatically resolving .html extensions!")
    httpd.serve_forever()
