import os
import firebase_admin
from firebase_admin import credentials, firestore

db = None

def init_firebase(app):
    global db
    try:
        # Load credentials from the root of the backend folder
        cred_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'firebase_credentials.json')
        
        if os.path.exists(cred_path):
            if not firebase_admin._apps:
                cred = credentials.Certificate(cred_path)
                firebase_admin.initialize_app(cred)
            db = firestore.client()
            print("[Firebase] Successfully connected to Firestore.")
        else:
            print(f"[Firebase] Warning: serviceAccountKey.json not found at {cred_path}. Database will not work.")
    except Exception as e:
        print(f"[Firebase] Error initializing Firebase: {e}")
