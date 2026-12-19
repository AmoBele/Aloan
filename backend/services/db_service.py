import json
import os
import firebase_admin
from firebase_admin import credentials, firestore

db = None


def load_firebase_credential():
    """Load Firebase service account credentials from env JSON or a local key file."""
    cred_json = os.environ.get('FIREBASE_CREDENTIALS_JSON', '').strip()
    if cred_json:
        return credentials.Certificate(json.loads(cred_json))

    backend_dir = os.path.dirname(os.path.dirname(__file__))
    cred_path = (
        os.environ.get('FIREBASE_CREDENTIALS_PATH')
        or os.environ.get('GOOGLE_APPLICATION_CREDENTIALS')
        or os.path.join(backend_dir, 'firebase_credentials.json')
    )
    if cred_path:
        if not os.path.isabs(cred_path) and not os.path.exists(cred_path):
            cred_path = os.path.join(backend_dir, cred_path)
        if os.path.exists(cred_path):
            return credentials.Certificate(cred_path)

    return None


def init_firebase(app):
    """Initialize the Firestore client if Firebase credentials are available."""
    global db
    try:
        cred = load_firebase_credential()
        if cred is not None:
            if not firebase_admin._apps:
                firebase_admin.initialize_app(cred)
            db = firestore.client()
            print("[Firebase] Successfully connected to Firestore.")
        else:
            print(
                "[Firebase] Warning: No credentials configured. Set FIREBASE_CREDENTIALS_JSON "
                "or GOOGLE_APPLICATION_CREDENTIALS (or place firebase_credentials.json locally)."
            )
    except Exception as e:
        print(f"[Firebase] Error initializing Firebase: {e}")
