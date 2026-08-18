// Admin Dashboard Logic Handler - Lapam Zorkor HMS

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Lucide icons
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch (e) {}
    }

    // Update live dates dynamically based on system clock
    const liveDateElem = document.getElementById('live-date');
    const attTodayDateElem = document.getElementById('attendance-today-date');
    if (liveDateElem || attTodayDateElem) {
        const todayStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        const shortStr = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        if (liveDateElem) liveDateElem.textContent = todayStr;
        if (attTodayDateElem) attTodayDateElem.textContent = shortStr;
    }

    // --- DATA STORE (Synchronized with SQL Database Backend) ---
    let rooms = (window.HMSDatabase && window.HMSDatabase.getRooms) ? (await window.HMSDatabase.getRooms()) : [
        { id: 101, roomNumber: '101', type: 'Single Standard', price: 200, status: 'Available' },
        { id: 102, roomNumber: '102', type: 'Double Executive', price: 300, status: 'Occupied' },
        { id: 103, roomNumber: '103', type: 'Luxury Suite', price: 500, status: 'Cleaning' },
        { id: 104, roomNumber: '104', type: 'Single Standard', price: 200, status: 'Available' },
        { id: 105, roomNumber: '105', type: 'Double Executive', price: 300, status: 'Occupied' },
        { id: 106, roomNumber: '106', type: 'Presidential Suite', price: 600, status: 'Reserved' },
        { id: 201, roomNumber: '201', type: 'Single Standard', price: 200, status: 'Occupied' },
        { id: 202, roomNumber: '202', type: 'Double Executive', price: 300, status: 'Available' },
        { id: 203, roomNumber: '203', type: 'Luxury Suite', price: 500, status: 'Reserved' },
        { id: 204, roomNumber: '204', type: 'Double Executive', price: 300, status: 'Occupied' },
        { id: 205, roomNumber: '205', type: 'Presidential Suite', price: 850, status: 'Occupied' },
        { id: 301, roomNumber: '301', type: 'Single Standard', price: 220, status: 'Cleaning' },
        { id: 302, roomNumber: '302', type: 'Double Executive', price: 320, status: 'Available' },
        { id: 303, roomNumber: '303', type: 'Luxury Suite', price: 550, status: 'Available' }
    ];

    let bookings = [
        { id: 'BK-1001', guest: 'John Doe', phone: '+233 24 111 2233', room: 102, numGuests: 2, checkIn: '2026-08-05', checkOut: '2026-08-09', status: 'Checked In' },
        { id: 'BK-1002', guest: 'Mary Smith', phone: '+233 20 444 5566', room: 203, numGuests: 1, checkIn: '2026-08-06', checkOut: '2026-08-10', status: 'Reserved' },
        { id: 'BK-1003', guest: 'Kwame Mensah', phone: '+233 55 999 8877', room: 105, numGuests: 2, checkIn: '2026-08-04', checkOut: '2026-08-07', status: 'Checked In' },
        { id: 'BK-1004', guest: 'Abena Osei', phone: '+233 27 333 2211', room: 205, numGuests: 3, checkIn: '2026-08-06', checkOut: '2026-08-12', status: 'Checked In' },
        { id: 'BK-1005', guest: 'Bernice Kennedy', phone: '+233 24 888 7766', room: 106, numGuests: 2, checkIn: '2026-08-07', checkOut: '2026-08-11', status: 'Reserved' },
        { id: 'BK-1006', guest: 'Peter Gross', phone: '+1 415 555 0199', room: 201, numGuests: 1, checkIn: '2026-08-02', checkOut: '2026-08-06', status: 'Checked Out' }
    ];

    let guests = [
        { id: 'G-101', name: 'John Doe', phone: '+233 24 111 2233', email: 'johndoe@example.com', nationality: 'American', stays: 3 },
        { id: 'G-102', name: 'Mary Smith', phone: '+233 20 444 5566', email: 'mary.smith@example.com', nationality: 'British', stays: 1 },
        { id: 'G-103', name: 'Kwame Mensah', phone: '+233 55 999 8877', email: 'kmensah@ghana.com', nationality: 'Ghanaian', stays: 5 },
        { id: 'G-104', name: 'Abena Osei', phone: '+233 27 333 2211', email: 'a.osei@gmail.com', nationality: 'Ghanaian', stays: 2 },
        { id: 'G-105', name: 'Peter Gross', phone: '+1 415 555 0199', email: 'peter.gross@tech.com', nationality: 'German', stays: 4 }
    ];

    let staff = [
        { id: 'S-01', name: 'Sarah Appiah', position: 'Senior Receptionist', phone: '+233 24 222 3344', dept: 'Front Desk' },
        { id: 'S-02', name: 'Kofi Owusu', position: 'Head Accountant', phone: '+233 20 888 1122', dept: 'Accounting' },
        { id: 'S-03', name: 'Grace Addo', position: 'Housekeeping Lead', phone: '+233 55 444 9900', dept: 'Housekeeping' },
        { id: 'S-04', name: 'Emmanuel Tetteh', position: 'Bar & Restaurant Lead', phone: '+233 27 666 5544', dept: 'Restaurant / Bar' },
        { id: 'S-05', name: 'Daniel Boateng', position: 'Maintenance Technician', phone: '+233 24 777 0011', dept: 'Maintenance' }
    ];

    let attendance = [
        { id: 'A-01', staffName: 'Sarah Appiah', checkIn: '08:00 AM', checkOut: '05:00 PM', status: 'Present' },
        { id: 'A-02', staffName: 'Kofi Owusu', checkIn: '08:15 AM', checkOut: '--', status: 'Present' },
        { id: 'A-03', staffName: 'Grace Addo', checkIn: '07:55 AM', checkOut: '04:00 PM', status: 'Present' },
        { id: 'A-04', staffName: 'Emmanuel Tetteh', checkIn: '--', checkOut: '--', status: 'Absent' },
        { id: 'A-05', staffName: 'Daniel Boateng', checkIn: '08:30 AM', checkOut: '--', status: 'Late' }
    ];

    // --- TAB NAVIGATION SWITCHER ---
    const navItems = document.querySelectorAll('.sidebar-menu .nav-item');
    const contentViews = document.querySelectorAll('.content-view');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetView = item.getAttribute('data-view');
            if (!targetView) return;

            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            contentViews.forEach(view => {
                if (view.id === `view-${targetView}`) {
                    view.classList.add('active');
                } else {
                    view.classList.remove('active');
                }
            });

            // Re-initialize icons if needed
            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                try { window.lucide.createIcons(); } catch (e) {}
            }
        });
    });

    document.getElementById('link-view-all-bookings')?.addEventListener('click', () => {
        const bookingNav = document.querySelector('[data-view="bookings"]');
        if (bookingNav) bookingNav.click();
    });

    // --- RENDER FUNCTIONS ---

    // 1. Render Dashboard Overview (Matching Screenshot)
    async function renderDashboard() {
        if (window.HMSDatabase) {
            rooms = (await window.HMSDatabase.getRooms());
            bookings = (await window.HMSDatabase.getBookings());
            guests = (await window.HMSDatabase.getGuests());
        }

        const stats = (window.HMSDatabase && window.HMSDatabase.getDashboardStats) ? 
            window.HMSDatabase.getDashboardStats() : {
                totalRooms: 14,
                occupiedRooms: 5,
                availableRooms: 5,
                checkinsToday: 3,
                checkoutsToday: 1,
                todayRevenue: 'GHS 2,750',
                expectedArrivals: 12,
                expectedDepartures: 8,
                roomsCleaning: 2
            };

        document.getElementById('stat-total-rooms').textContent = stats.totalRooms;
        document.getElementById('stat-occupied-rooms').textContent = stats.occupiedRooms;
        document.getElementById('stat-available-rooms').textContent = stats.availableRooms;
        document.getElementById('stat-checkins').textContent = stats.checkinsToday;
        document.getElementById('stat-checkouts').textContent = stats.checkoutsToday;
        document.getElementById('stat-revenue').textContent = stats.todayRevenue;

        // Today's Activity widgets
        const arrCount = document.getElementById('act-arrivals-count');
        const arrBadge = document.getElementById('act-arrivals-badge');
        const depCount = document.getElementById('act-departures-count');
        const depBadge = document.getElementById('act-departures-badge');
        const cleanCount = document.getElementById('act-cleaning-count');
        const cleanBadge = document.getElementById('act-cleaning-badge');

        if (arrCount) arrCount.textContent = stats.expectedArrivals;
        if (arrBadge) arrBadge.textContent = stats.expectedArrivals;
        if (depCount) depCount.textContent = stats.expectedDepartures;
        if (depBadge) depBadge.textContent = stats.expectedDepartures;
        if (cleanCount) cleanCount.textContent = stats.roomsCleaning;
        if (cleanBadge) cleanBadge.textContent = stats.roomsCleaning;

        // Recent Bookings Table (Exact columns matching screenshot)
        const tbody = document.getElementById('dashboard-bookings-body');
        if (tbody) {
            tbody.innerHTML = bookings.slice(0, 5).map(b => `
                <tr>
                    <td><strong>${b.guest}</strong></td>
                    <td>Room ${b.room}</td>
                    <td><span class="badge ${getBadgeClass(b.status)}">${b.status}</span></td>
                    <td>${b.checkIn} to ${b.checkOut}</td>
                    <td>
                        <button class="tbl-btn btn-action-in" onclick="quickToggleBooking('${b.id}')">Action</button>
                    </td>
                </tr>
            `).join('');
        }
    }

    // 2. Render Bookings
    function renderBookings(filterSearch = '', filterStatus = 'ALL') {
        const tbody = document.getElementById('bookings-table-body');
        if (!tbody) return;

        let filtered = bookings.filter(b => {
            const matchesSearch = b.guest.toLowerCase().includes(filterSearch.toLowerCase()) || 
                                  b.phone.includes(filterSearch) || 
                                  b.room.toString().includes(filterSearch);
            const matchesStatus = filterStatus === 'ALL' || b.status === filterStatus;
            return matchesSearch && matchesStatus;
        });

        tbody.innerHTML = filtered.map(b => `
            <tr>
                <td><strong>${b.guest}</strong></td>
                <td>${b.phone}</td>
                <td><span class="pill pill-blue">Room ${b.room}</span></td>
                <td>${b.checkIn}</td>
                <td>${b.checkOut}</td>
                <td>${b.numGuests}</td>
                <td><span class="badge ${getBadgeClass(b.status)}">${b.status}</span></td>
                <td>
                    <button class="tbl-btn" onclick="toggleBookingStatus('${b.id}')">Toggle Status</button>
                    <button class="tbl-btn tbl-btn-danger" onclick="cancelBooking('${b.id}')">Cancel</button>
                </td>
            </tr>
        `).join('');
    }

    // 3. Render Guests
    function renderGuests(filterSearch = '') {
        const tbody = document.getElementById('guests-table-body');
        if (!tbody) return;

        let filtered = guests.filter(g => 
            g.name.toLowerCase().includes(filterSearch.toLowerCase()) ||
            g.email.toLowerCase().includes(filterSearch.toLowerCase()) ||
            g.nationality.toLowerCase().includes(filterSearch.toLowerCase())
        );

        tbody.innerHTML = filtered.map(g => `
            <tr>
                <td><strong>${g.name}</strong></td>
                <td>${g.phone}</td>
                <td>${g.email}</td>
                <td>${g.nationality}</td>
                <td><span class="badge badge-purple">${g.stays} Stays</span></td>
                <td>
                    <button class="tbl-btn" onclick="quickNewBookingForGuest('${g.name}', '${g.phone}')">New Booking</button>
                </td>
            </tr>
        `).join('');
    }

    // 4. Render Rooms
    function renderRooms(statusFilter = 'ALL') {
        const tbody = document.getElementById('rooms-table-body');
        if (!tbody) return;

        let filtered = rooms.filter(r => statusFilter === 'ALL' || r.status === statusFilter);

        // Update counts
        document.getElementById('cnt-avail').textContent = rooms.filter(r => r.status === 'Available').length;
        document.getElementById('cnt-occ').textContent = rooms.filter(r => r.status === 'Occupied').length;
        document.getElementById('cnt-res').textContent = rooms.filter(r => r.status === 'Reserved').length;
        document.getElementById('cnt-clean').textContent = rooms.filter(r => r.status === 'Cleaning').length;

        tbody.innerHTML = filtered.map(r => `
            <tr>
                <td><strong>Room ${r.id}</strong></td>
                <td>${r.type}</td>
                <td><strong>GHS ${r.price}</strong> / night</td>
                <td><span class="badge ${getRoomBadgeClass(r.status)}">${r.status}</span></td>
                <td>
                    <button class="tbl-btn" onclick="cycleRoomStatus(${r.id})">Change Status</button>
                </td>
            </tr>
        `).join('');
    }

    // 5. Render Staff (Matching Staff Management Screenshot)
    async function renderStaff(filterSearch = '') {
        const tbody = document.getElementById('staff-table-body');
        if (!tbody) return;

        let staffList = (window.HMSDatabase && window.HMSDatabase.getStaff) ? 
            (await window.HMSDatabase.getStaff()) : staff;

        let filtered = staffList.filter(s => 
            (s.name || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
            (s.position || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
            (s.department || s.dept || '').toLowerCase().includes(filterSearch.toLowerCase())
        );

        tbody.innerHTML = filtered.map(s => `
            <tr>
                <td><strong>${s.name}</strong></td>
                <td>${s.position}</td>
                <td>${s.phone || s.phoneNumber || '+233 24 000 0000'}</td>
                <td>${s.department || s.dept || 'Operations'}</td>
                <td>
                    <button class="tbl-btn" onclick="quickRecordStaffCheckIn('${s.name}', '${s.department || s.dept || 'Operations'}')">Record Check-in</button>
                </td>
            </tr>
        `).join('');
    }

    // 6. Render Attendance (Matching Staff Attendance Record Screenshot Exact 12 Rows)
    async function renderAttendance() {
        const tbody = document.getElementById('attendance-table-body');
        if (!tbody) return;

        const attList = (window.HMSDatabase && window.HMSDatabase.getAttendance) ? 
            (await window.HMSDatabase.getAttendance()) : (JSON.parse(localStorage.getItem('lapam_hms_attendance')) || []);

        tbody.innerHTML = attList.map(a => `
            <tr>
                <td><strong>${a.staffName || a.name}</strong> <small>(${a.dept || a.department || 'Staff'})</small></td>
                <td>${a.checkIn}</td>
                <td>${a.checkOut}</td>
                <td><span class="badge ${getAttendanceBadgeClass(a.status || 'Present')}">${a.status || 'Present'}</span></td>
                <td>
                    <button class="tbl-btn" onclick="quickStaffAction('${a.staffName || a.name}', 'checkIn')">Check In</button>
                    <button class="tbl-btn" onclick="quickStaffAction('${a.staffName || a.name}', 'checkOut')">Check Out</button>
                </td>
            </tr>
        `).join('');
    }

    window.quickStaffAction = function(staffName, action) {
        if (window.HMSDatabase && window.HMSDatabase.updateStaffAttendance) {
            window.HMSDatabase.updateStaffAttendance(staffName, action);
        }
        renderAttendance();
        renderAdminNotifications();
        alert(`Staff ${staffName} ${action === 'checkIn' ? 'Check-In' : 'Check-Out'} updated in database!`);
    };

    // 7. Admin Notifications Handler
    function renderAdminNotifications() {
        const notifListElem = document.getElementById('admin-notif-list');
        const badgeElem = document.getElementById('admin-nav-badge');
        if (!notifListElem || !badgeElem) return;

        let notifsStr = localStorage.getItem('lapam_hms_notifications');
        let notifs = [];
        if (!notifsStr) {
            notifs = [
                { text: 'Room 102 checked out by Front Desk', time: '10:15 AM', unread: true },
                { text: 'Low stock alert: Soap (8 pcs remaining)', time: '09:30 AM', unread: true },
                { text: 'New Booking #BK-1005 created for Bernice Kennedy', time: '08:45 AM', unread: true }
            ];
            localStorage.setItem('lapam_hms_notifications', JSON.stringify(notifs));
        } else {
            notifs = JSON.parse(notifsStr) || [];
        }

        const unreadCount = notifs.filter(n => n.unread).length;
        badgeElem.textContent = unreadCount;
        badgeElem.style.display = unreadCount > 0 ? 'flex' : 'none';

        if (notifs.length === 0) {
            notifListElem.innerHTML = `<div class="notif-item"><span class="notif-item-text" style="color:var(--color-text-muted);">No new notifications</span></div>`;
            return;
        }

        notifListElem.innerHTML = notifs.map(n => `
            <div class="notif-item ${n.unread ? 'unread' : ''}">
                <span class="notif-item-text">${n.text}</span>
                <span class="notif-item-time">${n.time}</span>
            </div>
        `).join('');
    }

    // Toggle Notification Dropdown
    const bellBtn = document.getElementById('btn-bell-toggle');
    const notifDropdown = document.getElementById('notification-dropdown');

    bellBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle('active');

        // Mark unread as read when opened
        let notifs = JSON.parse(localStorage.getItem('lapam_hms_notifications')) || [];
        notifs.forEach(n => n.unread = false);
        localStorage.setItem('lapam_hms_notifications', JSON.stringify(notifs));
        renderAdminNotifications();
    });

    document.addEventListener('click', (e) => {
        if (notifDropdown && !notifDropdown.contains(e.target) && !bellBtn.contains(e.target)) {
            notifDropdown.classList.remove('active');
        }
    });

    document.getElementById('btn-clear-notifs')?.addEventListener('click', () => {
        localStorage.setItem('lapam_hms_notifications', JSON.stringify([]));
        renderAdminNotifications();
    });

    // Real-Time Cross-Tab Synchronization
    window.addEventListener('storage', (e) => {
        if (e.key === 'lapam_hms_attendance' || e.key === 'lapam_hms_notifications') {
            renderAttendance();
            renderAdminNotifications();
        }
    });

    // --- HELPER BADGE FUNCTIONS ---
    function getBadgeClass(status) {
        switch (status) {
            case 'Checked In': return 'badge-green';
            case 'Reserved': return 'badge-amber';
            case 'Checked Out': return 'badge-gray';
            case 'Cancelled': return 'badge-red';
            default: return 'badge-gray';
        }
    }

    function getRoomBadgeClass(status) {
        switch (status) {
            case 'Available': return 'badge-green';
            case 'Occupied': return 'badge-red';
            case 'Reserved': return 'badge-purple';
            case 'Cleaning': return 'badge-blue';
            default: return 'badge-gray';
        }
    }

    function getAttendanceBadgeClass(status) {
        switch (status) {
            case 'Present': return 'badge-green';
            case 'Late': return 'badge-amber';
            case 'Absent': return 'badge-red';
            default: return 'badge-gray';
        }
    }

    // --- POPULATE ROOM SELECT IN MODAL ---
    function populateRoomSelect() {
        const select = document.getElementById('b-room-select');
        if (!select) return;
        select.innerHTML = rooms.map(r => `
            <option value="${r.id}">Room ${r.id} (${r.type} - GHS ${r.price}) - [${r.status}]</option>
        `).join('');
    }

    // --- MODAL EVENT HANDLERS ---
    const modalBooking = document.getElementById('modal-booking');
    const modalGuest = document.getElementById('modal-guest');
    const modalStaff = document.getElementById('modal-staff');

    // Open Booking Modal
    function openBookingModal() {
        populateRoomSelect();
        modalBooking.classList.add('active');
    }

    document.getElementById('btn-top-create-booking')?.addEventListener('click', openBookingModal);
    document.getElementById('qa-new-booking')?.addEventListener('click', openBookingModal);
    document.getElementById('btn-add-booking')?.addEventListener('click', openBookingModal);
    document.getElementById('close-booking-modal')?.addEventListener('click', () => modalBooking.classList.remove('active'));
    document.getElementById('cancel-booking-modal')?.addEventListener('click', () => modalBooking.classList.remove('active'));

    // Open Guest Modal
    document.getElementById('qa-add-guest')?.addEventListener('click', () => modalGuest.classList.add('active'));
    document.getElementById('btn-add-guest-modal')?.addEventListener('click', () => modalGuest.classList.add('active'));
    document.getElementById('close-guest-modal')?.addEventListener('click', () => modalGuest.classList.remove('active'));
    document.getElementById('cancel-guest-modal')?.addEventListener('click', () => modalGuest.classList.remove('active'));

    // Open Staff Modal
    document.getElementById('btn-add-staff-modal')?.addEventListener('click', () => modalStaff.classList.add('active'));
    document.getElementById('close-staff-modal')?.addEventListener('click', () => modalStaff.classList.remove('active'));
    document.getElementById('cancel-staff-modal')?.addEventListener('click', () => modalStaff.classList.remove('active'));

    // Quick Action: Check In Guest
    document.getElementById('qa-check-in')?.addEventListener('click', () => {
        const reservedBooking = bookings.find(b => b.status === 'Reserved');
        if (reservedBooking) {
            window.quickToggleBooking(reservedBooking.id);
        } else {
            alert('No pending reserved bookings found to check in.');
        }
    });

    // Quick Action: Check Out Guest
    document.getElementById('qa-check-out')?.addEventListener('click', () => {
        const checkedInBooking = bookings.find(b => b.status === 'Checked In');
        if (checkedInBooking) {
            window.quickToggleBooking(checkedInBooking.id);
        } else {
            alert('No active checked-in guests found to check out.');
        }
    });

    // Submit Booking Form with Database SQL Persistence
    document.getElementById('form-booking')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const guestName = document.getElementById('b-guest-name').value;
        const phone = document.getElementById('b-phone').value;
        const roomId = parseInt(document.getElementById('b-room-select').value);
        const numGuests = parseInt(document.getElementById('b-num-guests').value) || 1;
        const checkIn = document.getElementById('b-checkin').value;
        const checkOut = document.getElementById('b-checkout').value;
        const status = document.getElementById('b-status').value;

        if (window.HMSDatabase && window.HMSDatabase.addBooking) {
            window.HMSDatabase.addBooking({
                guest: guestName,
                phone,
                room: roomId,
                numGuests,
                checkIn,
                checkOut,
                status
            });
        }

        modalBooking.classList.remove('active');
        document.getElementById('form-booking').reset();
        refreshAllViews();
        alert(`Booking created successfully for ${guestName} (Room ${roomId})! Database updated.`);
    });

    // Submit Guest Form with Database SQL Persistence
    document.getElementById('form-guest')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('g-name').value;
        const phone = document.getElementById('g-phone').value;
        const email = document.getElementById('g-email').value || 'N/A';
        const nationality = document.getElementById('g-nationality').value || 'Ghanaian';

        if (window.HMSDatabase && window.HMSDatabase.addGuest) {
            window.HMSDatabase.addGuest({ name, phone, email, nationality, stays: 1 });
        }

        modalGuest.classList.remove('active');
        document.getElementById('form-guest').reset();
        renderGuests();
        alert(`Guest record for ${name} saved to database successfully!`);
    });

    // Submit Staff Form with Database SQL Persistence
    document.getElementById('form-staff')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('st-name').value;
        const position = document.getElementById('st-position').value;
        const phone = document.getElementById('st-phone').value;
        const dept = document.getElementById('st-department').value;

        if (window.HMSDatabase && window.HMSDatabase.addStaff) {
            window.HMSDatabase.addStaff({ name, position, phone, department: dept });
        }

        modalStaff.classList.remove('active');
        document.getElementById('form-staff').reset();
        renderStaff();
        alert(`Staff employee ${name} saved to database successfully!`);
    });

    window.quickRecordStaffCheckIn = function(name, dept) {
        if (window.HMSDatabase && window.HMSDatabase.recordStaffCheckIn) {
            window.HMSDatabase.recordStaffCheckIn(name, dept);
        }
        renderAttendance();
        renderAdminNotifications();
        alert(`Attendance Check-In recorded for ${name} (${dept})! Database updated.`);
    };

    // --- SEARCH & FILTER LISTENERS ---
    document.getElementById('booking-search')?.addEventListener('input', (e) => {
        const val = e.target.value;
        const statusVal = document.getElementById('booking-status-filter').value;
        renderBookings(val, statusVal);
    });

    document.getElementById('booking-status-filter')?.addEventListener('change', (e) => {
        const statusVal = e.target.value;
        const searchVal = document.getElementById('booking-search').value;
        renderBookings(searchVal, statusVal);
    });

    document.getElementById('guest-search')?.addEventListener('input', (e) => {
        renderGuests(e.target.value);
    });

    document.getElementById('staff-search')?.addEventListener('input', (e) => {
        renderStaff(e.target.value);
    });

    document.getElementById('global-search')?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        renderBookings(query);
        renderGuests(query);
        renderRooms();
        renderStaff(query);
    });

    // Room Status Tabs Filter
    const roomTabs = document.querySelectorAll('#room-status-tabs .filter-tab');
    roomTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            roomTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderRooms(tab.getAttribute('data-status'));
        });
    });

    // Refresh & Print Handlers
    document.getElementById('btn-refresh')?.addEventListener('click', () => {
        refreshAllViews();
        alert('Dashboard data refreshed!');
    });

    document.getElementById('btn-print')?.addEventListener('click', () => {
        window.print();
    });

    // --- GLOBAL SCOPE ACTIONS FOR TABLES ---
    window.cycleRoomStatus = async function() {
        if (window.HMSDatabase && window.HMSDatabase.getRooms) {
            rooms = (await window.HMSDatabase.getRooms());
        }
        const r = rooms.find(room => room.id === parseInt(roomId) || room.roomNumber === roomId.toString());
        if (!r) return;
        const states = ['Available', 'Occupied', 'Reserved', 'Cleaning'];
        const nextIdx = (states.indexOf(r.status) + 1) % states.length;
        const nextStatus = states[nextIdx];
        r.status = nextStatus;

        // Persist to SQL Database Backend immediately
        if (window.HMSDatabase && window.HMSDatabase.updateRoomStatus) {
            window.HMSDatabase.updateRoomStatus(r.id, nextStatus);
        }
        refreshAllViews();
    };

    window.quickToggleBooking = async function() {
        if (window.HMSDatabase && window.HMSDatabase.getBookings) {
            bookings = (await window.HMSDatabase.getBookings());
        }
        const b = bookings.find(item => item.id === bId);
        if (!b) return;
        const states = ['Checked In', 'Checked Out', 'Reserved'];
        const nextIdx = (states.indexOf(b.status) + 1) % states.length;
        const nextStatus = states[nextIdx];
        b.status = nextStatus;

        if (window.HMSDatabase && window.HMSDatabase.updateBookingStatus) {
            window.HMSDatabase.updateBookingStatus(bId, nextStatus);
        }
        refreshAllViews();
    };

    window.toggleBookingStatus = async function() {
        if (window.HMSDatabase && window.HMSDatabase.getBookings) {
            bookings = (await window.HMSDatabase.getBookings());
        }
        const b = bookings.find(item => item.id === bId);
        if (!b) return;
        const states = ['Checked In', 'Checked Out', 'Reserved'];
        const nextIdx = (states.indexOf(b.status) + 1) % states.length;
        const nextStatus = states[nextIdx];
        b.status = nextStatus;

        if (window.HMSDatabase && window.HMSDatabase.updateBookingStatus) {
            window.HMSDatabase.updateBookingStatus(bId, nextStatus);
        }
        refreshAllViews();
    };

    window.cancelBooking = function(bId) {
        if (!confirm('Are you sure you want to cancel this booking?')) return;
        if (window.HMSDatabase && window.HMSDatabase.cancelBooking) {
            window.HMSDatabase.cancelBooking(bId);
        } else {
            const b = bookings.find(item => item.id === bId);
            if (b) b.status = 'Cancelled';
        }
        refreshAllViews();
    };

    window.quickCheckIn = function(bId) {
        window.toggleBookingStatus(bId);
    };

    window.attendanceCheckIn = function(attId) {
        const item = attendance.find(a => a.id === attId);
        if (!item) return;
        const now = new Date();
        item.checkIn = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        item.status = 'Present';
        renderAttendance();
    };

    window.attendanceCheckOut = function(attId) {
        const item = attendance.find(a => a.id === attId);
        if (!item) return;
        const now = new Date();
        item.checkOut = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        renderAttendance();
    };

    window.quickNewBookingForGuest = function(name, phone) {
        document.querySelector('[data-view="bookings"]')?.click();
        openBookingModal();
        document.getElementById('b-guest-name').value = name;
        document.getElementById('b-phone').value = phone;
    };

    window.quickStaffCheckIn = function(staffName) {
        document.querySelector('[data-view="attendance"]')?.click();
        const att = attendance.find(a => a.staffName === staffName);
        if (att && window.quickStaffAction) {
            window.quickStaffAction(staffName, 'checkIn');
        }
    };

    async function refreshAllViews() {
        if (window.HMSDatabase) {
            if (window.HMSDatabase.getRooms) rooms = (await window.HMSDatabase.getRooms());
            if (window.HMSDatabase.getBookings) bookings = (await window.HMSDatabase.getBookings());
            if (window.HMSDatabase.getGuests) guests = (await window.HMSDatabase.getGuests());
            if (window.HMSDatabase.getStaff) staff = (await window.HMSDatabase.getStaff());
            if (window.HMSDatabase.getAttendance) attendance = (await window.HMSDatabase.getAttendance());
        }
        renderDashboard();
        renderBookings();
        renderGuests();
        renderRooms();
        renderStaff();
        renderAttendance();
        renderAdminNotifications();
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
        }
    }

    // Cross-tab real-time storage sync
    window.addEventListener('db_updated', async () => {
        refreshAllViews();
    });

    function showToastNotification(message, title = 'Website Booking Alert!') {
        const toast = document.createElement('div');
        toast.style.position = 'fixed';
        toast.style.top = '20px';
        toast.style.right = '20px';
        toast.style.background = 'var(--color-primary, #3b82f6)';
        toast.style.color = '#fff';
        toast.style.padding = '1rem 1.5rem';
        toast.style.borderRadius = '8px';
        toast.style.boxShadow = '0 10px 25px rgba(0,0,0,0.2)';
        toast.style.zIndex = '999999';
        toast.style.transition = 'all 0.3s ease-in-out';
        toast.style.transform = 'translateX(100%)';
        toast.innerHTML = `<strong>${title}</strong><br/>${message}`;
        document.body.appendChild(toast);
        
        setTimeout(() => toast.style.transform = 'translateX(0)', 100);
        setTimeout(() => {
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 8000);
    }

    // Server-Sent Events (SSE) Listener for Real-Time Notifications
    if (window.EventSource) {
        const evtSource = new EventSource('http://localhost:8000/api/notifications/stream');
        evtSource.onmessage = function(event) {
            try {
                const data = JSON.parse(event.data);
                if (data.type === 'NEW_BOOKING' || data.type === 'STAFF_ATTENDANCE') {
                    // Show a beautiful visual toast instead of browser alert
                    const title = data.type === 'NEW_BOOKING' ? 'Website Booking Alert!' : 'Staff Attendance Alert!';
                    showToastNotification(data.payload.message, title);

                    // Persist notification to the bell dropdown
                    let notifs = [];
                    try {
                        notifs = JSON.parse(localStorage.getItem('lapam_hms_notifications')) || [];
                    } catch(err) { notifs = []; }
                    
                    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    notifs.unshift({ text: data.payload.message, time: timeStr, unread: true });
                    localStorage.setItem('lapam_hms_notifications', JSON.stringify(notifs));
                    
                    if (typeof renderAdminNotifications === 'function') {
                        renderAdminNotifications();
                    }
                    
                    // Force a database sync to fetch the new booking
                    if (window.HMSDatabase && window.HMSDatabase.fetchLiveSync) {
                        window.HMSDatabase.fetchLiveSync();
                    } else {
                        // Fallback trigger
                        fetch('http://localhost:8000/api/data').then(r=>r.json()).then(d=>{
                           localStorage.setItem('lapam_hms_synced_db', JSON.stringify(d));
                           window.dispatchEvent(new Event('db_updated'));
                        });
                    }
                }
            } catch(e) {}
        };
    }

    // Initial Load
    refreshAllViews();
});
