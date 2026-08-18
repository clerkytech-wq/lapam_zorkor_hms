const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { Sequelize, DataTypes } = require('sequelize');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(__dirname));

// Database connection
const sequelize = new Sequelize('lapam_zorkor_hms', 'root', '12345678', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false
});

// Models Definition (Matched EXACTLY to MySQL data types)
const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  department: DataTypes.STRING, username: DataTypes.STRING, password: DataTypes.STRING, fullName: DataTypes.STRING, role: DataTypes.STRING, status: DataTypes.STRING
});
const Room = sequelize.define('Room', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  roomNumber: DataTypes.STRING, type: DataTypes.STRING, price: DataTypes.FLOAT, floor: DataTypes.STRING, status: DataTypes.STRING, specs: DataTypes.STRING, image: DataTypes.STRING
});
const Booking = sequelize.define('Booking', {
  id: { type: DataTypes.STRING, primaryKey: true },
  guest: DataTypes.STRING, phone: DataTypes.STRING, room: DataTypes.INTEGER, numGuests: DataTypes.INTEGER, checkIn: DataTypes.STRING, checkOut: DataTypes.STRING, status: DataTypes.STRING, amount: DataTypes.FLOAT
});
const Guest = sequelize.define('Guest', {
  id: { type: DataTypes.STRING, primaryKey: true },
  name: DataTypes.STRING, phone: DataTypes.STRING, email: DataTypes.STRING, nationality: DataTypes.STRING, stays: DataTypes.INTEGER
});
const Staff = sequelize.define('Staff', {
  id: { type: DataTypes.STRING, primaryKey: true },
  name: DataTypes.STRING, position: DataTypes.STRING, phone: DataTypes.STRING, department: DataTypes.STRING, status: DataTypes.STRING
}, { tableName: 'Staffs' });
const Attendance = sequelize.define('Attendance', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  staffName: DataTypes.STRING, dept: DataTypes.STRING, checkIn: DataTypes.STRING, checkOut: DataTypes.STRING, status: DataTypes.STRING
});
const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  customer: DataTypes.STRING, table: DataTypes.STRING, items: DataTypes.TEXT, price: DataTypes.FLOAT, status: DataTypes.STRING
});
const MenuItem = sequelize.define('MenuItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: DataTypes.STRING, category: DataTypes.STRING, price: DataTypes.FLOAT, status: DataTypes.STRING
});
const Table = sequelize.define('Table', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: DataTypes.STRING, seats: DataTypes.STRING, status: DataTypes.STRING
});
const InventoryItem = sequelize.define('InventoryItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: DataTypes.STRING, name: DataTypes.STRING, category: DataTypes.STRING, qty: DataTypes.INTEGER, unit: DataTypes.STRING, minStock: DataTypes.INTEGER
});
const StockInLog = sequelize.define('StockInLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  date: DataTypes.STRING, item: DataTypes.STRING, qty: DataTypes.INTEGER, unit: DataTypes.STRING, supplier: DataTypes.STRING, receivedBy: DataTypes.STRING, cost: DataTypes.FLOAT, invoice: DataTypes.STRING
});
const StockOutLog = sequelize.define('StockOutLog', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  date: DataTypes.STRING, item: DataTypes.STRING, qty: DataTypes.INTEGER, unit: DataTypes.STRING, dept: DataTypes.STRING, requestedBy: DataTypes.STRING, approvedBy: DataTypes.STRING, notes: DataTypes.TEXT
});

sequelize.authenticate().then(() => {
    console.log('Connected to MySQL Database via Sequelize.');
    // Ensure schema matches and create tables if they don't exist
    sequelize.sync({ alter: true });
}).catch(e => console.error('DB Connection Error:', e));

// ====== API Endpoints ====== //

// SSE Real-time Notifications Setup
let sseClients = [];
let notificationHistory = [];

