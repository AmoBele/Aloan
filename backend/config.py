# ============================================================
#  Aloan - Backend Configuration
# ============================================================
#
#  Copy backend/.env.example to backend/.env and fill in your
#  secrets locally, or set these environment variables in your
#  hosting provider (e.g. Render).
#
# ============================================================

import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), '.env'))


class Config:
    # ── Flask ──────────────────────────────────────────────
    SECRET_KEY = os.environ.get('SECRET_KEY') or os.urandom(32).hex()
    DEBUG = os.environ.get('FLASK_DEBUG', 'false').lower() == 'true'

    # ── Gmail SMTP / Email Webhook ─────────────────────────
    MAIL_SERVER = os.environ.get('MAIL_SERVER', 'smtp.gmail.com')
    MAIL_PORT = int(os.environ.get('MAIL_PORT', 587))
    MAIL_USE_TLS = os.environ.get('MAIL_USE_TLS', 'true').lower() == 'true'
    MAIL_USERNAME = os.environ.get('MAIL_USERNAME', '')
    MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD', '')
    MAIL_DEFAULT_SENDER = (
        os.environ.get('MAIL_SENDER_NAME', 'Aloan Student Financial Services'),
        os.environ.get('MAIL_DEFAULT_SENDER_EMAIL') or MAIL_USERNAME,
    )
    EMAIL_WEBHOOK_URL = os.environ.get('EMAIL_WEBHOOK_URL', '')

    # ── Admin notification & portal auth ────────────────────
    ADMIN_EMAIL = os.environ.get('ADMIN_EMAIL', '')
    ADMIN_USERNAME = os.environ.get('ADMIN_USERNAME', '')
    ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', '')
    ADMIN_TOKEN_TTL_SECONDS = int(os.environ.get('ADMIN_TOKEN_TTL_SECONDS', 43200))

    # ── Frontend URL (for CORS / email links) ──────────────
    FRONTEND_URL = os.environ.get('FRONTEND_URL', 'http://localhost:8000')
