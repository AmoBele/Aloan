"""
Aloan - Email Service
Handles sending all emails using Flask-Mail + Gmail SMTP
"""

import os
from datetime import datetime, timedelta
from flask import render_template, current_app
from flask_mail import Message
import random
import threading
import json
import urllib.request

def send_async_email(app, msg):
    """Deliver email via configured webhook URL or fall back to Flask-Mail SMTP."""
    with app.app_context():
        try:
            webhook_url = current_app.config.get('EMAIL_WEBHOOK_URL') or os.environ.get('EMAIL_WEBHOOK_URL', '')
            if webhook_url:
                payload = {
                    "to": msg.recipients[0],
                    "subject": msg.subject,
                    "html": msg.html
                }
                req = urllib.request.Request(
                    webhook_url,
                    data=json.dumps(payload).encode('utf-8'),
                    headers={'Content-Type': 'application/json'}
                )
                with urllib.request.urlopen(req) as response:
                    result = response.read().decode('utf-8')
                    print(f"[EMAIL SUCCESS] {result}")
                return

            if current_app.config.get('MAIL_USERNAME') and current_app.config.get('MAIL_PASSWORD'):
                from app import mail
                mail.send(msg)
                print(f"[EMAIL SUCCESS] Sent via SMTP to {msg.recipients}")
            else:
                print("[EMAIL WARNING] Neither EMAIL_WEBHOOK_URL nor MAIL_USERNAME/MAIL_PASSWORD is configured.")
        except Exception as e:
            print(f"[EMAIL ERROR] {e}")

def generate_loan_id():
    """Generate a unique loan ID like ALN-2026-0001"""
    year = datetime.now().year
    number = random.randint(1000, 9999)
    return f"ALN-{year}-{number}"


def send_application_received(mail, student_data):
    """
    Send confirmation email to student when application is submitted.
    Also sends a notification copy to the admin.

    student_data = {
        'name': 'John Doe',
        'email': 'john@example.com',
        'student_number': 'U22012345',
        'loan_type': 'Study Essentials',
        'amount': '2500',
        'loan_id': 'ALN-2026-1234'
    }
    """
    loan_id = student_data.get('loan_id') or generate_loan_id()
    app = current_app._get_current_object()

    # ── Email to student ──────────────────────────────
    student_html = render_template(
        'loan_received.html',
        student_name=student_data['name'],
        student_number=student_data.get('student_number', 'N/A'),
        loan_type=student_data.get('loan_type', 'General'),
        amount=student_data.get('amount', '0.00'),
        loan_id=loan_id
    )

    student_msg = Message(
        subject=f'Aloan - Loan Application Received | {loan_id}',
        recipients=[student_data['email']],
        html=student_html
    )
    threading.Thread(target=send_async_email, args=(app, student_msg)).start()

    # ── Admin notification ────────────────────────────
    admin_email = current_app.config.get('ADMIN_EMAIL') or os.environ.get('ADMIN_EMAIL', '')
    frontend_url = (current_app.config.get('FRONTEND_URL') or os.environ.get('FRONTEND_URL', 'http://localhost:8000')).rstrip('/')
    if admin_email:
        admin_msg = Message(
            subject=f'[NEW APPLICATION] {loan_id} - {student_data["name"]}',
            recipients=[admin_email],
            html=f"""
        <h2>New Loan Application Received</h2>
        <table style="border-collapse:collapse;width:100%;">
            <tr><td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;">Loan ID</td>
                <td style="padding:8px;border:1px solid #e2e8f0;">{loan_id}</td></tr>
            <tr><td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;">Student Name</td>
                <td style="padding:8px;border:1px solid #e2e8f0;">{student_data['name']}</td></tr>
            <tr><td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;">Student Number</td>
                <td style="padding:8px;border:1px solid #e2e8f0;">{student_data.get('student_number', 'N/A')}</td></tr>
            <tr><td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;">Email</td>
                <td style="padding:8px;border:1px solid #e2e8f0;">{student_data['email']}</td></tr>
            <tr><td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;">Phone</td>
                <td style="padding:8px;border:1px solid #e2e8f0;">{student_data.get('phone', 'N/A')}</td></tr>
            <tr><td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;">Loan Type</td>
                <td style="padding:8px;border:1px solid #e2e8f0;">{student_data.get('loan_type', 'N/A')}</td></tr>
            <tr><td style="padding:8px;border:1px solid #e2e8f0;font-weight:600;">Amount Requested</td>
                <td style="padding:8px;border:1px solid #e2e8f0;font-size:18px;font-weight:700;color:#1e2a78;">
                    R {student_data.get('amount', '0')}</td></tr>
        </table>
        <br>
        <p>Use your Loan ID to track the status of your application anytime through the <a href="{frontend_url}/track-loan.html">Track Loan</a> page on the Aloan website.</p>
        """
        )
        threading.Thread(target=send_async_email, args=(app, admin_msg)).start()
    else:
        print("[EMAIL WARNING] ADMIN_EMAIL is not configured; skipping admin notification.")

    return loan_id


