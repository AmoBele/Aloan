import re
import os

with open('admin.html', 'r', encoding='utf-8') as f:
    text = f.read()

# 1. Update the sidebar navigation
nav_menu_html = """        <div class="nav-menu">
            <div class="nav-item active" onclick="showSection('dashboard')">Dashboard</div>
            <div class="nav-item" style="padding-left: 24px; font-size: 0.8rem; color: var(--text-light); text-transform: uppercase; cursor: default;">Customers</div>
            <div class="nav-item" onclick="showSection('customers')">All Customers</div>
            <div class="nav-item" onclick="showSection('add-customer')">Add Customer</div>
            <div class="nav-item" style="padding-left: 24px; font-size: 0.8rem; color: var(--text-light); text-transform: uppercase; cursor: default; margin-top:10px;">Operations</div>
            <div class="nav-item" onclick="showSection('applications')">Loan Applications</div>
            <div class="nav-item" onclick="showSection('verification')">Document Verification</div>
            <div class="nav-item" onclick="showSection('loans')">Active Loans</div>
            <div class="nav-item" onclick="showSection('payments')">Payments</div>
            <div class="nav-item" onclick="showSection('repayment')">Overdue Loans</div>
            <div class="nav-item" style="padding-left: 24px; font-size: 0.8rem; color: var(--text-light); text-transform: uppercase; cursor: default; margin-top:10px;">Management</div>
            <div class="nav-item" onclick="showSection('reports')">Reports</div>
            <div class="nav-item" onclick="showSection('notifications')">Notifications</div>
            <div class="nav-item" onclick="showSection('settings')">Settings</div>
            <div class="nav-item" onclick="showSection('profile')">Profile</div>
        </div>"""

text = re.sub(
    r'<div class="nav-menu">.*?</div>\s*(?=</div>\s*<div class="sidebar-footer">)',
    nav_menu_html,
    text,
    flags=re.DOTALL
)