function broadcastNotification(type, payload) {
    if (type === 'NEW_BOOKING') {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        notificationHistory.unshift({ text: payload.message, time: timeStr, unread: true });
        if (notificationHistory.length > 50) notificationHistory.pop();
    }
    const message = `data: ${JSON.stringify({ type, payload })}\n\n`;
    sseClients.forEach(client => client.res.write(message));
}

app.get('/api/notifications/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders(); // flush the headers to establish SSE

    // Create unique ID for client
    const clientId = Date.now();
    const newClient = { id: clientId, res };
    sseClients.push(newClient);

    req.on('close', () => {
        sseClients = sseClients.filter(client => client.id !== clientId);
    });
});

app.get('/api/data', async (req, res) => {
    try {
        const data = {
            users: await User.findAll(),
            rooms: await Room.findAll(),
            bookings: (await Booking.findAll()).sort((a, b) => b.createdAt - a.createdAt),
            guests: (await Guest.findAll()).sort((a, b) => b.createdAt - a.createdAt),
            staff: await Staff.findAll(),
            attendance: (await Attendance.findAll()).sort((a, b) => b.id - a.id),
            restaurant_orders: (await Order.findAll()).sort((a, b) => b.id - a.id),
            restaurant_menu: await MenuItem.findAll(),
            restaurant_tables: await Table.findAll(),
            inventory: await InventoryItem.findAll(),
            stock_in_logs: (await StockInLog.findAll()).sort((a, b) => b.id - a.id),
            stock_out_logs: (await StockOutLog.findAll()).sort((a, b) => b.id - a.id),
            notifications: notificationHistory
        };
        
        // Only format IDs if they are integers and need formatting for frontend
        data.restaurant_orders.forEach(o => {
           if(typeof o.dataValues.id === 'number') o.dataValues.id = `Order #${String(o.id).padStart(3, '0')}`;
        });
        
        res.json(data);
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

// Rooms
app.put('/api/rooms/status', async (req, res) => {
    const { roomId, status } = req.body;
    try {
        const room = await Room.findOne({ where: Sequelize.or({ id: parseInt(roomId) || 0 }, { roomNumber: String(roomId) }) });
        if (room) {
            room.status = status;
            await room.save();
            res.json({ success: true, room });
        } else {
            res.status(404).json({ success: false, message: 'Room not found' });
        }
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Bookings
app.post('/api/bookings', async (req, res) => {
    try {
        // ID is string 'BK-100X', insert exactly as received!
        const bookingData = req.body;
        const newBooking = await Booking.create(bookingData);
        
        broadcastNotification('NEW_BOOKING', {
            message: `A guest (${bookingData.guest}) just booked a room at ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
            booking: newBooking
        });

        res.json({ success: true, booking: newBooking });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/bookings/status', async (req, res) => {
    const { id, status } = req.body;
    try {
        const booking = await Booking.findByPk(id);
        if (booking) {
            booking.status = status;
            await booking.save();
            res.json({ success: true, booking });
        } else {
            res.status(404).json({ success: false, message: 'Booking not found' });
        }
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Guests
app.post('/api/guests', async (req, res) => {
    try {
        const guestData = req.body;
        const newGuest = await Guest.create(guestData);
        res.json({ success: true, guest: newGuest });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Staff
app.post('/api/staff', async (req, res) => {
    try {
        const staffData = req.body;
        const newStaff = await Staff.create(staffData);
        res.json({ success: true, staff: newStaff });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Attendance
app.post('/api/attendance', async (req, res) => {
    const { staffName, action, department } = req.body;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    try {
        // Find today's record (simplification: find the latest by this staff)
        let record = await Attendance.findOne({ where: { staffName }, order: [['id', 'DESC']] });
        if (record && action === 'checkOut') {
            // Update checkOut even if it's not '--' (they can check out multiple times)
            record.checkOut = timeStr;
            await record.save();
            
            broadcastNotification('STAFF_ATTENDANCE', {
                message: `Staff ${staffName} has just checked out at ${timeStr}.`
            });
        } else if (action === 'checkIn') {
            // If they have a record but forgot to checkout, or checking in again, just update it if it's the same day, or create new if we want.
            // But to match db.js, we will just create a new record if checkOut is not '--', or update the checkIn time if it is '--' (or if we just want to ensure they are checked in).
            // Actually, if record exists and checkOut === '--', we update the checkIn time to match db.js!
            if (record && record.checkOut === '--') {
                record.checkIn = timeStr;
                record.status = 'Present';
                await record.save();
            } else {
                record = await Attendance.create({
                    staffName: staffName,
                    dept: department || 'Staff',
                    checkIn: timeStr,
                    checkOut: '--',
                    status: 'Present'
                });
            }
            
            broadcastNotification('STAFF_ATTENDANCE', {
                message: `Staff ${staffName} (${department || 'Staff'}) has just checked in at ${timeStr}.`
            });
        }
        res.json({ success: true, record });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Restaurant
app.post('/api/restaurant/orders', async (req, res) => {
    try {
        const { id, ...orderData } = req.body;
        const newOrder = await Order.create(orderData);
        res.json({ success: true, order: newOrder });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/restaurant/orders/status', async (req, res) => {
    const { id, status } = req.body;
    try {
        let searchId = parseInt(String(id).replace('Order #', '').trim());
        const order = await Order.findByPk(searchId || parseInt(id));
        if (order) {
            order.status = status;
            await order.save();
            res.json({ success: true, order });
        } else {
            res.status(404).json({ success: false, message: 'Order not found' });
        }
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/restaurant/menu', async (req, res) => {
    try {
        const { id, ...itemData } = req.body;
        const newItem = await MenuItem.create(itemData);
        res.json({ success: true, item: newItem });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.put('/api/restaurant/tables/status', async (req, res) => {
    const { name, status } = req.body;
    try {
        const tbl = await Table.findOne({ where: { name } });
        if (tbl) {
            tbl.status = status;
            await tbl.save();
            res.json({ success: true, table: tbl });
        } else {
            res.status(404).json({ success: false, message: 'Table not found' });
        }
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// Inventory
app.post('/api/inventory', async (req, res) => {
    try {
        const { id, code, ...invData } = req.body;
        const newItem = await InventoryItem.create({ code: code || `ITM${Date.now()}`, ...invData });
        res.json({ success: true, item: newItem });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/inventory/logs/in', async (req, res) => {
    const logData = req.body;
    try {
        const newLog = await StockInLog.create(logData);
        const item = await InventoryItem.findOne({ where: { name: logData.item } });
        if (item) {
            item.qty += parseInt(logData.qty) || 0;
            await item.save();
        }
        res.json({ success: true, log: newLog });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

app.post('/api/inventory/logs/out', async (req, res) => {
    const logData = req.body;
    try {
        const newLog = await StockOutLog.create(logData);
        const item = await InventoryItem.findOne({ where: { name: logData.item } });
        if (item) {
            item.qty = Math.max(0, item.qty - (parseInt(logData.qty) || 0));
            await item.save();
        }
        res.json({ success: true, log: newLog });
    } catch (e) { res.status(500).json({ error: e.message }); }
});

// HTML Page Routes (Without extensions)
app.get('/', (req, res) => res.sendFile('index.html', { root: __dirname }));
app.get('/dashboard', (req, res) => res.sendFile('dashboard.html', { root: __dirname }));
app.get('/frontdesk', (req, res) => res.sendFile('frontdesk.html', { root: __dirname }));
app.get('/restaurant', (req, res) => res.sendFile('restaurant.html', { root: __dirname }));
app.get('/storekeeper', (req, res) => res.sendFile('storekeeper.html', { root: __dirname }));

// Start Server
app.listen(PORT, () => {
    console.log(`\n=======================================================`);
    console.log(`Lapam Zorkor HMS Server is running on http://localhost:${PORT}`);
    console.log(`Database connected and synced.`);
    console.log(`=======================================================\n`);
});
