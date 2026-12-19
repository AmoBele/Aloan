"""
Aloan - Loan Application Routes
Handles form submission from the frontend and triggers email sending
"""

from flask import Blueprint, current_app, request, jsonify
from flask_mail import Mail
from datetime import datetime
from services.auth_service import (
    create_admin_token,
    extract_request_token,
    require_admin,
    verify_admin_credentials,
    verify_admin_token,
)
from services.db_service import db

loans_bp = Blueprint('loans', __name__)
mail_instance = None  # Will be set in app.py


def init_mail(mail):
    global mail_instance
    mail_instance = mail


@loans_bp.route('/admin/login', methods=['POST'])
def admin_login():
    """Authenticate admin credentials against server environment configuration."""
    if not current_app.config.get('ADMIN_USERNAME') or not current_app.config.get('ADMIN_PASSWORD'):
        return jsonify({
            'success': False,
            'error': 'Admin authentication is not configured on the server (set ADMIN_USERNAME and ADMIN_PASSWORD).'
        }), 503

    data = request.get_json(silent=True) or {}
    username = str(data.get('username', '')).strip()
    password = str(data.get('password', '')).strip()

    if not verify_admin_credentials(username, password):
        return jsonify({'success': False, 'error': 'Invalid username or password.'}), 401

    token = create_admin_token(username)
    return jsonify({
        'success': True,
        'token': token,
        'username': username,
        'expires_in': current_app.config.get('ADMIN_TOKEN_TTL_SECONDS', 43200)
    }), 200


@loans_bp.route('/admin/verify', methods=['GET'])
@require_admin
def admin_verify():
    """Verify whether the current admin token is still valid."""
    payload = verify_admin_token(extract_request_token())
    return jsonify({'success': True, 'username': payload.get('sub', '')}), 200


@loans_bp.route('/apply', methods=['POST'])
def apply_loan():
    """
    Receives loan application from the frontend form.
    Sends confirmation email to student and notification to admin.
    """
    from services.email_service import send_application_received, generate_loan_id

    try:
        data = request.get_json() or request.form.to_dict()

        # Validate required fields
        required = ['name', 'email', 'loan_type', 'amount']
        missing = [f for f in required if not data.get(f)]
        if missing:
            return jsonify({
                'success': False,
                'error': f'Missing required fields: {", ".join(missing)}'
            }), 400

        # Generate a loan ID
        loan_id = generate_loan_id()
        data['loan_id'] = loan_id
        data['status'] = 'Pending'
        data['created_at'] = datetime.utcnow().isoformat()
        
        # Process and save Base64 files locally to avoid Firebase 1MB size limit
        import os, base64, uuid
        upload_folder = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'uploads')
        os.makedirs(upload_folder, exist_ok=True)
        
        for doc_key in ['doc_id', 'doc_student_card', 'doc_reg', 'doc_bank']:
            if data.get(doc_key) and data[doc_key].startswith('data:'):
                try:
                    header, encoded = data[doc_key].split(",", 1)
                    ext = "png"
                    if "jpeg" in header or "jpg" in header:
                        ext = "jpg"
                    elif "pdf" in header:
                        ext = "pdf"
                    
                    file_data = base64.b64decode(encoded)
                    filename = f"{loan_id}_{doc_key}_{uuid.uuid4().hex[:6]}.{ext}"
                    filepath = os.path.join(upload_folder, filename)
                    
                    with open(filepath, "wb") as f:
                        f.write(file_data)
                    
                    # Replace base64 string with the dynamic server URL
                    data[doc_key] = f"{request.host_url}uploads/{filename}"
                except Exception as e:
                    print(f"[ERROR] processing file {doc_key}: {e}")
                    data[doc_key] = "" # fallback if save fails

        # Save to Firebase
        if db:
            db.collection('loans').document(loan_id).set(data)
        else:
            print("[WARNING] Firebase not connected. Email will be sent but data will not be saved.")

        # Send emails
        send_application_received(mail_instance, data)

        return jsonify({
            'success': True,
            'loan_id': loan_id,
            'message': f'Application submitted! Your Loan ID is {loan_id}. Check your email for confirmation.'
        }), 200

    except Exception as e:
        print(f'[ERROR] apply_loan: {e}')
        return jsonify({
            'success': False,
            'error': f'Failed to submit application: {str(e)}'
        }), 500