def send_loan_approved(mail, student_data):
    """
    Send approval email to student.

    student_data = {
        'name': 'John Doe',
        'email': 'john@example.com',
        'loan_id': 'ALN-2026-1234',
        'amount': '2500',
        'approved_date': '2026-08-04',   # optional, defaults to today
        'due_date': '2026-09-03'         # optional, defaults to +30 days
    }
    """
    approved_date = student_data.get('approved_date') or datetime.now().strftime('%d %B %Y')
    due_date = student_data.get('due_date') or (datetime.now() + timedelta(days=30)).strftime('%d %B %Y')

    student_html = render_template(
        'loan_approved.html',
        student_name=student_data['name'],
        loan_id=student_data['loan_id'],
        amount=student_data['amount'],
        approved_date=approved_date,
        due_date=due_date
    )

    msg = Message(
        subject=f'Aloan - Your Loan Has Been Approved! | {student_data["loan_id"]}',
        recipients=[student_data['email']],
        html=student_html
    )
    app = current_app._get_current_object()
    threading.Thread(target=send_async_email, args=(app, msg)).start()


def send_loan_rejected(mail, student_data):
    """
    Send rejection email to student.

    student_data = {
        'name': 'John Doe',
        'email': 'john@example.com',
        'loan_id': 'ALN-2026-1234',
        'reason': 'Insufficient documentation'  # optional
    }
    """
    student_html = render_template(
        'loan_rejected.html',
        student_name=student_data['name'],
        loan_id=student_data['loan_id'],
        reason=student_data.get('reason', '')
    )

    msg = Message(
        subject=f'Aloan - Application Update | {student_data["loan_id"]}',
        recipients=[student_data['email']],
        html=student_html
    )
    app = current_app._get_current_object()
    threading.Thread(target=send_async_email, args=(app, msg)).start()


def send_payment_reminder(mail, student_data):
    """Send a repayment reminder to a student."""
    msg = Message(
        subject=f'Aloan - Repayment Reminder | {student_data["loan_id"]}',
        recipients=[student_data['email']],
        html=f"""
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
            <div style="background:#1e2a78;padding:30px;text-align:center;">
                <h1 style="color:#fff;margin:0;">ALOAN</h1>
                <p style="color:#00c5d4;margin:4px 0 0;font-size:12px;letter-spacing:2px;">STUDENT FINANCIAL SERVICES</p>
            </div>
            <div style="background:#f59e0b;padding:14px;text-align:center;">
                <p style="color:#fff;margin:0;font-weight:700;">Repayment Reminder</p>
            </div>
            <div style="padding:36px;background:#fff;">
                <p>Dear <strong>{student_data['name']}</strong>,</p>
                <p style="color:#64748b;line-height:1.7;">
                    This is a friendly reminder that your loan repayment of 
                    <strong style="color:#1e2a78;">R {student_data['amount']}</strong> for loan 
                    <strong>{student_data['loan_id']}</strong> is due on 
                    <strong style="color:#ef4444;">{student_data['due_date']}</strong>.
                </p>
                <p style="color:#64748b;line-height:1.7;">
                    Please ensure payment is made on time to avoid any additional administrative action.
                </p>
                <p style="color:#64748b;">Contact us: <a href="mailto:support@aloan.co.za">support@aloan.co.za</a> | 079 088 6339</p>
                <p>Kind regards,<br><strong>Aloan Student Financial Services</strong></p>
            </div>
            <div style="background:#0f172a;padding:20px;text-align:center;">
                <p style="color:#94a3b8;font-size:12px;margin:0;">www.aloan.co.za | support@aloan.co.za | 079 088 6339</p>
            </div>
        </div>
        """
    )
    app = current_app._get_current_object()
    threading.Thread(target=send_async_email, args=(app, msg)).start()

def send_payment_received(mail, student_data):
    """Send a payment receipt and thank you to the student."""
    msg = Message(
        subject=f'Aloan - Payment Received | {student_data["loan_id"]}',
        recipients=[student_data['email']],
        html=f"""
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;">
            <div style="background:#1e2a78;padding:30px;text-align:center;">
                <h1 style="color:#fff;margin:0;">ALOAN</h1>
                <p style="color:#00c5d4;margin:4px 0 0;font-size:12px;letter-spacing:2px;">STUDENT FINANCIAL SERVICES</p>
            </div>
            <div style="background:#10b981;padding:14px;text-align:center;">
                <p style="color:#fff;margin:0;font-weight:700;">Payment Received</p>
            </div>
            <div style="padding:36px;background:#fff;">
                <p>Dear <strong>{student_data['name']}</strong>,</p>
                <p style="color:#64748b;line-height:1.7;">
                    Thank you! We have successfully received your payment of 
                    <strong style="color:#10b981;">R {student_data['amount']}</strong> towards your loan 
                    <strong>{student_data['loan_id']}</strong>.
                </p>
                <p style="color:#64748b;line-height:1.7;">
                    We really appreciate your prompt payment. We would love to see you again—feel free to apply for another loan anytime you need it!
                </p>
                <p style="color:#64748b;">Contact us: <a href="mailto:support@aloan.co.za">support@aloan.co.za</a> | 079 088 6339</p>
                <p>Kind regards,<br><strong>Aloan Student Financial Services</strong></p>
            </div>
            <div style="background:#0f172a;padding:20px;text-align:center;">
                <p style="color:#94a3b8;font-size:12px;margin:0;">www.aloan.co.za | support@aloan.co.za | 079 088 6339</p>
            </div>
        </div>
        """
    )
    app = current_app._get_current_object()
    threading.Thread(target=send_async_email, args=(app, msg)).start()
