document.addEventListener('DOMContentLoaded', function() {
    let currentStep = 1;
    const totalSteps = 3;
    const form = document.getElementById('apply-loan-form');
    
    if(!form) return;

    // Get amount from URL
    const urlParams = new URLSearchParams(window.location.search);
    const urlAmount = urlParams.get('amount');
    const urlTerm = urlParams.get('term');
    
    const termInput = document.getElementById('term-of-use-input');
    if(termInput && urlTerm) {
        termInput.value = urlTerm + ' Days';
    }
    const loanAmountInput = document.getElementById('loan-amount');
    const loanAmountDisplay = document.getElementById('loan-amount-display');
    
    const repaymentDisplay = document.getElementById('repayment-amount-display');
    
    function updateRepayment(amount) {
        if(!repaymentDisplay) return;
        const total = parseFloat(amount) * 1.35;
        repaymentDisplay.textContent = 'R' + Math.round(total);
    }

    if(loanAmountInput && loanAmountDisplay) {
        if (urlAmount && !isNaN(urlAmount)) {
            loanAmountInput.value = urlAmount;
            loanAmountDisplay.textContent = 'R' + urlAmount;
            updateRepayment(urlAmount);
        } else {
            updateRepayment(loanAmountInput.value);
        }
        
        loanAmountInput.addEventListener('input', function() {
            loanAmountDisplay.textContent = 'R' + this.value;
            updateRepayment(this.value);
        });
    }

    // Save to LocalStorage on input change
    form.addEventListener('input', function() {
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        localStorage.setItem('loanFormData', JSON.stringify(data));
    });

    // Navigation Logic
    function updateSteps() {
        // Update dots
        document.querySelectorAll('.step-dot').forEach((dot, index) => {
            dot.classList.remove('active', 'completed');
            if (index + 1 < currentStep) {
                dot.classList.add('completed');
            } else if (index + 1 === currentStep) {
                dot.classList.add('active');
            }
        });

        // Update form sections
        document.querySelectorAll('.form-step').forEach((step, index) => {
            step.classList.remove('active');
            if (index + 1 === currentStep) {
                step.classList.add('active');
            }
        });
    }

    // Check validity of current step
    function validateStep() {
        const currentStepEl = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        const inputs = currentStepEl.querySelectorAll('input[required], select[required], textarea[required]');
        let valid = true;
        inputs.forEach(input => {
            if (!input.checkValidity()) {
                input.reportValidity();
                valid = false;
            }
        });
        return valid;
    }

    // Next button
    document.querySelectorAll('.btn-next').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            if (validateStep() && currentStep < totalSteps) {
                currentStep++;
                updateSteps();
                window.scrollTo({top: form.offsetTop - 100, behavior: 'smooth'});
            }
        });
    });

    // Prev button
    document.querySelectorAll('.btn-prev').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            if (currentStep > 1) {
                currentStep--;
                updateSteps();
                window.scrollTo({top: form.offsetTop - 100, behavior: 'smooth'});
            }
        });
    });

    // Form Submit
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        if (validateStep()) {
            // Gather all form data
            const formData = new FormData(form);
            const data = Object.fromEntries(formData.entries());
            
            // Helper to convert file to base64
            const toBase64 = file => new Promise((resolve, reject) => {
                if (!file || file.size === 0) return resolve(null);
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = () => resolve(reader.result);
                reader.onerror = error => reject(error);
            });
            
            // Format data for the backend API
            const payload = {
                name: data.full_name || '',
                email: data.email || '',
                phone: data.phone || '',
                loan_type: data.loan_category || 'Study Essentials',
                amount: data.loan_amount || '0.00',
                student_number: data.id_number || '',
                accommodation_type: data.accommodation_type || '',
                home_address: data.home_address || '',
                city: data.city || '',
                res_name: data.res_name || '',
                room_number: data.room_number || '',
                location: data.location || '',
                doc_id: await toBase64(data.doc_id),
                doc_student_card: await toBase64(data.doc_student_card),
                doc_reg: await toBase64(data.doc_reg),
                doc_bank: await toBase64(data.doc_bank)
            };

            // Disable button and show loading state
            const submitBtn = form.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<span>Submitting...</span>';
            submitBtn.disabled = true;

            try {
                // Send to backend API
                const response = await fetch('https://aloan-jm0f.onrender.com/api/loans/apply', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });
                
                const result = await response.json();
                
                if (result.success) {
                    // Clear local storage
                    localStorage.removeItem('loanFormData');
                    
                    // Show Success
                    form.innerHTML = `
                        <div class="text-center" style="padding: 50px 20px;">
                            <i class="icon-check-mark" style="font-size: 60px; color: #4CAF50; margin-bottom: 20px; display: block;"></i>
                            <h2>Application Submitted Successfully!</h2>
                            <p>Your application is under review. Please check your email for your Loan ID.</p>
                            <a href="track-loan.html" class="easilon-btn mt-4"><span>Track Loan Status</span></a>
                        </div>
                    `;
                } else {
                    alert('Error submitting application: ' + result.error);
                    submitBtn.innerHTML = originalBtnText;
                    submitBtn.disabled = false;
                }
            } catch (error) {
                console.error("Error submitting form:", error);
                alert('A network error occurred. Please try again later.');
                submitBtn.innerHTML = originalBtnText;
                submitBtn.disabled = false;
            }
            window.scrollTo({top: form.offsetTop - 100, behavior: 'smooth'});
        }
    });

    // GPS Location feature
    const gpsBtn = document.getElementById('get-gps-btn');
    const locationInput = document.getElementById('location-input');
    if (gpsBtn && locationInput) {
        gpsBtn.addEventListener('click', function(e) {
            e.preventDefault();
            if (navigator.geolocation) {
                gpsBtn.innerHTML = '<i class="fa fa-spinner fa-spin"></i> Getting Location...';
                navigator.geolocation.getCurrentPosition(function(position) {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    locationInput.value = lat + ', ' + lon;
                    gpsBtn.innerHTML = '&#10003; Location Captured';
                    gpsBtn.style.background = '#4CAF50';
                    // Trigger input event to save to localstorage
                    locationInput.dispatchEvent(new Event('input', { bubbles: true }));
                }, function(error) {
                    alert('Error getting location: ' + error.message);
                    gpsBtn.innerHTML = '<i class="fa fa-map-marker-alt"></i> Get Current Location';
                });
            } else {
                alert("Geolocation is not supported by this browser.");
            }
        });
    }

    
    // Accommodation Toggle Logic
    const accType = document.getElementById('accommodation-type');
    const homeFields = document.querySelectorAll('.home-fields');
    const resFields = document.querySelectorAll('.res-fields');
    
    function toggleAccommodation() {
        if(!accType) return;
        const val = accType.value;
        if(val === 'Home') {
            homeFields.forEach(f => f.style.display = 'block');
            document.getElementById('home_address_input').setAttribute('required', 'true');
            document.getElementById('city_input').setAttribute('required', 'true');
            
            resFields.forEach(f => f.style.display = 'none');
            document.getElementById('res_name_input').removeAttribute('required');
            document.getElementById('room_number_input').removeAttribute('required');
        } else if(val === 'Res') {
            resFields.forEach(f => f.style.display = 'block');
            document.getElementById('res_name_input').setAttribute('required', 'true');
            document.getElementById('room_number_input').setAttribute('required', 'true');
            
            homeFields.forEach(f => f.style.display = 'none');
            document.getElementById('home_address_input').removeAttribute('required');
            document.getElementById('city_input').removeAttribute('required');
        } else {
            homeFields.forEach(f => f.style.display = 'none');
            resFields.forEach(f => f.style.display = 'none');
            
            document.getElementById('home_address_input').removeAttribute('required');
            document.getElementById('city_input').removeAttribute('required');
            document.getElementById('res_name_input').removeAttribute('required');
            document.getElementById('room_number_input').removeAttribute('required');
        }
    }
    
    if(accType) {
        $('#accommodation-type').on('change', toggleAccommodation);
        // Call on load in case localstorage sets it
        setTimeout(toggleAccommodation, 100);
    }

    // Drag and Drop (Visual only)
    const dropZones = document.querySelectorAll('.drag-drop-zone');
    dropZones.forEach(zone => {
        zone.addEventListener('dragover', e => {
            e.preventDefault();
            zone.style.background = '#e0f7fa';
        });
        zone.addEventListener('dragleave', e => {
            e.preventDefault();
            zone.style.background = '#f9f9f9';
        });
        zone.addEventListener('drop', e => {
            e.preventDefault();
            zone.style.background = '#f9f9f9';
            const files = e.dataTransfer.files;
            if(files.length > 0) {
                zone.querySelector('p').textContent = files[0].name + ' attached.';
                const fileInput = zone.parentElement.querySelector('input[type="file"]');
                if(fileInput) fileInput.files = files;
            }
        });
        zone.addEventListener('click', () => {
            const fileInput = zone.parentElement.querySelector('input[type="file"]');
            if(fileInput) fileInput.click();
        });
    });
    
    const fileInputs = document.querySelectorAll('.form-step input[type="file"]');
    fileInputs.forEach(input => {
        input.addEventListener('change', function() {
            if(this.files.length > 0) {
                const zone = this.parentElement.querySelector('.drag-drop-zone p');
                if(zone) zone.textContent = this.files[0].name + ' attached.';
            }
        });
    });
});
