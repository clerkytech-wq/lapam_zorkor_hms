// Front Desk Interface Logic Handler - Lapam Zorkor HMS

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Lucide icons
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch (e) {}
    }

    // --- DATA STORE (Synchronized with SQL Database Backend) ---
    let rooms = (window.HMSDatabase && window.HMSDatabase.getRooms) ? (await window.HMSDatabase.getRooms()) : [];
    let bookings = (window.HMSDatabase && window.HMSDatabase.getBookings) ? (await window.HMSDatabase.getBookings()) : [];
    let guests = (window.HMSDatabase && window.HMSDatabase.getGuests) ? (await window.HMSDatabase.getGuests()) : [];

    // --- TAB SWITCHER ---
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

            if (window.lucide && typeof window.lucide.createIcons === 'function') {
                try { window.lucide.createIcons(); } catch (e) {}
            }
        });
    });

    // --- RENDER FUNCTIONS ---

    // 1. Render Bookings
    function renderBookings(filterSearch = '', filterStatus = 'ALL') {
        const tbody = document.getElementById('fd-bookings-table-body');
        if (!tbody) return;

        let filtered = bookings.filter(b => {
            const matchesSearch = (b.guest || '').toLowerCase().includes(filterSearch.toLowerCase()) || 
                                  (b.phone || '').includes(filterSearch) || 
                                  (b.room || '').toString().includes(filterSearch);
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
                <td>${b.numGuests || 1}</td>
                <td><span class="badge ${getBadgeClass(b.status)}">${b.status}</span></td>
                <td>
                    <button class="tbl-btn" onclick="fdToggleBookingStatus('${b.id}')">Toggle Status</button>
                    <button class="tbl-btn tbl-btn-danger" onclick="fdCancelBooking('${b.id}')">Cancel</button>
                </td>
            </tr>
        `).join('');
    }

    // 2. Render Guests
    function renderGuests(filterSearch = '') {
        const tbody = document.getElementById('fd-guests-table-body');
        if (!tbody) return;

        let filtered = guests.filter(g => 
            (g.name || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
            (g.email || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
            (g.nationality || '').toLowerCase().includes(filterSearch.toLowerCase())
        );

        tbody.innerHTML = filtered.map(g => `
            <tr>
                <td><strong>${g.name}</strong></td>
                <td>${g.phone}</td>
                <td>${g.email}</td>
                <td>${g.nationality || 'Ghanaian'}</td>
                <td><span class="badge badge-purple">${g.stays || 1} Stays</span></td>
                <td>
                    <button class="tbl-btn" onclick="fdQuickNewBookingForGuest('${g.name}', '${g.phone}')">New Booking</button>
                </td>
            </tr>
        `).join('');
    }

    // 3. Render Rooms
    function renderRooms(statusFilter = 'ALL') {
        const tbody = document.getElementById('fd-rooms-table-body');
        if (!tbody) return;

        let filtered = rooms.filter(r => statusFilter === 'ALL' || r.status === statusFilter);

        // Update count badges
        const elAvail = document.getElementById('fd-cnt-avail');
        const elOcc = document.getElementById('fd-cnt-occ');
        const elRes = document.getElementById('fd-cnt-res');
        const elClean = document.getElementById('fd-cnt-clean');
        if (elAvail) elAvail.textContent = rooms.filter(r => r.status === 'Available').length;
        if (elOcc) elOcc.textContent = rooms.filter(r => r.status === 'Occupied').length;
        if (elRes) elRes.textContent = rooms.filter(r => r.status === 'Reserved').length;
        if (elClean) elClean.textContent = rooms.filter(r => r.status === 'Cleaning').length;

        tbody.innerHTML = filtered.map(r => `
            <tr>
                <td><strong>Room ${r.id}</strong></td>
                <td>${r.type}</td>
                <td><strong>GHS ${r.price}</strong> / night</td>
                <td><span class="badge ${getRoomBadgeClass(r.status)}">${r.status}</span></td>
                <td>
                    <button class="tbl-btn" onclick="fdCycleRoomStatus(${r.id})">Change Status</button>
                </td>
            </tr>
        `).join('');
    }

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

    // --- POPULATE ROOM SELECT IN MODAL ---
    function populateRoomSelect() {
        const select = document.getElementById('fd-b-room-select');
        if (!select) return;
        select.innerHTML = rooms.map(r => `
            <option value="${r.id}">Room ${r.id} (${r.type} - GHS ${r.price}) - [${r.status}]</option>
        `).join('');
    }

    // --- MODAL EVENT HANDLERS ---
    const modalBooking = document.getElementById('fd-modal-booking');
    const modalGuest = document.getElementById('fd-modal-guest');

    function openBookingModal() {
        populateRoomSelect();
        if (modalBooking) modalBooking.classList.add('active');
    }

    document.getElementById('fd-btn-create-booking')?.addEventListener('click', openBookingModal);
    document.getElementById('fd-btn-add-booking')?.addEventListener('click', openBookingModal);
    document.getElementById('fd-close-booking-modal')?.addEventListener('click', () => modalBooking?.classList.remove('active'));
    document.getElementById('fd-cancel-booking-modal')?.addEventListener('click', () => modalBooking?.classList.remove('active'));

    document.getElementById('fd-btn-add-guest-modal')?.addEventListener('click', () => modalGuest?.classList.add('active'));
    document.getElementById('fd-close-guest-modal')?.addEventListener('click', () => modalGuest?.classList.remove('active'));
    document.getElementById('fd-cancel-guest-modal')?.addEventListener('click', () => modalGuest?.classList.remove('active'));

    // Submit Booking Form with Live SQL Database Persistence
    document.getElementById('fd-form-booking')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const guestName = document.getElementById('fd-b-guest-name').value;
        const phone = document.getElementById('fd-b-phone').value;
        const roomId = parseInt(document.getElementById('fd-b-room-select').value);
        const numGuests = parseInt(document.getElementById('fd-b-num-guests').value);
        const checkIn = document.getElementById('fd-b-checkin').value;
        const checkOut = document.getElementById('fd-b-checkout').value;
        const status = document.getElementById('fd-b-status').value;

        if (window.HMSDatabase && window.HMSDatabase.addBooking) {
            window.HMSDatabase.addBooking({
                guest: guestName,
                phone: phone,
                room: roomId,
                numGuests: numGuests,
                checkIn: checkIn,
                checkOut: checkOut,
                status: status
            });
        }

        // Add guest if not exists
        if (window.HMSDatabase && window.HMSDatabase.addGuest) {
            if (!guests.some(g => (g.name || '').toLowerCase() === guestName.toLowerCase())) {
                window.HMSDatabase.addGuest({ name: guestName, phone, email: 'guest@hotel.com', nationality: 'Ghanaian', stays: 1 });
            }
        }

        modalBooking?.classList.remove('active');
        document.getElementById('fd-form-booking').reset();
        refreshAllViews();
        alert(`Booking created and saved to backend database for ${guestName}!`);
    });

    // Submit Guest Form with Live SQL Database Persistence
    document.getElementById('fd-form-guest')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('fd-g-name').value;
        const phone = document.getElementById('fd-g-phone').value;
        const email = document.getElementById('fd-g-email').value || 'N/A';
        const nationality = document.getElementById('fd-g-nationality').value || 'Ghanaian';

        if (window.HMSDatabase && window.HMSDatabase.addGuest) {
            window.HMSDatabase.addGuest({ name, phone, email, nationality, stays: 1 });
        }

        modalGuest?.classList.remove('active');
        document.getElementById('fd-form-guest').reset();
        refreshAllViews();
        alert(`Guest record for ${name} saved to backend database successfully!`);
    });

    // --- SEARCH LISTENERS ---
    document.getElementById('fd-booking-search')?.addEventListener('input', (e) => {
        const val = e.target.value;
        const statusVal = document.getElementById('fd-booking-status-filter').value;
        renderBookings(val, statusVal);
    });

    document.getElementById('fd-booking-status-filter')?.addEventListener('change', (e) => {
        const statusVal = e.target.value;
        const searchVal = document.getElementById('fd-booking-search').value;
        renderBookings(searchVal, statusVal);
    });

    document.getElementById('fd-guest-search')?.addEventListener('input', (e) => {
        renderGuests(e.target.value);
    });

    document.getElementById('fd-global-search')?.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        renderBookings(query);
        renderGuests(query);
        renderRooms();
    });

    // Room Status Tabs Filter
    const roomTabs = document.querySelectorAll('#fd-room-status-tabs .filter-tab');
    roomTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            roomTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderRooms(tab.getAttribute('data-status'));
        });
    });

    // --- GLOBAL ACTIONS ---
    window.fdCycleRoomStatus = function(roomId) {
        const r = rooms.find(room => room.id === roomId);
        if (!r) return;
        const states = ['Available', 'Occupied', 'Reserved', 'Cleaning'];
        const nextIdx = (states.indexOf(r.status) + 1) % states.length;
        const newStatus = states[nextIdx];
        if (window.HMSDatabase && window.HMSDatabase.updateRoomStatus) {
            window.HMSDatabase.updateRoomStatus(roomId, newStatus);
        }
        refreshAllViews();
    };

    window.fdToggleBookingStatus = function(bId) {
        const b = bookings.find(item => item.id === bId);
        if (!b) return;
        const newStatus = (b.status === 'Checked In') ? 'Checked Out' : 'Checked In';
        if (window.HMSDatabase && window.HMSDatabase.updateBookingStatus) {
            window.HMSDatabase.updateBookingStatus(bId, newStatus);
        }
        refreshAllViews();
    };

    window.fdCancelBooking = function(bId) {
        if (!confirm('Are you sure you want to cancel this booking?')) return;
        if (window.HMSDatabase && window.HMSDatabase.cancelBooking) {
            window.HMSDatabase.cancelBooking(bId);
        }
        refreshAllViews();
    };

    window.fdQuickBookRoom = function(roomId) {
        document.querySelector('[data-view="bookings"]')?.click();
        openBookingModal();
        const select = document.getElementById('fd-b-room-select');
        if (select) select.value = roomId;
    };

    window.fdQuickCheckInRoom = function(roomId) {
        const b = bookings.find(item => item.room === roomId);
        if (b) {
            fdToggleBookingStatus(b.id);
        } else {
            fdQuickBookRoom(roomId);
        }
    };

    window.fdQuickCheckOutRoom = function(roomId) {
        const b = bookings.find(item => item.room === roomId && item.status === 'Checked In');
        if (b) {
            fdToggleBookingStatus(b.id);
        } else {
            alert(`Room ${roomId} checked out!`);
        }
    };

    window.fdQuickNewBookingForGuest = function(name, phone) {
        document.querySelector('[data-view="bookings"]')?.click();
        openBookingModal();
        const elName = document.getElementById('fd-b-guest-name');
        const elPhone = document.getElementById('fd-b-phone');
        if (elName) elName.value = name;
        if (elPhone) elPhone.value = phone;
    };
    function renderFrontdeskNotifications() {
        const notifListElem = document.getElementById('fd-notif-list');
        const badgeElem = document.getElementById('fd-nav-badge');
        if (!notifListElem || !badgeElem) return;

        let notifsStr = localStorage.getItem('lapam_hms_notifications');
        let notifs = [];
        if (!notifsStr) {
            notifs = [
                { text: 'Room 102 checked out by Front Desk', time: '10:15 AM', unread: true },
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
    const bellBtn = document.getElementById('fd-btn-bell-toggle');
    const notifDropdown = document.getElementById('fd-notification-dropdown');

    bellBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle('active');

        // Mark unread as read when opened
        let notifs = JSON.parse(localStorage.getItem('lapam_hms_notifications')) || [];
        notifs.forEach(n => n.unread = false);
        localStorage.setItem('lapam_hms_notifications', JSON.stringify(notifs));
        renderFrontdeskNotifications();
    });

    document.addEventListener('click', (e) => {
        if (notifDropdown && !notifDropdown.contains(e.target) && !bellBtn.contains(e.target)) {
            notifDropdown.classList.remove('active');
        }
    });

    document.getElementById('fd-btn-clear-notifs')?.addEventListener('click', () => {
        localStorage.setItem('lapam_hms_notifications', JSON.stringify([]));
        renderFrontdeskNotifications();
    });

    async function refreshAllViews() {
        if (window.HMSDatabase) {
            if (window.HMSDatabase.getRooms) rooms = (await window.HMSDatabase.getRooms());
            if (window.HMSDatabase.getBookings) bookings = (await window.HMSDatabase.getBookings());
            if (window.HMSDatabase.getGuests) guests = (await window.HMSDatabase.getGuests());
        }
        renderBookings();
        renderGuests();
        renderRooms();
        renderFrontdeskNotifications();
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
                    
                    let notifs = [];
                    try {
                        notifs = JSON.parse(localStorage.getItem('lapam_hms_notifications')) || [];
                    } catch(err) { notifs = []; }
                    
                    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    notifs.unshift({ text: data.payload.message, time: timeStr, unread: true });
                    localStorage.setItem('lapam_hms_notifications', JSON.stringify(notifs));
                    
                    if (typeof renderFrontdeskNotifications === 'function') {
                        renderFrontdeskNotifications();
                    }

                    if (window.HMSDatabase && window.HMSDatabase.fetchLiveSync) {
                        window.HMSDatabase.fetchLiveSync();
                    } else {
                        fetch('http://localhost:8000/api/data').then(r=>r.json()).then(d=>{
                           localStorage.setItem('lapam_hms_synced_db', JSON.stringify(d));
                           window.dispatchEvent(new Event('db_updated'));
                        });
                    }
                }
            } catch(e) {}
        };
    }

    refreshAllViews();
});