# 2. Add the two new sections (customers and add-customer) right after <div class="content">...<div id="dashboard" class="section active">...</div>
customers_section = """
        <!-- All Customers Section -->
        <div id="customers" class="section">
            <div class="section-header">
                <h2>All Customers</h2>
                <button class="btn btn-primary" onclick="showSection('add-customer')">Add New Customer</button>
            </div>
            
            <div class="card">
                <div class="card-header">
                    <h3>Customer Directory</h3>
                    <div style="display: flex; gap: 10px;">
                        <input type="text" id="customerSearch" class="form-control" placeholder="Search by Name, ID, or Loan ID..." onkeyup="filterCustomers()" style="width: 300px;">
                    </div>
                </div>
                <table class="table" id="customersTable">
                    <thead>
                        <tr>
                            <th>Student No.</th>
                            <th>Full Name</th>
                            <th>ID Number</th>
                            <th>Active Loans</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="customersTableBody">
                        <!-- Populated by JS -->
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Add Customer Section -->
        <div id="add-customer" class="section">
            <div class="section-header">
                <h2>Add New Customer</h2>
                <div style="display:flex; gap:10px;">
                    <button class="btn btn-outline" onclick="saveDraft()">Save Draft</button>
                    <button class="btn btn-outline" onclick="clearForm()">Clear Form</button>
                    <button class="btn btn-primary" onclick="submitCustomerForm()">Submit Application</button>
                </div>
            </div>

            <form id="newCustomerForm" onsubmit="event.preventDefault(); submitCustomerForm();">
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                    
                    <!-- Personal Info -->
                    <div class="card">
                        <div class="card-header"><h3>Personal Information</h3></div>
                        <div class="card-body">
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Full Name</label>
                                <input type="text" id="custName" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">South African ID Number</label>
                                <input type="text" id="custID" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Date of Birth</label>
                                <input type="date" id="custDOB" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Phone Number</label>
                                <input type="text" id="custPhone" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Email Address</label>
                                <input type="email" id="custEmail" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Residential Address</label>
                                <textarea id="custAddress" class="form-control" rows="3" required style="width:100%; box-sizing:border-box;"></textarea>
                            </div>
                        </div>
                    </div>

                    <!-- Academic Info -->
                    <div class="card">
                        <div class="card-header"><h3>Academic Information</h3></div>
                        <div class="card-body">
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Student Number</label>
                                <input type="text" id="custStudentNo" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">University/TVET Name</label>
                                <input type="text" id="custUniversity" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Faculty</label>
                                <input type="text" id="custFaculty" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Qualification</label>
                                <input type="text" id="custQual" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Year of Study</label>
                                <select id="custYear" class="form-control" style="width:100%; box-sizing:border-box;">
                                    <option value="1">1st Year</option>
                                    <option value="2">2nd Year</option>
                                    <option value="3">3rd Year</option>
                                    <option value="4">4th Year +</option>
                                    <option value="Postgraduate">Postgraduate</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- Loan Info -->
                    <div class="card">
                        <div class="card-header"><h3>Loan Information</h3></div>
                        <div class="card-body">
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Loan Type</label>
                                <select id="custLoanType" class="form-control" style="width:100%; box-sizing:border-box;">
                                    <option value="Study Essentials">Study Essentials</option>
                                    <option value="Transport">Transport</option>
                                    <option value="Accommodation">Accommodation</option>
                                    <option value="Emergency Relief">Emergency Relief</option>
                                </select>
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Loan Amount (ZAR)</label>
                                <input type="number" id="custAmount" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Application Date</label>
                                <input type="date" id="custAppDate" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Reason for Loan</label>
                                <textarea id="custReason" class="form-control" rows="3" required style="width:100%; box-sizing:border-box;"></textarea>
                            </div>
                        </div>
                    </div>

                    <!-- Banking Details -->
                    <div class="card">
                        <div class="card-header"><h3>Banking Details</h3></div>
                        <div class="card-body">
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Bank Name</label>
                                <select id="custBank" class="form-control" style="width:100%; box-sizing:border-box;">
                                    <option value="Capitec">Capitec</option>
                                    <option value="FNB">FNB</option>
                                    <option value="Standard Bank">Standard Bank</option>
                                    <option value="Absa">Absa</option>
                                    <option value="Nedbank">Nedbank</option>
                                    <option value="TymeBank">TymeBank</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Account Number</label>
                                <input type="text" id="custAccNo" class="form-control" required style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Branch Code</label>
                                <input type="text" id="custBranch" class="form-control" style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Account Type</label>
                                <select id="custAccType" class="form-control" style="width:100%; box-sizing:border-box;">
                                    <option value="Savings">Savings</option>
                                    <option value="Cheque/Current">Cheque / Current</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- Document Uploads -->
                    <div class="card" style="grid-column: 1 / -1;">
                        <div class="card-header"><h3>Document Uploads</h3></div>
                        <div class="card-body" style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">South African ID</label>
                                <input type="file" id="docID" class="form-control" style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Student Card</label>
                                <input type="file" id="docCard" class="form-control" style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Proof of Registration</label>
                                <input type="file" id="docReg" class="form-control" style="width:100%; box-sizing:border-box;">
                            </div>
                            <div style="margin-bottom:15px;">
                                <label style="display:block;margin-bottom:5px;font-weight:500;">Banking Confirmation</label>
                                <input type="file" id="docBank" class="form-control" style="width:100%; box-sizing:border-box;">
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
"""
text = text.replace('<!-- Loan Applications Section -->', customers_section + '\n        <!-- Loan Applications Section -->')

