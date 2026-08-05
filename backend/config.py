# ============================================================
#  Aloan - Backend Configuration
# ============================================================
#
#  SETUP INSTRUCTIONS:
#  1. Go to your Google Account → Security → 2-Step Verification (enable it)
#  2. Then go to: Google Account → Security → App Passwords
#  3. Select app: "Mail", device: "Windows Computer"
#  4. Copy the 16-character password Google gives you
#  5. Paste it into MAIL_PASSWORD below (remove spaces)
#
# ============================================================

class Config:
    # ── Flask ──────────────────────────────────────────────
    SECRET_KEY = ''
    DEBUG = True

    # ── Gmail SMTP ─────────────────────────────────────────
    MAIL_SERVER   = 'smtp.gmail.com'
    MAIL_PORT     = 587
    MAIL_USE_TLS  = True
    MAIL_USERNAME = 'dionamu22@gmail.com'   # Your Gmail address
    MAIL_PASSWORD = ''  # Your App Password (paste here, keep spaces or remove)
    MAIL_DEFAULT_SENDER = ('Aloan Student Financial Services', 'dionamu22@gmail.com')

    # ── Admin notification email ────────────────────────────
    ADMIN_EMAIL = 'dionamu22@gmail.com'     # Admin receives a copy of every application

    # ── Frontend URL (for CORS) ─────────────────────────────
    FRONTEND_URL = 'http://localhost:8000'
