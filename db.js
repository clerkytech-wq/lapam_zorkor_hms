// ==============================================================================
// Lapam Zorkor HMS - Universal Database Client & REST API Connector (db.js)
// Connects all frontend portals to the live backend server and persistent database
// ==============================================================================

const Database = (() => {
    // 1. Initial Local State Fallbacks (Mirrored from SQL Database)
    let state = {
        users: [
            { department: 'Administrator', username: 'admin', password: 'admin@lapam123', fullName: 'System Administrator', role: 'Admin', status: 'Active' },
            { department: 'Front desk', username: 'frontdesk', password: 'frontdesk@123', fullName: 'Front Desk Reception', role: 'Receptionist', status: 'Active' },
            { department: 'Restaurant / Bar', username: 'restaurant', password: 'restaurant@123', fullName: 'Restaurant & Bar Manager', role: 'F&B Manager', status: 'Active' },
            { department: 'Storekeeper', username: 'storekeeper', password: 'storekeeper@123', fullName: 'Storekeeper Manager', role: 'Storekeeper', status: 'Active' }
        ],
        rooms: [
            { id: 101, roomNumber: '101', type: 'Single Standard', price: 200, floor: 'Floor 1', status: 'Available', specs: 'Queen Bed • En-suite Bathroom • High-Speed WiFi', image: 'standard.jpeg' },
            { id: 102, roomNumber: '102', type: 'Double Executive', price: 300, floor: 'Floor 1', status: 'Occupied', specs: 'King Bed • Workstation • Smart TV', image: 'deluxe.jpeg' },
            { id: 103, roomNumber: '103', type: 'Luxury Suite', price: 500, floor: 'Floor 1', status: 'Cleaning', specs: 'Spacious Suite • Mini Fridge • Premium AC', image: 'suite.jpeg' },
            { id: 104, roomNumber: '104', type: 'Single Standard', price: 200, floor: 'Floor 1', status: 'Available', specs: 'Queen Bed • En-suite Bathroom • High-Speed WiFi', image: 'standard.jpeg' },
            { id: 105, roomNumber: '105', type: 'Double Executive', price: 300, floor: 'Floor 1', status: 'Occupied', specs: 'King Bed • Lounge Area • Workstation', image: 'deluxe.jpeg' },
            { id: 106, roomNumber: '106', type: 'Presidential Suite', price: 600, floor: 'Floor 1', status: 'Reserved', specs: 'Master Suite • Balcony View • Butler Service', image: 'executive.jpeg' },
            { id: 201, roomNumber: '201', type: 'Single Standard', price: 200, floor: 'Floor 2', status: 'Occupied', specs: 'Queen Bed • High-Speed WiFi', image: 'standard.jpeg' },
            { id: 202, roomNumber: '202', type: 'Double Executive', price: 300, floor: 'Floor 2', status: 'Available', specs: 'Two Twin Beds • Workstation • Smart TV', image: 'deluxe.jpeg' },
            { id: 203, roomNumber: '203', type: 'Luxury Suite', price: 500, floor: 'Floor 2', status: 'Reserved', specs: 'Panoramic View • Coffee Bar • Jacuzzi', image: 'suite.jpeg' },
            { id: 204, roomNumber: '204', type: 'Double Executive', price: 300, floor: 'Floor 2', status: 'Occupied', specs: 'King Bed • Balcony View • Smart TV', image: 'deluxe.jpeg' },
            { id: 205, roomNumber: '205', type: 'Presidential Suite', price: 850, floor: 'Floor 2', status: 'Occupied', specs: 'Grand Presidential Suite • Private Dining', image: 'suite.jpeg' },
            { id: 301, roomNumber: '301', type: 'Single Standard', price: 220, floor: 'Floor 3', status: 'Cleaning', specs: 'Single Standard • City View • AC', image: 'standard.jpeg' },
            { id: 302, roomNumber: '302', type: 'Double Executive', price: 320, floor: 'Floor 3', status: 'Available', specs: 'Executive King • Lounge Area • Workstation', image: 'executive.jpeg' },
            { id: 303, roomNumber: '303', type: 'Luxury Suite', price: 550, floor: 'Floor 3', status: 'Available', specs: 'Luxury Suite • Balcony View • Jacuzzi', image: 'suite.jpeg' }
        ],
        bookings: [
            { id: 'BK-1001', guest: 'John Doe', phone: '+233 24 111 2233', room: 102, numGuests: 2, checkIn: '2026-08-05', checkOut: '2026-08-09', status: 'Checked In', amount: 1200 },
            { id: 'BK-1002', guest: 'Mary Smith', phone: '+233 20 444 5566', room: 203, numGuests: 1, checkIn: '2026-08-06', checkOut: '2026-08-10', status: 'Reserved', amount: 2000 },
            { id: 'BK-1003', guest: 'Kwame Mensah', phone: '+233 55 999 8877', room: 105, numGuests: 2, checkIn: '2026-08-04', checkOut: '2026-08-07', status: 'Checked In', amount: 900 },
            { id: 'BK-1004', guest: 'Abena Osei', phone: '+233 27 333 2211', room: 205, numGuests: 3, checkIn: '2026-08-06', checkOut: '2026-08-12', status: 'Checked In', amount: 5100 },
            { id: 'BK-1005', guest: 'Bernice Kennedy', phone: '+233 24 888 7766', room: 106, numGuests: 2, checkIn: '2026-08-07', checkOut: '2026-08-11', status: 'Reserved', amount: 2400 },
            { id: 'BK-1006', guest: 'Peter Gross', phone: '+1 415 555 0199', room: 201, numGuests: 1, checkIn: '2026-08-02', checkOut: '2026-08-06', status: 'Checked Out', amount: 800 }
        ],
        guests: [
            { id: 'G-101', name: 'John Doe', phone: '+233 24 111 2233', email: 'johndoe@example.com', nationality: 'American', stays: 3 },
            { id: 'G-102', name: 'Mary Smith', phone: '+233 20 444 5566', email: 'mary.smith@example.com', nationality: 'British', stays: 1 },
            { id: 'G-103', name: 'Kwame Mensah', phone: '+233 55 999 8877', email: 'kmensah@ghana.com', nationality: 'Ghanaian', stays: 5 },
            { id: 'G-104', name: 'Abena Osei', phone: '+233 27 333 2211', email: 'a.osei@gmail.com', nationality: 'Ghanaian', stays: 2 },
            { id: 'G-105', name: 'Peter Gross', phone: '+1 415 555 0199', email: 'peter.gross@tech.com', nationality: 'German', stays: 4 }
        ],
        staff: [
            { id: 'ST-101', name: 'Sarah Appiah', position: 'Senior Receptionist', phone: '+233 24 222 3344', department: 'Front Desk', status: 'Active' },
            { id: 'ST-102', name: 'Kofi Owusu', position: 'Head Accountant', phone: '+233 20 888 1122', department: 'Accounting', status: 'Active' },
            { id: 'ST-103', name: 'Grace Addo', position: 'Housekeeping Lead', phone: '+233 55 444 9900', department: 'Housekeeping', status: 'Active' },
            { id: 'ST-104', name: 'Emmanuel Tetteh', position: 'Bar & Restaurant Lead', phone: '+233 27 666 5544', department: 'Restaurant / Bar', status: 'Active' },
            { id: 'ST-105', name: 'Daniel Boateng', position: 'Maintenance Technician', phone: '+233 24 777 0011', department: 'Maintenance', status: 'Active' }
        ],
        attendance: [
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
        ],
        restaurant_orders: [
            { id: 'Order #001', customer: 'Room 105', table: 'Room Service', items: 'Fried Rice x2', price: 120, status: 'Preparing' },
            { id: 'Order #002', customer: 'Walk-in', table: 'Table 4', items: 'Banku & Tilapia', price: 90, status: 'Served' },
            { id: 'Order #003', customer: 'Room 204', table: 'Room Service', items: 'Jollof Rice & Chicken x1, Club Beer x2', price: 115, status: 'Completed' },
            { id: 'Order #004', customer: 'Walk-in', table: 'Table 1', items: 'Grilled Chicken Wings', price: 80, status: 'Preparing' },
            { id: 'Order #005', customer: 'Room 305', table: 'Room Service', items: 'Fresh Fruit Juice x2', price: 60, status: 'Completed' }
        ],
        restaurant_menu: [
            { id: 'M-01', name: 'Fried Rice & Chicken', category: 'Food', price: 60, status: 'Available' },
            { id: 'M-02', name: 'Banku & Tilapia', category: 'Food', price: 90, status: 'Available' },
            { id: 'M-03', name: 'Jollof Rice & Chicken', category: 'Food', price: 65, status: 'Available' },
            { id: 'M-04', name: 'Grilled Chicken Wings', category: 'Food', price: 80, status: 'Available' },
            { id: 'M-05', name: 'Club Beer (Large)', category: 'Drinks', price: 25, status: 'Available' },
            { id: 'M-06', name: 'Mineral Water (750ml)', category: 'Beverages', price: 10, status: 'Available' },
            { id: 'M-07', name: 'Fresh Fruit Juice', category: 'Beverages', price: 30, status: 'Available' },
            { id: 'M-08', name: 'French Fries & Dip', category: 'Snacks', price: 40, status: 'Available' }
        ],
        restaurant_tables: [
            { name: 'Table 1', seats: 4, status: 'Occupied' },
            { name: 'Table 2', seats: 2, status: 'Available' },
            { name: 'Table 3', seats: 4, status: 'Available' },
            { name: 'Table 4', seats: 4, status: 'Occupied' },
            { name: 'Table 5', seats: 6, status: 'Available' },
            { name: 'Table 6', seats: 4, status: 'Reserved' },
            { name: 'Table 7', seats: 2, status: 'Available' },
            { name: 'Table 8', seats: 4, status: 'Available' },
            { name: 'Table 9', seats: 6, status: 'Occupied' },
            { name: 'Table 10', seats: 4, status: 'Available' },
            { name: 'Table 11', seats: 2, status: 'Available' },
            { name: 'Table 12', seats: 8, status: 'Occupied' },
            { name: 'Room Service', seats: '--', status: 'Active' }
        ],
        inventory: [
            { code: 'ITM001', name: 'Bath Towel', category: 'Housekeeping Supplies', qty: 120, unit: 'pcs', minStock: 30 },
            { code: 'ITM002', name: 'Rice', category: 'Kitchen Supplies', qty: 50, unit: 'kg', minStock: 20 },
            { code: 'ITM003', name: 'Soap', category: 'Housekeeping Supplies', qty: 8, unit: 'pcs', minStock: 20 },
            { code: 'ITM004', name: 'Mineral Water', category: 'Restaurant & Bar', qty: 140, unit: 'cartons', minStock: 40 },
            { code: 'ITM005', name: 'Liquid Detergent', category: 'Cleaning Chemicals', qty: 5, unit: 'litres', minStock: 15 },
            { code: 'ITM006', name: 'LED Light Bulbs', category: 'Electrical Items', qty: 0, unit: 'pcs', minStock: 10 },
            { code: 'ITM007', name: 'A4 Printing Paper', category: 'Office Supplies', qty: 25, unit: 'packs', minStock: 5 },
            { code: 'ITM008', name: 'Shampoo Bottles', category: 'Toiletries', qty: 200, unit: 'bottles', minStock: 50 },
            { code: 'ITM009', name: 'Bed Sheets (King)', category: 'Housekeeping Supplies', qty: 65, unit: 'pcs', minStock: 20 },
            { code: 'ITM010', name: 'Cooking Oil', category: 'Kitchen Supplies', qty: 30, unit: 'litres', minStock: 10 }
        ],
        stock_in_logs: [
            { date: '05 Aug 2026', item: 'Mineral Water', qty: 50, unit: 'cartons', supplier: 'AquaPure Ltd', receivedBy: 'Storekeeper Manager', cost: 1200, invoice: 'INV-889' },
            { date: '04 Aug 2026', item: 'Rice', qty: 100, unit: 'kg', supplier: 'Ghana Grain Co.', receivedBy: 'Storekeeper Manager', cost: 1800, invoice: 'INV-772' },
            { date: '02 Aug 2026', item: 'Bath Towel', qty: 150, unit: 'pcs', supplier: 'Textiles Ghana Ltd', receivedBy: 'Storekeeper Manager', cost: 3000, invoice: 'INV-501' }
        ],
        stock_out_logs: [
            { date: '05 Aug 2026', item: 'Bed Sheets (King)', qty: 10, unit: 'pcs', dept: 'Housekeeping', requestedBy: 'Grace Addo', approvedBy: 'Kofi Owusu', notes: 'Linen refresh floor 2' },
            { date: '05 Aug 2026', item: 'Rice', qty: 20, unit: 'kg', dept: 'Kitchen', requestedBy: 'Chef Mensah', approvedBy: 'Kofi Owusu', notes: 'Dinner service prep' },
            { date: '04 Aug 2026', item: 'Soap', qty: 30, unit: 'pcs', dept: 'Housekeeping', requestedBy: 'Grace Addo', approvedBy: 'Storekeeper', notes: 'Room restocking' }
        ]
    };

    // Load from server on startup
    function fetchLiveSync() {
        if (typeof fetch !== 'undefined') {
            fetch('http://localhost:8000/api/data')
                .then(r => r.json())
                .then(data => {
                    if (data && data.rooms) {
                        state = data;
                        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(data));
                        
                        // Sync Backend Notifications
                        if (data.notifications && data.notifications.length > 0) {
                            let localNotifs = [];
                            try {
                                localNotifs = JSON.parse(localStorage.getItem('lapam_hms_notifications')) || [];
                            } catch(e) {}
                            
                            // Merge backend into local (keeping local unread status if it exists)
                            data.notifications.forEach(bn => {
                                const exists = localNotifs.find(ln => ln.text === bn.text && ln.time === bn.time);
                                if (!exists) {
                                    localNotifs.push(bn);
                                }
                            });
                            // Sort by time (descending) assuming simple push is enough for now, or just replace if we trust backend
                            // Better yet, just prepend any that don't exist
                            
                            // Actually, since backend maintains the order (newest first), let's just use it but preserve unread
                            const mergedNotifs = data.notifications.map(bn => {
                                const existing = localNotifs.find(ln => ln.text === bn.text && ln.time === bn.time);
                                return existing ? existing : bn;
                            });
                            
                            localStorage.setItem('lapam_hms_notifications', JSON.stringify(mergedNotifs));
                        }

                        window.dispatchEvent(new Event('db_updated'));
                    }
                })
                .catch(() => {
                    // Fallback to stored cache if server offline
                    const cached = localStorage.getItem('lapam_hms_synced_db');
                    if (cached) {
                        try { state = JSON.parse(cached); } catch (e) {}
                    }
                });
        }
    }
    fetchLiveSync();

    // Helper for API POST/PUT
    function apiCall(endpoint, method, payload) {
        if (typeof fetch !== 'undefined') {
            const url = endpoint.startsWith('http') ? endpoint : `http://localhost:8000${endpoint}`;
            return fetch(url, {
                method: method,
                headers: { 'Content-Type': 'application/json' },
                body: payload ? JSON.stringify(payload) : null
            }).then(r => r.json()).catch(err => console.error('API Error:', err));
        }
        return Promise.resolve(null);
    }

    // --- AUTHENTICATION ---
    function authenticate(department, username, password) {
        const u = state.users.find(user => 
            user.department.toLowerCase() === department.toLowerCase() &&
            user.username.toLowerCase() === username.toLowerCase() &&
            user.password === password
        );
        if (u) return { success: true, user: u };
        return { success: false, message: 'Invalid Department, Username, or Password' };
    }

    function getDepartmentUsers() {
        return state.users;
    }

    // --- 1. ROOMS REPOSITORY ---
    function getRooms() {
        return state.rooms;
    }

    function updateRoomStatus(roomId, newStatus) {
        const room = state.rooms.find(r => r.id === parseInt(roomId) || r.roomNumber === roomId.toString());
        if (room) {
            room.status = newStatus;
            apiCall('/api/rooms/status', 'PUT', { roomId, status: newStatus });
            localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
            return { success: true, room };
        }
        return { success: false, message: 'Room not found' };
    }

    // --- 2. BOOKINGS REPOSITORY ---
    function getBookings() {
        return state.bookings;
    }

    function addBooking(bData) {
        const newBooking = {
            id: bData.id || `BK-${1000 + state.bookings.length + 1}`,
            guest: bData.guest,
            phone: bData.phone,
            room: parseInt(bData.room),
            numGuests: parseInt(bData.numGuests) || 1,
            checkIn: bData.checkIn,
            checkOut: bData.checkOut,
            status: bData.status || 'Reserved',
            amount: parseFloat(bData.amount) || 900
        };
        state.bookings.unshift(newBooking);
        updateRoomStatus(newBooking.room, (newBooking.status === 'Checked In') ? 'Occupied' : 'Reserved');
        apiCall('/api/bookings', 'POST', newBooking);
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
        return { success: true, booking: newBooking };
    }

    function updateBookingStatus(bId, newStatus) {
        const booking = state.bookings.find(b => b.id === bId);
        if (booking) {
            booking.status = newStatus;
            apiCall('/api/bookings/status', 'PUT', { id: bId, status: newStatus });
            if (newStatus === 'Checked In') updateRoomStatus(booking.room, 'Occupied');
            else if (newStatus === 'Reserved') updateRoomStatus(booking.room, 'Reserved');
            else if (newStatus === 'Checked Out' || newStatus === 'Cancelled') updateRoomStatus(booking.room, 'Available');
            localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
            return { success: true, booking };
        }
        return { success: false, message: 'Booking not found' };
    }

    function cancelBooking(bId) {
        return updateBookingStatus(bId, 'Cancelled');
    }

    // --- 3. GUESTS REPOSITORY ---
    function getGuests() {
        return state.guests;
    }

    function addGuest(gData) {
        const newGuest = {
            id: gData.id || `G-${100 + state.guests.length + 1}`,
            name: gData.name,
            phone: gData.phone,
            email: gData.email || 'guest@example.com',
            nationality: gData.nationality || 'Ghanaian',
            stays: parseInt(gData.stays) || 1
        };
        state.guests.unshift(newGuest);
        apiCall('/api/guests', 'POST', newGuest);
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
        return { success: true, guest: newGuest };
    }

    // --- 4. STAFF REPOSITORY ---
    function getStaff() {
        return state.staff;
    }

    function addStaff(sData) {
        const newStaff = {
            id: sData.id || `ST-${100 + state.staff.length + 1}`,
            name: sData.name,
            position: sData.position,
            phone: sData.phone || '+233 24 000 0000',
            department: sData.department || 'Operations',
            status: sData.status || 'Active'
        };
        state.staff.unshift(newStaff);
        apiCall('/api/staff', 'POST', newStaff);
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
        return { success: true, staff: newStaff };
    }

    // --- 5. ATTENDANCE REPOSITORY ---
    function getAttendance() {
        return state.attendance;
    }

    function recordStaffCheckIn(staffName, department) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        let record = state.attendance.find(a => (a.staffName || a.name || '').toLowerCase() === (staffName || '').toLowerCase());
        if (record) {
            record.checkIn = timeStr;
            record.status = 'Present';
        } else {
            record = {
                staffName: staffName,
                name: staffName,
                dept: department || 'Staff',
                department: department || 'Staff',
                checkIn: timeStr,
                checkOut: '--',
                status: 'Present'
            };
            state.attendance.unshift(record);
        }
        apiCall('/api/attendance', 'POST', { staffName, action: 'checkIn', department });
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
        window.dispatchEvent(new Event('db_updated'));

        return { success: true, record };
    }

    function updateStaffAttendance(staffName, action) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const record = state.attendance.find(a => (a.staffName || a.name || '').toLowerCase() === (staffName || '').toLowerCase());
        if (record) {
            if (action === 'checkIn') {
                record.checkIn = timeStr;
                record.status = 'Present';
            } else if (action === 'checkOut') {
                record.checkOut = timeStr;
            }
            apiCall('/api/attendance', 'POST', { staffName, action });
            localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
            window.dispatchEvent(new Event('db_updated'));

            return { success: true, record };
        }
        return { success: false, message: 'Record not found' };
    }

    // --- 6. RESTAURANT ORDERS REPOSITORY ---
    function getOrders() {
        return state.restaurant_orders;
    }

    function addOrder(orderData) {
        const newOrder = {
            id: orderData.id || `Order #${String(state.restaurant_orders.length + 1).padStart(3, '0')}`,
            customer: orderData.customer,
            table: orderData.table,
            items: orderData.items,
            price: parseFloat(orderData.price) || 50,
            status: orderData.status || 'Preparing'
        };
        state.restaurant_orders.unshift(newOrder);
        apiCall('/api/restaurant/orders', 'POST', newOrder);
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
        return { success: true, order: newOrder };
    }

    function updateOrderStatus(orderId, newStatus) {
        const order = state.restaurant_orders.find(o => o.id === orderId);
        if (order) {
            order.status = newStatus;
            apiCall('/api/restaurant/orders/status', 'PUT', { id: orderId, status: newStatus });
            localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
            return { success: true, order };
        }
        return { success: false, message: 'Order not found' };
    }

    // --- 7. RESTAURANT MENU REPOSITORY ---
    function getMenu() {
        return state.restaurant_menu;
    }

    function addMenuItem(mItem) {
        const newItem = {
            id: mItem.id || `M-${String(state.restaurant_menu.length + 1).padStart(2, '0')}`,
            name: mItem.name,
            category: mItem.category || 'Food',
            price: parseFloat(mItem.price) || 20,
            status: mItem.status || 'Available'
        };
        state.restaurant_menu.unshift(newItem);
        apiCall('/api/restaurant/menu', 'POST', newItem);
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
        return { success: true, item: newItem };
    }

    // --- 8. RESTAURANT TABLES REPOSITORY ---
    function getTables() {
        return state.restaurant_tables;
    }

    function updateTableStatus(tableName, newStatus) {
        const tbl = state.restaurant_tables.find(t => t.name === tableName);
        if (tbl) {
            tbl.status = newStatus;
            apiCall('/api/restaurant/tables/status', 'PUT', { name: tableName, status: newStatus });
            localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
            return { success: true, table: tbl };
        }
        return { success: false, message: 'Table not found' };
    }

    // --- 9. INVENTORY REPOSITORY ---
    function getInventory() {
        return state.inventory;
    }

    function addInventoryItem(invData) {
        const newItem = {
            code: invData.code || `ITM${String(state.inventory.length + 1).padStart(3, '0')}`,
            name: invData.name,
            category: invData.category || 'Housekeeping Supplies',
            qty: parseInt(invData.qty) || 0,
            unit: invData.unit || 'pcs',
            minStock: parseInt(invData.minStock) || 10
        };
        state.inventory.unshift(newItem);
        apiCall('/api/inventory', 'POST', newItem);
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
        return { success: true, item: newItem };
    }

    // --- 10. STOCK LOGS REPOSITORY ---
    function getStockInLogs() {
        return state.stock_in_logs;
    }

    function addStockInLog(logData) {
        state.stock_in_logs.unshift(logData);
        const item = state.inventory.find(i => i.name.toLowerCase() === (logData.item || '').toLowerCase());
        if (item) {
            item.qty += parseInt(logData.qty) || 0;
        }
        apiCall('/api/inventory/logs/in', 'POST', logData);
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
        return { success: true, log: logData };
    }

    function getStockOutLogs() {
        return state.stock_out_logs;
    }

    function addStockOutLog(logData) {
        state.stock_out_logs.unshift(logData);
        const item = state.inventory.find(i => i.name.toLowerCase() === (logData.item || '').toLowerCase());
        if (item) {
            item.qty = Math.max(0, item.qty - (parseInt(logData.qty) || 0));
        }
        apiCall('/api/inventory/logs/out', 'POST', logData);
        localStorage.setItem('lapam_hms_synced_db', JSON.stringify(state));
                        window.dispatchEvent(new Event('db_updated'));
        return { success: true, log: logData };
    }

    // --- DASHBOARD METRICS CALCULATION ---
    function getDashboardStats() {
        const rList = getRooms();
        const bList = getBookings();
        return {
            totalRooms: rList.length,
            occupiedRooms: rList.filter(r => r.status === 'Occupied').length,
            availableRooms: rList.filter(r => r.status === 'Available').length,
            reservedRooms: rList.filter(r => r.status === 'Reserved').length,
            cleaningRooms: rList.filter(r => r.status === 'Cleaning').length,
            checkinsToday: bList.filter(b => b.status === 'Checked In').length,
            checkoutsToday: bList.filter(b => b.status === 'Checked Out').length,
            todayRevenue: 'GHS 2,750',
            expectedArrivals: 12,
            expectedDepartures: 8,
            roomsCleaning: rList.filter(r => r.status === 'Cleaning').length || 2
        };
    }

    // Public API
    return {
        fetchLiveSync,
        authenticate,
        getDepartmentUsers,
        getRooms,
        updateRoomStatus,
        getBookings,
        addBooking,
        updateBookingStatus,
        cancelBooking,
        getGuests,
        addGuest,
        getStaff,
        addStaff,
        getAttendance,
        recordStaffCheckIn,
        updateStaffAttendance,
        getOrders,
        addOrder,
        updateOrderStatus,
        getMenu,
        addMenuItem,
        getTables,
        updateTableStatus,
        getInventory,
        addInventoryItem,
        getStockInLogs,
        addStockInLog,
        getStockOutLogs,
        addStockOutLog,
        getDashboardStats
    };
})();

// Global Export
if (typeof window !== 'undefined') {
    window.HMSDatabase = Database;
}
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Database;
}