@loans_bp.route('/all', methods=['GET'])
@require_admin
def get_all_loans():
    """Admin calls this to fetch all loan applications from Firebase."""
    if not db:
        return jsonify({'success': False, 'error': 'Firebase not connected'}), 500
        
    try:
        loans_ref = db.collection('loans')
        docs = loans_ref.stream()
        
        loans = []
        for doc in docs:
            loans.append(doc.to_dict())
            
        return jsonify({'success': True, 'loans': loans}), 200
    except Exception as e:
        print(f'[ERROR] get_all_loans: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500


@loans_bp.route('/notify/approved', methods=['POST'])
@require_admin
def notify_approved():
    """Admin calls this to send approval email to student."""
    from services.email_service import send_loan_approved
    try:
        data = request.get_json()
        
        # Update Firebase
        loan_id = data.get('loan_id')
        if db and loan_id:
            db.collection('loans').document(loan_id).update({'status': 'Approved'})
            
        send_loan_approved(mail_instance, data)
        return jsonify({'success': True, 'message': 'Approval email sent'}), 200
    except Exception as e:
        print(f'[ERROR] notify_approved: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500


@loans_bp.route('/notify/rejected', methods=['POST'])
@require_admin
def notify_rejected():
    """Admin calls this to send rejection email to student."""
    from services.email_service import send_loan_rejected
    try:
        data = request.get_json()
        
        # Update Firebase
        loan_id = data.get('loan_id')
        if db and loan_id:
            db.collection('loans').document(loan_id).update({'status': 'Rejected'})
            
        send_loan_rejected(mail_instance, data)
        return jsonify({'success': True, 'message': 'Rejection email sent'}), 200
    except Exception as e:
        print(f'[ERROR] notify_rejected: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500


@loans_bp.route('/notify/reminder', methods=['POST'])
@require_admin
def notify_reminder():
    """Admin calls this to send payment reminder email."""
    from services.email_service import send_payment_reminder
    try:
        data = request.get_json()
        send_payment_reminder(mail_instance, data)
        return jsonify({'success': True, 'message': 'Reminder email sent'}), 200
    except Exception as e:
        print(f'[ERROR] notify_reminder: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500


@loans_bp.route('/test-email', methods=['GET'])
@require_admin
def test_email():
    """Quick test route to verify email config is working."""
    import os
    from flask import current_app
    from services.email_service import send_application_received
    recipient = request.args.get('email') or current_app.config.get('ADMIN_EMAIL') or os.environ.get('TEST_EMAIL')
    if not recipient:
        return jsonify({
            'success': False,
            'error': 'Provide ?email=... or set ADMIN_EMAIL / TEST_EMAIL in environment.'
        }), 400
    try:
        test_data = {
            'name': 'Test Student',
            'email': recipient,
            'student_number': 'U22000001',
            'loan_type': 'Study Essentials',
            'amount': '1500.00',
            'phone': '079 088 6339'
        }
        loan_id = send_application_received(mail_instance, test_data)
        return jsonify({'success': True, 'message': f'Test email sent! Loan ID: {loan_id}'}), 200
    except Exception as e:
        return jsonify({'success': False, 'error': str(e)}), 500

@loans_bp.route('/payments', methods=['POST'])
@require_admin
def record_payment():
    """Admin calls this to record a new payment."""
    try:
        data = request.get_json()
        
        # Save to Firebase
        if db:
            payment_id = data.get('id') or f"PAY-{datetime.utcnow().strftime('%H%M%S')}"
            data['id'] = payment_id
            db.collection('payments').document(payment_id).set(data)
            
            # Send thank you email to student
            try:
                loan_id_val = data.get('loanId') or data.get('loan_id')
                if loan_id_val:
                    loan_ref = db.collection('loans').document(loan_id_val).get()
                    if loan_ref.exists:
                        loan_data = loan_ref.to_dict()
                        student_email = loan_data.get('email')
                        student_name = loan_data.get('name')
                        
                        if student_email:
                            from services.email_service import send_payment_received
                            global mail_instance
                            
                            if mail_instance:
                                email_data = {
                                    'name': student_name or data.get('student', 'Student') or data.get('borrower', 'Student'),
                                    'email': student_email,
                                    'loan_id': loan_id_val,
                                    'amount': data.get('amount')
                                }
                                send_payment_received(mail_instance, email_data)
            except Exception as email_err:
                print(f'[ERROR] Failed to send payment receipt email: {email_err}')

            return jsonify({'success': True, 'message': 'Payment recorded successfully', 'payment': data}), 200
        else:
            return jsonify({'success': False, 'error': 'Firebase not connected'}), 500
    except Exception as e:
        print(f'[ERROR] record_payment: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500

@loans_bp.route('/payments', methods=['GET'])
@require_admin
def get_all_payments():
    """Admin calls this to fetch all payments from Firebase."""
    if not db:
        return jsonify({'success': False, 'error': 'Firebase not connected'}), 500
    try:
        docs = db.collection('payments').stream()
        payments = [doc.to_dict() for doc in docs]
        return jsonify({'success': True, 'payments': payments}), 200
    except Exception as e:
        print(f'[ERROR] get_all_payments: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500

@loans_bp.route('/track/<loan_id>', methods=['GET'])
def track_loan(loan_id):
    """Fetches a specific loan's public status summary by its ID without exposing PII."""
    if not db:
        return jsonify({'success': False, 'error': 'Firebase not connected'}), 500
    try:
        doc = db.collection('loans').document(loan_id).get()
        if doc.exists:
            raw = doc.to_dict() or {}
            return jsonify({
                'success': True,
                'loan': {
                    'loan_id': raw.get('loan_id', loan_id),
                    'status': raw.get('status', 'Pending'),
                    'loan_type': raw.get('loan_type', ''),
                    'created_at': raw.get('created_at', ''),
                }
            }), 200
        else:
            return jsonify({'success': False, 'error': 'Application not found'}), 404
    except Exception as e:
        print(f'[ERROR] track_loan: {e}')
        return jsonify({'success': False, 'error': str(e)}), 500
