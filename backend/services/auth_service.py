"""
Aloan - Admin Authentication Service
Generates and verifies signed admin tokens using Flask's SECRET_KEY.
"""

from functools import wraps
import hmac
from flask import current_app, jsonify, request
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer


def _get_serializer():
    return URLSafeTimedSerializer(current_app.config['SECRET_KEY'], salt='aloan-admin-auth')


def verify_admin_credentials(username: str, password: str) -> bool:
    """Verify username and password against configured environment credentials."""
    expected_user = current_app.config.get('ADMIN_USERNAME', '')
    expected_pass = current_app.config.get('ADMIN_PASSWORD', '')
    if not expected_user or not expected_pass:
        return False
    return (
        hmac.compare_digest(username or '', expected_user)
        and hmac.compare_digest(password or '', expected_pass)
    )


def create_admin_token(username: str) -> str:
    """Create a signed, time-limited admin token."""
    return _get_serializer().dumps({'sub': username, 'role': 'admin'})


def verify_admin_token(token: str):
    """Return token payload dict if valid and unexpired, else None."""
    if not token:
        return None
    max_age = current_app.config.get('ADMIN_TOKEN_TTL_SECONDS', 43200)
    try:
        payload = _get_serializer().loads(token, max_age=max_age)
        if isinstance(payload, dict) and payload.get('role') == 'admin':
            return payload
    except (BadSignature, SignatureExpired):
        return None
    return None


def extract_request_token() -> str:
    """Extract Bearer token from Authorization header or ?token= query parameter."""
    auth_header = request.headers.get('Authorization', '')
    if auth_header.lower().startswith('bearer '):
        return auth_header[7:].strip()
    return request.args.get('token', '').strip()


def require_admin(fn):
    """Protect admin endpoints with signed token verification."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = extract_request_token()
        payload = verify_admin_token(token)
        if not payload:
            return jsonify({'success': False, 'error': 'Unauthorized: valid admin login required.'}), 401
        return fn(*args, **kwargs)

    return wrapper