# 3. Add Customer JS logic
js_logic = """
        // ==========================================
        // CUSTOMER MANAGEMENT
        // ==========================================
        
        // Setup initial default date for the form
        document.addEventListener('DOMContentLoaded', () => {
            const today = new Date().toISOString().split('T')[0];
            const appDateInput = document.getElementById('custAppDate');
            if (appDateInput) appDateInput.value = today;
            
            // Load draft if exists
            const draft = localStorage.getItem('aloan_customer_draft');
            if (draft) {
                const data = JSON.parse(draft);
                document.getElementById('custName').value = data.name || '';
                document.getElementById('custID').value = data.id || '';
                document.getElementById('custDOB').value = data.dob || '';
                document.getElementById('custPhone').value = data.phone || '';
                document.getElementById('custEmail').value = data.email || '';
                document.getElementById('custAddress').value = data.address || '';
                document.getElementById('custStudentNo').value = data.studentNo || '';
                document.getElementById('custAmount').value = data.amount || '';
                showToast('Draft loaded successfully', 'info');
            }
        });

        function renderCustomers() {
            const tbody = document.getElementById('customersTableBody');
            if (!tbody) return;
            
            // Extract unique students from applications
            const uniqueStudents = {};
            applications.forEach(app => {
                if (!uniqueStudents[app.studentNo]) {
                    uniqueStudents[app.studentNo] = {
                        studentNo: app.studentNo,
                        name: app.student,
                        idNumber: app.idNumber || 'N/A',
                        activeLoans: 0,
                        status: 'Active'
                    };
                }
                if (app.status === 'Approved') {
                    uniqueStudents[app.studentNo].activeLoans++;
                }
            });
            
            tbody.innerHTML = '';
            Object.values(uniqueStudents).forEach(cust => {
                tbody.innerHTML += `
                    <tr>
                        <td>${cust.studentNo}</td>
                        <td style="font-weight:500; color:var(--text-dark);">${cust.name}</td>
                        <td>${cust.idNumber}</td>
                        <td><span class="badge badge-info">${cust.activeLoans} Loans</span></td>
                        <td><span class="badge badge-success">${cust.status}</span></td>
                        <td>
                            <button class="btn btn-outline" style="padding:4px 8px; font-size:12px;" onclick="showToast('Customer view not implemented in demo', 'info')">View</button>
                            <button class="btn btn-outline" style="padding:4px 8px; font-size:12px; border-color:var(--danger); color:var(--danger);">Suspend</button>
                        </td>
                    </tr>
                `;
            });
        }

        function filterCustomers() {
            const term = document.getElementById('customerSearch').value.toLowerCase();
            const rows = document.getElementById('customersTableBody').getElementsByTagName('tr');
            
            for (let row of rows) {
                const text = row.innerText.toLowerCase();
                row.style.display = text.includes(term) ? '' : 'none';
            }
        }

        function saveDraft() {
            const data = {
                name: document.getElementById('custName').value,
                id: document.getElementById('custID').value,
                dob: document.getElementById('custDOB').value,
                phone: document.getElementById('custPhone').value,
                email: document.getElementById('custEmail').value,
                address: document.getElementById('custAddress').value,
                studentNo: document.getElementById('custStudentNo').value,
                amount: document.getElementById('custAmount').value
            };
            localStorage.setItem('aloan_customer_draft', JSON.stringify(data));
            showToast('Draft saved successfully', 'success');
        }

        function clearForm() {
            document.getElementById('newCustomerForm').reset();
            document.getElementById('custAppDate').value = new Date().toISOString().split('T')[0];
            localStorage.removeItem('aloan_customer_draft');
            showToast('Form cleared', 'info');
        }

        async function submitCustomerForm() {
            // Validate form
            const name = document.getElementById('custName').value;
            const email = document.getElementById('custEmail').value;
            const amount = document.getElementById('custAmount').value;
            const studentNo = document.getElementById('custStudentNo').value;
            const type = document.getElementById('custLoanType').value;
            
            if (!name || !email || !amount || !studentNo) {
                showToast('Please fill in all required fields.', 'error');
                return;
            }

            const btn = event.currentTarget;
            const originalText = btn.innerText;
            btn.innerText = 'Submitting...';
            btn.disabled = true;

            // Generate Loan ID
            const newLoanId = 'ALN-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);

            // Create new app record
            const newApp = {
                id: newLoanId,
                student: name,
                studentNo: studentNo,
                idNumber: document.getElementById('custID').value,
                type: type,
                amount: amount,
                date: document.getElementById('custAppDate').value,
                status: 'Pending',
                created_by_admin: true,
                docs: {
                    id: { status: 'Pending' },
                    studentCard: { status: 'Pending' },
                    proofOfReg: { status: 'Pending' },
                    bank: { status: 'Pending' }
                }
            };

            // Save to localStorage
            applications.unshift(newApp); // add to top
            saveApplications();

            // Notify backend (if running)
            try {
                const response = await fetch('http://localhost:5000/api/loans/apply', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        loan_type: type,
                        amount: amount,
                        student_number: studentNo,
                        loan_id: newLoanId
                    })
                });
                
                if (response.ok) {
                    showToast('Application Submitted & Email Sent!', 'success');
                } else {
                    showToast('Saved locally, but Email failed (Backend error)', 'warning');
                }
            } catch (err) {
                showToast('Saved locally. Backend offline (Email not sent)', 'info');
            }

            // Cleanup
            btn.innerText = originalText;
            btn.disabled = false;
            clearForm();
            
            // Refresh tables
            renderApplications();
            renderDashboard();
            renderCustomers();
            
            // Go to applications list
            showSection('applications');
        }

        // Hook renderCustomers into showSection and initial render
"""

# Insert JS logic
text = text.replace('function renderDashboard() {', js_logic + '\n        function renderDashboard() {')

# Hook renderCustomers into the page load
text = text.replace('renderApplications();', 'renderApplications();\n            renderCustomers();')

with open('admin.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Update complete.")
