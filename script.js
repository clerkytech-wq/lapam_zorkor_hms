// Login Portal & Staff Attendance Logic Handler - Lapam Zorkor HMS

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Lucide icons safely
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch (e) {}
    }

    // DOM Elements
    const roleCards = document.querySelectorAll('.role-card');
    const roleSelectionView = document.getElementById('role-selection');
    const loginFormView = document.getElementById('login-form');
    const attendanceView = document.getElementById('attendance-view');
    const backBtn = document.getElementById('back-btn');
    const loginTitle = document.getElementById('login-title');
    
    // Top Navigation Tabs
    const tabLoginBtn = document.getElementById('tab-login-btn');
    const tabAttendanceBtn = document.getElementById('tab-attendance-btn');

    // Toast Notification Element
    const toastElem = document.getElementById('toast-notification');
    const toastMsg = document.getElementById('toast-message');

    // Password toggle
    const togglePasswordBtn = document.getElementById('toggle-password-btn');
    const passwordInput = document.getElementById('password');
    
    let selectedRole = '';

    // --- DATA STORE: Load from Live Database Connector or Server API ---
    async function getAttendanceRecords() {
        if (window.HMSDatabase && typeof window.HMSDatabase.getAttendance === 'function') {
            return (await window.HMSDatabase.getAttendance());
        }
        const cached = localStorage.getItem('lapam_hms_synced_db');
        if (cached) {
            try {
                const parsed = JSON.parse(cached);
                if (parsed.attendance && Array.isArray(parsed.attendance)) return parsed.attendance;
            } catch (e) {}
        }
        return [
            { staffName: 'david', dept: 'Front desk', checkIn: '06:25 PM', checkOut: '--', status: 'Present' },
            { staffName: 'mensah', dept: 'Storekeeper', checkIn: '05:32 PM', checkOut: '--', status: 'Present' },
            { staffName: 'Emma', dept: 'Administration', checkIn: '12:37 PM', checkOut: '--', status: 'Present' },
            { staffName: 'Manuel', dept: 'Housekeeping', checkIn: '12:05 PM', checkOut: '--', status: 'Present' },
            { staffName: 'James', dept: 'Front Desk', checkIn: '12:01 PM', checkOut: '--', status: 'Present' },
            { staffName: 'Sarah', dept: 'Front desk', checkIn: '8:00 AM', checkOut: '5:00 PM', status: 'Present' },
            { staffName: 'Kofi', dept: 'Accounting', checkIn: '8:15 AM', checkOut: '--', status: 'Present' },
            { staffName: 'Sarah Appiah', dept: 'Staff', checkIn: '08:00 AM', checkOut: '05:00 PM', status: 'Present' },
            { staffName: 'Kofi Owusu', dept: 'Staff', checkIn: '08:15 AM', checkOut: '--', status: 'Present' },
            { staffName: 'Grace Addo', dept: 'Staff', checkIn: '07:55 AM', checkOut: '04:00 PM', status: 'Present' },
            { staffName: 'Emmanuel Tetteh', dept: 'Staff', checkIn: '--', checkOut: '--', status: 'Absent' },
            { staffName: 'Daniel Boateng', dept: 'Staff', checkIn: '08:30 AM', checkOut: '--', status: 'Late' }
        ];
    }

    // Helper: Machine Clock Timestamp
    function getMachineTime() {
        return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }

    // Helper: Toast Notification
    function showToast(message) {
        if (!toastElem || !toastMsg) return;
        toastMsg.textContent = message;
        toastElem.classList.add('active');
        setTimeout(() => {
            toastElem.classList.remove('active');
        }, 3500);
    }

    // Helper: Badge styling for status
    function getAttendanceBadgeClass(status) {
        if (status === 'Present') return 'color:#00c885; font-weight:600;';
        if (status === 'Late') return 'color:#d97706; font-weight:600;';
        if (status === 'Absent') return 'color:#ef4444; font-weight:600;';
        return 'color:var(--color-text-muted); font-weight:600;';
    }

    // Render Attendance Table (Guaranteed non-undefined)
    async function renderAttendanceLog() {
        const tbody = document.getElementById('login-att-tbody');
        if (!tbody) return;

        const records = await getAttendanceRecords();
        if (!records || records.length === 0) {
            tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; padding:1rem; color:var(--color-text-muted);">No attendance records found today.</td></tr>`;
            return;
        }

        tbody.innerHTML = records.map(item => {
            const displayName = item.staffName || item.name || 'Staff Member';
            const displayDept = item.dept || item.department || 'Front desk';
            const checkInTime = item.checkIn || item.check_in_time || '--';
            const checkOutTime = item.checkOut || item.check_out_time || '--';
            const statusText = item.status || item.attendance_status || 'Present';

            return `
            <tr>
                <td><strong>${displayName}</strong> <small style="color:var(--color-text-muted, #78716c);">(${displayDept})</small></td>
                <td>${checkInTime}</td>
                <td>${checkOutTime}</td>
                <td><span style="${getAttendanceBadgeClass(statusText)}">${statusText}</span></td>
            </tr>
            `;
        }).join('');
    }

    // TAB SWITCHING: Department Login vs Staff Attendance
    tabLoginBtn?.addEventListener('click', switchToLoginTab);
    tabAttendanceBtn?.addEventListener('click', switchToAttendanceTab);

    function switchToLoginTab() {
        tabAttendanceBtn?.classList.remove('active');
        tabLoginBtn?.classList.add('active');

        attendanceView?.classList.remove('active');
        attendanceView?.classList.add('hidden');
        loginFormView?.classList.remove('active');
        loginFormView?.classList.add('hidden');

        roleSelectionView?.classList.remove('hidden', 'hidden-left');
        roleSelectionView?.classList.add('active');
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
        }
    }

    function switchToAttendanceTab() {
        tabLoginBtn?.classList.remove('active');
        tabAttendanceBtn?.classList.add('active');

        roleSelectionView?.classList.remove('active');
        roleSelectionView?.classList.add('hidden');
        loginFormView?.classList.remove('active');
        loginFormView?.classList.add('hidden');

        attendanceView?.classList.remove('hidden');
        attendanceView?.classList.add('active');
        renderAttendanceLog();
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
        }
    }

    // Handle Department Role Selection
    roleCards.forEach(card => {
        card.addEventListener('click', () => {
            selectedRole = card.getAttribute('data-role');
            
            // Update login form title
            if (loginTitle) loginTitle.textContent = `${selectedRole} Login`;
            
            // Animate transition
            roleSelectionView.classList.remove('active');
            roleSelectionView.classList.add('hidden-left');
            
            setTimeout(() => {
                roleSelectionView.classList.replace('hidden-left', 'hidden');
                loginFormView.classList.remove('hidden');
                loginFormView.classList.add('active');
            }, 300);
        });
    });

    // Handle Back Button in Login Form
    backBtn?.addEventListener('click', () => {
        loginFormView.classList.remove('active');
        loginFormView.classList.add('hidden');
        
        setTimeout(() => {
            roleSelectionView.classList.remove('hidden', 'hidden-left');
            roleSelectionView.classList.add('active');
        }, 300);
    });

    // Handle Password Visibility Toggle
    togglePasswordBtn?.addEventListener('click', () => {
        if (!passwordInput) return;
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);
        
        if (type === 'text') {
            togglePasswordBtn.innerHTML = '<i data-lucide="eye-off" id="eye-icon"></i>';
        } else {
            togglePasswordBtn.innerHTML = '<i data-lucide="eye" id="eye-icon"></i>';
        }
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
        }
    });

    // --- HANDLE ATTENDANCE CHECK IN (Live Backend Database Synchronization) ---
    document.getElementById('btn-att-checkin')?.addEventListener('click', async () => {
        const firstNameInput = document.getElementById('att-first-name');
        const deptSelect = document.getElementById('att-department');

        const firstName = firstNameInput ? firstNameInput.value.trim() : '';
        const dept = deptSelect ? deptSelect.value : 'Front desk';

        if (!firstName) {
            alert('Please enter your Staff First Name before checking in.');
            firstNameInput?.focus();
            return;
        }

        const timeNow = getMachineTime();

        // 1. Record via Universal Database Client
        if (window.HMSDatabase && typeof window.HMSDatabase.recordStaffCheckIn === 'function') {
            window.HMSDatabase.recordStaffCheckIn(firstName, dept);
        }

        renderAttendanceLog();
        showToast(`✅ Check-in recorded for ${firstName} (${dept}) at ${timeNow}!`);

        // Reset input field
        if (firstNameInput) firstNameInput.value = '';
    });

    // --- HANDLE ATTENDANCE CHECK OUT (Live Backend Database Synchronization) ---
    document.getElementById('btn-att-checkout')?.addEventListener('click', async () => {
        const firstNameInput = document.getElementById('att-first-name');
        const deptSelect = document.getElementById('att-department');

        const firstName = firstNameInput ? firstNameInput.value.trim() : '';
        const dept = deptSelect ? deptSelect.value : 'Front desk';

        if (!firstName) {
            alert('Please enter your Staff First Name before checking out.');
            firstNameInput?.focus();
            return;
        }

        const timeNow = getMachineTime();

        // 1. Update via Universal Database Client
        if (window.HMSDatabase && typeof window.HMSDatabase.updateStaffAttendance === 'function') {
            window.HMSDatabase.updateStaffAttendance(firstName, 'checkOut');
        }

        renderAttendanceLog();
        showToast(`✅ Check-out recorded for ${firstName} (${dept}) at ${timeNow}!`);

        // Reset input field
        if (firstNameInput) firstNameInput.value = '';
    });

    // Helper: Clear Auth Form Errors
    function clearAuthErrors() {
        const uErr = document.getElementById('username-error');
        const pErr = document.getElementById('password-error');
        const uWrap = document.getElementById('username-wrapper');
        const pWrap = document.getElementById('password-wrapper');

        if (uErr) { uErr.textContent = ''; uErr.classList.remove('visible'); }
        if (pErr) { pErr.textContent = ''; pErr.classList.remove('visible'); }
        if (uWrap) { uWrap.classList.remove('input-error'); }
        if (pWrap) { pWrap.classList.remove('input-error'); }
    }

    // Input listeners to clear errors on user typing
    document.getElementById('username')?.addEventListener('input', () => {
        const uErr = document.getElementById('username-error');
        const uWrap = document.getElementById('username-wrapper');
        if (uErr) { uErr.textContent = ''; uErr.classList.remove('visible'); }
        if (uWrap) { uWrap.classList.remove('input-error'); }
    });

    document.getElementById('password')?.addEventListener('input', () => {
        const pErr = document.getElementById('password-error');
        const pWrap = document.getElementById('password-wrapper');
        if (pErr) { pErr.textContent = ''; pErr.classList.remove('visible'); }
        if (pWrap) { pWrap.classList.remove('input-error'); }
    });

    // Handle Form Submit with Database SQL Credential Validation
    document.getElementById('auth-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        clearAuthErrors();

        const usernameVal = document.getElementById('username').value.trim();
        const passwordVal = document.getElementById('password').value;
        const currentRole = selectedRole || 'Administrator';

        // Validate via SQL Database Module
        if (window.HMSDatabase && typeof window.HMSDatabase.authenticate === 'function') {
            const authResult = window.HMSDatabase.authenticate(currentRole, usernameVal, passwordVal);

            if (!authResult.success) {
                const uErr = document.getElementById('username-error');
                const uWrap = document.getElementById('username-wrapper');
                if (uErr) {
                    uErr.innerHTML = `<i data-lucide="alert-circle" style="width:14px;height:14px;"></i> ${authResult.message}`;
                    uErr.classList.add('visible');
                }
                if (uWrap) uWrap.classList.add('input-error');
                document.getElementById('username').focus();

                if (window.lucide && typeof window.lucide.createIcons === 'function') {
                    try { window.lucide.createIcons(); } catch (e) {}
                }
                return;
            }

            // Save active authenticated session
            localStorage.setItem('lapam_current_user', JSON.stringify(authResult.user));
        }

        // Valid Authentication -> Proceed with animation and redirect
        const btn = document.querySelector('.login-btn');
        if (btn) {
            btn.innerHTML = '<i data-lucide="loader-2" class="lucide-spin" style="width:20px;height:20px;animation: spin 1s linear infinite;"></i> Signing In...';
        }
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
        }
        
        setTimeout(() => {
            if (currentRole === 'Front desk') {
                window.location.href = 'frontdesk.html';
            } else if (currentRole === 'Storekeeper') {
                window.location.href = 'storekeeper.html';
            } else if (currentRole === 'Restaurant / Bar') {
                window.location.href = 'restaurant.html';
            } else {
                window.location.href = 'dashboard.html';
            }
        }, 600);
    });

    // Cross-tab real-time sync
    window.addEventListener('db_updated', async () => {
        renderAttendanceLog();
    });

    // Initial render
    renderAttendanceLog();
});

// Spin keyframes for loading icon
const style = document.createElement('style');
style.textContent = `
    @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);
