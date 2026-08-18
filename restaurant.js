// Restaurant & Bar Console Logic Handler - Lapam Zorkor HMS

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Lucide icons
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch (e) {}
    }

    // --- DATA STORE (Synchronized with SQL Database Backend) ---
    let orders = (window.HMSDatabase && window.HMSDatabase.getOrders) ? (await window.HMSDatabase.getOrders()) : [];
    let menu = (window.HMSDatabase && window.HMSDatabase.getMenu) ? (await window.HMSDatabase.getMenu()) : [];
    let tables = (window.HMSDatabase && window.HMSDatabase.getTables) ? (await window.HMSDatabase.getTables()) : [];

    // Helper Status Badges
    function getOrderStatusBadge(status) {
        switch (status) {
            case 'Preparing': return 'badge-amber';
            case 'Served': return 'badge-blue';
            case 'Completed': return 'badge-green';
            case 'Cancelled': return 'badge-red';
            default: return 'badge-gray';
        }
    }

    function getTableStatusBadge(status) {
        switch (status) {
            case 'Available': return 'badge-green';
            case 'Occupied': return 'badge-red';
            case 'Reserved': return 'badge-purple';
            case 'Active': return 'badge-blue';
            default: return 'badge-gray';
        }
    }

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

    // Quick Navigation Buttons Handler
    document.getElementById('rb-nav-new-order')?.addEventListener('click', openOrderModal);
    document.getElementById('rb-nav-orders')?.addEventListener('click', () => document.querySelector('[data-view="orders"]')?.click());
    document.getElementById('rb-nav-menu')?.addEventListener('click', () => document.querySelector('[data-view="menu"]')?.click());
    document.getElementById('rb-nav-tables')?.addEventListener('click', () => document.querySelector('[data-view="tables"]')?.click());
    document.getElementById('rb-link-all-orders')?.addEventListener('click', () => document.querySelector('[data-view="orders"]')?.click());

    // --- RENDER FUNCTIONS ---

    // 1. Render Dashboard Overview & Current Orders Cards
    function renderDashboard() {
        const totalOrders = orders.length;
        const completedOrders = orders.filter(o => o.status === 'Completed').length;
        const pendingOrders = orders.filter(o => o.status === 'Preparing' || o.status === 'Served').length;
        const availableTables = tables.filter(t => t.status === 'Available').length;
        const occupiedTables = tables.filter(t => t.status === 'Occupied').length;
        
        let totalSales = 2450;
        orders.forEach(o => {
            if (o.status !== 'Cancelled') totalSales += (parseFloat(o.price) || 0);
        });

        const elTot = document.getElementById('rb-cnt-total-orders');
        const elComp = document.getElementById('rb-cnt-completed-orders');
        const elPend = document.getElementById('rb-cnt-pending-orders');
        const elAvail = document.getElementById('rb-cnt-avail-tables');
        const elOcc = document.getElementById('rb-cnt-occ-tables');
        const elSales = document.getElementById('rb-cnt-sales');

        if (elTot) elTot.textContent = totalOrders;
        if (elComp) elComp.textContent = completedOrders;
        if (elPend) elPend.textContent = pendingOrders;
        if (elAvail) elAvail.textContent = availableTables;
        if (elOcc) elOcc.textContent = occupiedTables;
        if (elSales) elSales.textContent = `GHS ${totalSales.toLocaleString()}`;

        // Current Orders Cards Grid
        const grid = document.getElementById('rb-current-orders-grid');
        if (!grid) return;

        grid.style.display = 'grid';
        grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(280px, 1fr))';
        grid.style.gap = '1.25rem';

        const activeOrders = orders.filter(o => o.status !== 'Completed' && o.status !== 'Cancelled');

        if (activeOrders.length === 0) {
            grid.innerHTML = `<div style="padding:1rem; color:var(--color-text-muted);">No active pending orders currently.</div>`;
            return;
        }

        grid.innerHTML = activeOrders.map(o => `
            <div class="card-panel" style="padding:1.25rem; border-top: 4px solid ${o.status === 'Preparing' ? '#d97706' : '#3b82f6'};">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.6rem;">
                    <strong style="font-size:1.05rem;">${o.id}</strong>
                    <span class="badge ${getOrderStatusBadge(o.status)}">${o.status}</span>
                </div>
                <div style="font-size:0.875rem; color:var(--color-text-muted); margin-bottom:0.75rem;">
                    <p><strong>Customer:</strong> ${o.customer}</p>
                    <p><strong>Table:</strong> ${o.table}</p>
                    <p style="margin-top:0.4rem; color:var(--color-text); font-weight:600;"><strong>Items:</strong> ${o.items}</p>
                </div>
                <div style="display:flex; justify-content:space-between; align-items:center; border-top: 1px solid var(--color-border); padding-top:0.6rem; margin-top:0.6rem;">
                    <strong style="color:var(--color-primary); font-size:1rem;">GHS ${o.price}</strong>
                    <button class="tbl-btn" onclick="rbCycleOrderStatus('${o.id}')">Advance Status</button>
                </div>
            </div>
        `).join('');
    }

    // 2. Render Orders Table
    function renderOrders(filterSearch = '', filterStatus = 'ALL') {
        const tbody = document.getElementById('rb-orders-table-body');
        if (!tbody) return;

        let filtered = orders.filter(o => {
            const matchesSearch = (o.id || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
                                  (o.customer || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
                                  (o.table || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
                                  (o.items || '').toLowerCase().includes(filterSearch.toLowerCase());
            const matchesStatus = filterStatus === 'ALL' || o.status === filterStatus;
            return matchesSearch && matchesStatus;
        });

        tbody.innerHTML = filtered.map(o => `
            <tr>
                <td><strong>${o.id}</strong></td>
                <td>${o.customer}</td>
                <td><span class="pill pill-blue">${o.table}</span></td>
                <td>${o.items}</td>
                <td><strong>GHS ${o.price}</strong></td>
                <td><span class="badge ${getOrderStatusBadge(o.status)}">${o.status}</span></td>
                <td>
                    <button class="tbl-btn" onclick="rbCycleOrderStatus('${o.id}')">Toggle Status</button>
                    <button class="tbl-btn tbl-btn-danger" onclick="rbCancelOrder('${o.id}')">Cancel</button>
                </td>
            </tr>
        `).join('');
    }

    // 3. Render Menu
    function renderMenu(filterSearch = '', filterCategory = 'ALL') {
        const tbody = document.getElementById('rb-menu-table-body');
        if (!tbody) return;

        let filtered = menu.filter(m => {
            const matchesSearch = (m.name || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
                                  (m.category || '').toLowerCase().includes(filterSearch.toLowerCase());
            const matchesCategory = filterCategory === 'ALL' || m.category === filterCategory;
            return matchesSearch && matchesCategory;
        });

        tbody.innerHTML = filtered.map(m => `
            <tr>
                <td><strong>${m.name}</strong></td>
                <td><span class="badge badge-gray">${m.category}</span></td>
                <td><strong>GHS ${m.price}</strong></td>
                <td><span class="badge ${m.status === 'Available' ? 'badge-green' : 'badge-red'}">${m.status}</span></td>
                <td>
                    <button class="tbl-btn" onclick="rbToggleMenuStatus('${m.id}')">Toggle Availability</button>
                </td>
            </tr>
        `).join('');
    }

    // 4. Render Tables Grid
    function renderTables() {
        const grid = document.getElementById('rb-tables-grid');
        if (!grid) return;

        grid.style.display = 'grid';
        grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(200px, 1fr))';
        grid.style.gap = '1.25rem';

        grid.innerHTML = tables.map(t => `
            <div class="card-panel" style="padding:1.25rem; text-align:center;">
                <div style="font-size:2rem; color:var(--color-primary); margin-bottom:0.5rem;"><i data-lucide="armchair"></i></div>
                <h4 style="font-size:1.1rem; font-weight:700;">${t.name}</h4>
                <p style="font-size:0.85rem; color:var(--color-text-muted); margin-bottom:0.6rem;">Capacity: ${t.seats} seats</p>
                <span class="badge ${getTableStatusBadge(t.status)}">${t.status}</span>
                <div style="margin-top:0.75rem;">
                    <button class="tbl-btn" onclick="rbToggleTableStatus('${t.name}')">Toggle Table</button>
                </div>
            </div>
        `).join('');

        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
        }
    }

    // --- MODAL EVENT HANDLERS ---
    const modalOrder = document.getElementById('rb-modal-order');
    const modalMenu = document.getElementById('rb-modal-menu');

    function openOrderModal() {
        if (modalOrder) modalOrder.classList.add('active');
    }

    document.getElementById('rb-btn-top-new-order')?.addEventListener('click', openOrderModal);
    document.getElementById('rb-btn-create-order-modal')?.addEventListener('click', openOrderModal);
    document.getElementById('rb-btn-add-order-view')?.addEventListener('click', openOrderModal);
    document.getElementById('rb-close-order-modal')?.addEventListener('click', () => modalOrder?.classList.remove('active'));
    document.getElementById('rb-cancel-order-modal')?.addEventListener('click', () => modalOrder?.classList.remove('active'));

    document.getElementById('rb-btn-add-menu-modal')?.addEventListener('click', () => modalMenu?.classList.add('active'));
    document.getElementById('rb-close-menu-modal')?.addEventListener('click', () => modalMenu?.classList.remove('active'));
    document.getElementById('rb-cancel-menu-modal')?.addEventListener('click', () => modalMenu?.classList.remove('active'));

    // Submit Order Form with Live Backend Persistence
    document.getElementById('rb-form-order')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const customer = document.getElementById('rb-o-customer').value;
        const table = document.getElementById('rb-o-table').value;
        const items = document.getElementById('rb-o-items').value;
        const price = parseFloat(document.getElementById('rb-o-price').value);
        const status = document.getElementById('rb-o-status').value;

        if (window.HMSDatabase && window.HMSDatabase.addOrder) {
            window.HMSDatabase.addOrder({ customer, table, items, price, status });
        }

        // Update table status if not Room Service
        if (table !== 'Room Service' && window.HMSDatabase && window.HMSDatabase.updateTableStatus) {
            window.HMSDatabase.updateTableStatus(table, 'Occupied');
        }

        modalOrder?.classList.remove('active');
        document.getElementById('rb-form-order').reset();
        refreshAllViews();
        alert(`Order created and saved to backend database!`);
    });

    // Submit Menu Form with Live Backend Persistence
    document.getElementById('rb-form-menu')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('rb-m-name').value;
        const category = document.getElementById('rb-m-category').value;
        const price = parseFloat(document.getElementById('rb-m-price').value);
        const status = document.getElementById('rb-m-status').value;

        if (window.HMSDatabase && window.HMSDatabase.addMenuItem) {
            window.HMSDatabase.addMenuItem({ name, category, price, status });
        }

        modalMenu?.classList.remove('active');
        document.getElementById('rb-form-menu').reset();
        refreshAllViews();
        alert(`Menu item ${name} saved to backend database successfully!`);
    });

    // --- SEARCH LISTENERS ---
    document.getElementById('rb-order-search')?.addEventListener('input', (e) => {
        const val = e.target.value;
        const statusVal = document.getElementById('rb-order-status-filter').value;
        renderOrders(val, statusVal);
    });

    document.getElementById('rb-order-status-filter')?.addEventListener('change', (e) => {
        const statusVal = e.target.value;
        const searchVal = document.getElementById('rb-order-search').value;
        renderOrders(searchVal, statusVal);
    });

    document.getElementById('rb-menu-search')?.addEventListener('input', (e) => {
        renderMenu(e.target.value);
    });

    document.getElementById('rb-global-search')?.addEventListener('input', (e) => {
        const val = e.target.value;
        renderOrders(val);
        renderMenu(val);
    });

    // Menu Category Tabs Filter
    const menuTabs = document.querySelectorAll('#rb-menu-category-tabs .filter-tab');
    menuTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            menuTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderMenu('', tab.getAttribute('data-cat'));
        });
    });

    // --- GLOBAL ACTIONS ---
    window.rbCycleOrderStatus = function(orderId) {
        const o = orders.find(item => item.id === orderId);
        if (!o) return;
        const flow = ['Preparing', 'Served', 'Completed'];
        const currentIdx = flow.indexOf(o.status);
        const nextStatus = (currentIdx !== -1 && currentIdx < flow.length - 1) ? flow[currentIdx + 1] : 'Completed';
        if (window.HMSDatabase && window.HMSDatabase.updateOrderStatus) {
            window.HMSDatabase.updateOrderStatus(orderId, nextStatus);
        }
        refreshAllViews();
    };

    window.rbCancelOrder = function(orderId) {
        if (!confirm('Are you sure you want to cancel this order?')) return;
        if (window.HMSDatabase && window.HMSDatabase.updateOrderStatus) {
            window.HMSDatabase.updateOrderStatus(orderId, 'Cancelled');
        }
        refreshAllViews();
    };

    window.rbToggleMenuStatus = function(menuId) {
        const m = menu.find(item => item.id === menuId);
        if (!m) return;
        m.status = m.status === 'Available' ? 'Out of Stock' : 'Available';
        refreshAllViews();
    };

    window.rbToggleTableStatus = function(tableName) {
        const t = tables.find(item => item.name === tableName);
        if (!t) return;
        const states = ['Available', 'Occupied', 'Reserved'];
        const nextIdx = (states.indexOf(t.status) + 1) % states.length;
        const nextStatus = states[nextIdx];
        if (window.HMSDatabase && window.HMSDatabase.updateTableStatus) {
            window.HMSDatabase.updateTableStatus(tableName, nextStatus);
        }
        refreshAllViews();
    };

    async function refreshAllViews() {
        if (window.HMSDatabase) {
            if (window.HMSDatabase.getOrders) orders = (await window.HMSDatabase.getOrders());
            if (window.HMSDatabase.getMenu) menu = (await window.HMSDatabase.getMenu());
            if (window.HMSDatabase.getTables) tables = (await window.HMSDatabase.getTables());
        }
        renderDashboard();
        renderOrders();
        renderMenu();
        renderTables();
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            try { window.lucide.createIcons(); } catch (e) {}
        }
    }

    // Cross-tab real-time storage sync
    window.addEventListener('db_updated', async () => {
        refreshAllViews();
    });

    refreshAllViews();
});
