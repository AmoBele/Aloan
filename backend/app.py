"""
Aloan - Flask Application Entry Point
Run this file to start the backend email server.

Usage:
    python app.py

The server runs on http://localhost:5000
Your frontend (http://localhost:8000) sends form data here.
"""

import sys
import os

# Make sure local modules are importable
sys.path.insert(0, os.path.dirname(__file__))

from flask import Flask, jsonify
from flask_mail import Mail
from flask_cors import CORS
from config import Config
from services.auth_service import require_admin

# ── Create app ─────────────────────────────────────────────
app = Flask(__name__, template_folder='templates')
app.config.from_object(Config)

# ── Configure Database (Firebase) ──────────────────────────
from services.db_service import init_firebase
init_firebase(app)

# ── Allow requests from the frontend (localhost:8000 & Netlify) ──────
CORS(app, resources={r"/*": {"origins": "*"}})

# ── Set up Flask-Mail ──────────────────────────────────────
mail = Mail(app)

# ── Register routes ────────────────────────────────────────
from routes.loans import loans_bp, init_mail
init_mail(mail)
app.register_blueprint(loans_bp, url_prefix='/api/loans')

# ── Health check ───────────────────────────────────────────
@app.route('/')
def health():
    return jsonify({
        'status': 'running',
        'service': 'Aloan Backend',
        'version': '1.0',
        'endpoints': {
            'submit_application': 'POST /api/loans/apply',
            'notify_approved':    'POST /api/loans/notify/approved',
            'notify_rejected':    'POST /api/loans/notify/rejected',
            'notify_reminder':    'POST /api/loans/notify/reminder',
            'test_email':         'GET  /api/loans/test-email'
        }
    })

# ── Serve Uploads (Admin only) ─────────────────────────────
@app.route('/uploads/<path:filename>')
@require_admin
def serve_uploads(filename):
    from flask import send_from_directory
    upload_folder = os.path.join(os.path.dirname(__file__), 'uploads')
    return send_from_directory(upload_folder, filename)


# ── Run ────────────────────────────────────────────────────
if __name__ == '__main__':
    print('\n' + '='*55)
    print('  Aloan Backend Server')
    print('  Running on: http://localhost:5000')
    print('  Test email: http://localhost:5000/api/loans/test-email')
    print('='*55 + '\n')
    app.run(debug=app.config.get('DEBUG', False), port=int(os.environ.get('PORT', 5000)))
