function setupEnhancedFormDynamics() {
    const userType = document.getElementById("userType");
    const domainSection = document.getElementById("domainSection");
    const domain = document.getElementById("domain");
    const subDomainSection = document.getElementById("subDomainSection");
    const subdomain = document.getElementById("subdomain");
    const loginForm = document.getElementById("loginForm");

    // --- Dynamic Domain/Subdomain Logic ---
    if (userType) {
        userType.addEventListener("change", () => {
            if (userType.value === "faculty") {
                domainSection.classList.remove("hidden");
                subDomainSection.classList.add("hidden");
            } else {
                domainSection.classList.add("hidden");
                subDomainSection.classList.add("hidden");
            }
            // Add visual feedback
            userType.style.borderColor = userType.value ? '#28a745' : '#e9ecef';
        });
    }

    if (domain) {
        domain.addEventListener("change", () => {
            subdomain.innerHTML = "<option value=''>-- Select Subdomain --</option>";
            
            if (domain.value) {
                subDomainSection.classList.remove("hidden");
                
                const subdomains = {
                    sports: [
                        {value: 'indoor', text: '🏓 Indoor Sports'},
                        {value: 'field', text: '⚽ Field Sports'},
                        {value: 'aquatic', text: '🏊 Aquatic Sports'}
                    ],
                    clubs: [
                        {value: 'drama', text: '🎭 Drama Club'},
                        {value: 'singing', text: '🎤 Singing Club'},
                        {value: 'ncc', text: '🇮🇳 NCC'},
                        {value: 'dance', text: '💃 Dance Club'},
                        {value: 'nss', text: '🤝 NSS'},
                        {value: 'debate', text: '💬 Debate Club'}
                    ],
                    technical: [
                        {value: 'workshop', text: '🔧 Workshop'},
                        {value: 'hackathon', text: '💻 Hackathon'},
                        {value: 'seminar', text: '🎤 Technical Seminar'},
                        {value: 'project', text: '🚀 Project Exhibition'}
                    ]
                };

                // Add subdomains logic here
                if (subdomains[domain.value]) {
                    subdomains[domain.value].forEach(item => {
                        subdomain.innerHTML += `<option value="${item.value}">${item.text}</option>`;
                    });
                }
                
                domain.style.borderColor = '#28a745';
            } else {
                subDomainSection.classList.add("hidden");
                domain.style.borderColor = '#e9ecef';
            }
        });
    }

    // --- Enhanced form submission - CONNECTED TO BACKEND (The Final Working Code) ---
    if (loginForm) {
        // FIX: The event listener is defined as async to handle the fetch request
        loginForm.addEventListener("submit", async (e) => { 
            e.preventDefault();
            
            const username = document.getElementById("username").value;
            const password = document.getElementById("password").value;
            const type = userType.value; 
            const loginBtn = document.querySelector('.login-btn');
            const originalText = loginBtn.innerHTML;

            // --- Validation ---
            let isValid = true;
            if (!type || !username || !password) {
                showNotification("Please select a role and fill all fields.", "error");
                isValid = false;
            }
            if (!isValid) return;

            // --- Loading State ---
            loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
            loginBtn.disabled = true;

            // --- Prepare Payload ---
            const payload = {
                username: username,
                password: password,
                // Server expects "Student", "Faculty", "Recruiter" (Capitalized)
                role: type.charAt(0).toUpperCase() + type.slice(1) 
            };

            // --- API Call ---
            try {
                // FIX: API_BASE_URL must be defined globally at the top of script.js
                const response = await fetch(`${API_BASE_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });

                const data = await response.json();

                if (response.ok) {
                    // Successful Login
                    window.currentUser = data; 
                    if (data.role === 'Faculty') {
                        window.currentUser.domain = domain.value; // Store domain if faculty
                    }

                    sessionStorage.setItem('currentUser', JSON.stringify(window.currentUser));
                    
                    showNotification(`Welcome ${data.name}!`, "success");

                    const redirects = {
                        'Student': 'student.html',
                        'Faculty': 'faculty.html',
                        'Recruiter': 'visitor.html', 
                        'Admin': 'faculty.html'
                    };
                    
                    window.location.href = redirects[data.role] || 'index.html';
                } else {
                    // Failed Login: Display server message
                    showNotification(`Login Failed: ${data.message || 'Invalid credentials.'}`, "error");
                }

            } catch (error) {
                console.error('Login API Error:', error);
                showNotification("Network error. Could not connect to the server.", "error");

            } finally {
                // --- Restore State ---
                loginBtn.innerHTML = originalText;
                loginBtn.disabled = false;
            }
        });
    }
}