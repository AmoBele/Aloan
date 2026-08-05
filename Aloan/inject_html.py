import re
import os

with open('admin.html', 'r', encoding='utf-8') as f:
    text = f.read()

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

text = text.replace('<!-- Applications Section -->', customers_section + '\n        <!-- Applications Section -->')

with open('admin.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Injected HTML successfully")
