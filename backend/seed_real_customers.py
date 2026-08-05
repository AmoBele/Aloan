import os
import sys
from datetime import datetime
import firebase_admin
from firebase_admin import credentials, firestore

# Initialize Firebase exactly like the backend
cred = credentials.Certificate('firebase_credentials.json')
firebase_admin.initialize_app(cred)
db = firestore.client()

def wipe_collection(collection_name):
    docs = db.collection(collection_name).stream()
    count = 0
    for doc in docs:
        doc.reference.delete()
        count += 1
    print(f"Deleted {count} documents from {collection_name} collection.")

def seed_customers():
    # Real customers
    customers = [
        {"name": "Mr Ralebona", "amount": 150, "return_date": "2026-08-15"},
        {"name": "Mr Maanda Innocent Singo", "amount": 100, "return_date": "2026-08-15"},
        {"name": "Mr Nekhumbe Lufuno", "amount": 300, "return_date": "2026-09-01"},
        {"name": "Ndou Mukonazwothe", "amount": 150, "return_date": "2026-08-15"},
        {"name": "Ndou Mukonazwothe (Again)", "amount": 50, "return_date": "2026-08-15"},
        {"name": "Mushe Moses Ravele", "amount": 200, "return_date": "2026-08-15"},
        {"name": "Ravele Muano", "amount": 100, "return_date": "2026-08-15"}
    ]
    
    print("Seeding real customers...")
    for i, cust in enumerate(customers):
        # Generate Loan ID
        loan_id = f"ALN-2026-{1000 + i}"
        
        # We assume they all just applied recently, maybe a few days ago.
        # But we don't care exactly, we just need created_at to be valid.
        created_at = datetime.utcnow().isoformat() + "Z"
        
        doc_data = {
            "loan_id": loan_id,
            "name": cust['name'],
            "email": cust['name'].replace(' ', '').lower() + "@example.com",  # Dummy email
            "phone": "079 000 0000", # Dummy phone
            "loan_type": "Personal Loan",
            "amount": str(cust['amount']),
            "created_at": created_at,
            "status": "Approved", # Make them approved so they show up in Active Loans
            "due_date": cust['return_date'] # NEW FIELD
        }
        
        db.collection('loans').document(loan_id).set(doc_data)
        print(f"Inserted: {loan_id} -> {cust['name']}")

if __name__ == '__main__':
    wipe_collection('loans')
    wipe_collection('payments')
    seed_customers()
    print("Database successfully wiped and seeded!")
