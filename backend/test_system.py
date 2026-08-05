import requests
import json
import time

BASE_URL = 'http://localhost:5000/api/loans'

print("========================================")
print("1. Submitting a new loan application...")
print("========================================")

test_data = {
    'firstName': 'System',
    'lastName': 'Tester',
    'email': 'dionamu22@gmail.com',
    'phone': '079 088 6339',
    'loanType': 'Emergency Relief',
    'amountRequested': '2500.00',
    'idNumber': '9901015000000'
}

response = requests.post(f'{BASE_URL}/apply', json={
    'name': f"{test_data['firstName']} {test_data['lastName']}",
    'email': test_data['email'],
    'phone': test_data['phone'],
    'loan_type': test_data['loanType'],
    'amount': test_data['amountRequested'],
    'student_number': test_data['idNumber']
})

result = response.json()
print("Response:", json.dumps(result, indent=2))

if not result.get('success'):
    print("Failed to submit!")
    exit(1)

loan_id = result['loan_id']
print(f"\n=> Successfully got Loan ID: {loan_id}")
time.sleep(2)

print("\n========================================")
print("2. Fetching all loans for Admin Portal...")
print("========================================")

response = requests.get(f'{BASE_URL}/all')
result = response.json()
print(f"Fetched {len(result.get('loans', []))} loans from Firebase.")

found = False
for loan in result.get('loans', []):
    if loan.get('loan_id') == loan_id:
        found = True
        print(f"=> Found our new loan in Firebase: {loan['name']} - {loan['status']}")
        
if not found:
    print("ERROR: Did not find the submitted loan in Firebase!")
    exit(1)

time.sleep(2)

print("\n========================================")
print("3. Admin Approving the loan...")
print("========================================")

response = requests.post(f'{BASE_URL}/notify/approved', json={
    'loan_id': loan_id,
    'name': f"{test_data['firstName']} {test_data['lastName']}",
    'email': test_data['email'],
    'amount': test_data['amountRequested']
})

result = response.json()
print("Response:", json.dumps(result, indent=2))

if result.get('success'):
    print("\n=> SYSTEM TEST PASSED! Loan submitted to Firebase, fetched by admin, and approved successfully.")
else:
    print("\n=> SYSTEM TEST FAILED at approval.")
