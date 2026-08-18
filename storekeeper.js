// Storekeeper Console Logic Handler - Lapam Zorkor HMS

document.addEventListener('DOMContentLoaded', async () => {
    // Initialize Lucide icons
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        try { window.lucide.createIcons(); } catch (e) {}
    }

    // --- DATA STORE (Synchronized with SQL Database Backend) ---
    let inventory = (window.HMSDatabase && window.HMSDatabase.getInventory) ? (await window.HMSDatabase.getInventory()) : [];
    let stockInLog = (window.HMSDatabase && window.HMSDatabase.getStockInLogs) ? (await window.HMSDatabase.getStockInLogs()) : [];
    let stockOutLog = (window.HMSDatabase && window.HMSDatabase.getStockOutLogs) ? (await window.HMSDatabase.getStockOutLogs()) : [];

    const categoriesList = [
        'Housekeeping Supplies',
        'Kitchen Supplies',
        'Restaurant & Bar',
        'Office Supplies',
        'Cleaning Chemicals',
        'Electrical Items',
        'Furniture',
        'Toiletries',
        'Laundry Supplies',
        'Maintenance Materials'
    ];

    // Helper: Compute Status
    function getItemStatus(item) {
        if (item.qty <= 0) return 'Out of Stock';
        if (item.qty <= item.minStock) return 'Low Stock';
        return 'In Stock';
    }

    function getStatusBadgeClass(status) {
        switch (status) {
            case 'In Stock': return 'badge-green';
            case 'Low Stock': return 'badge-amber';
            case 'Out of Stock': return 'badge-red';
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

    // Quick Action Buttons
    document.getElementById('sk-nav-new-item')?.addEventListener('click', () => modalItem.classList.add('active'));
    document.getElementById('sk-nav-stock-in')?.addEventListener('click', openStockInModal);
    document.getElementById('sk-nav-stock-out')?.addEventListener('click', openStockOutModal);
    document.getElementById('sk-link-all-items')?.addEventListener('click', () => document.querySelector('[data-view="inventory"]')?.click());

    // --- RENDER FUNCTIONS ---

    // 1. Render Inventory Table
    function renderInventory(filterSearch = '', filterCategory = 'ALL') {
        const tbody = document.getElementById('sk-inventory-table-body');
        if (!tbody) return;

        let filtered = inventory.filter(item => {
            const matchesSearch = (item.name || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
                                  (item.code || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
                                  (item.category || '').toLowerCase().includes(filterSearch.toLowerCase());
            const matchesCategory = filterCategory === 'ALL' || item.category === filterCategory;
            return matchesSearch && matchesCategory;
        });

        // Summary counts
        const totalItems = inventory.length;
        const inStockCount = inventory.filter(i => getItemStatus(i) === 'In Stock').length;
        const lowStockCount = inventory.filter(i => getItemStatus(i) === 'Low Stock').length;
        const outStockCount = inventory.filter(i => getItemStatus(i) === 'Out of Stock').length;

        const elTot = document.getElementById('sk-cnt-total-items');
        const elIn = document.getElementById('sk-cnt-in-stock');
        const elLow = document.getElementById('sk-cnt-low-stock');
        const elOut = document.getElementById('sk-cnt-out-of-stock');

        if (elTot) elTot.textContent = totalItems;
        if (elIn) elIn.textContent = inStockCount;
        if (elLow) elLow.textContent = lowStockCount;
        if (elOut) elOut.textContent = outStockCount;

        tbody.innerHTML = filtered.map(item => {
            const status = getItemStatus(item);
            return `
                <tr>
                    <td><strong>${item.code}</strong></td>
                    <td><strong>${item.name}</strong></td>
                    <td><span class="badge badge-gray">${item.category}</span></td>
                    <td><strong style="font-size:1.05rem;">${item.qty}</strong></td>
                    <td>${item.unit}</td>
                    <td>${item.minStock} ${item.unit}</td>
                    <td><span class="badge ${getStatusBadgeClass(status)}">${status}</span></td>
                    <td>
                        <button class="tbl-btn" onclick="skViewDetails('${item.code}')">View Details</button>
                        <button class="tbl-btn" onclick="skEditItem('${item.code}')">Edit</button>
                        <button class="tbl-btn tbl-btn-danger" onclick="skDeleteItem('${item.code}')">Delete</button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // 2. Render Stock In Log
    function renderStockIn(filterSearch = '') {
        const tbody = document.getElementById('sk-stock-in-table-body');
        if (!tbody) return;

        let filtered = stockInLog.filter(log => 
            (log.item || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
            (log.supplier || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
            (log.invoice || '').toLowerCase().includes(filterSearch.toLowerCase())
        );

        tbody.innerHTML = filtered.map(log => `
            <tr>
                <td>${log.date}</td>
                <td><strong>${log.item}</strong></td>
                <td><span class="badge badge-green">+${log.qty}</span></td>
                <td>${log.unit}</td>
                <td>${log.supplier}</td>
                <td>${log.receivedBy}</td>
                <td><strong>GHS ${log.cost.toLocaleString()}</strong></td>
                <td>${log.invoice || 'N/A'}</td>
            </tr>
        `).join('');
    }

    // 3. Render Stock Out Log
    function renderStockOut(filterSearch = '') {
        const tbody = document.getElementById('sk-stock-out-table-body');
        if (!tbody) return;

        let filtered = stockOutLog.filter(log => 
            (log.item || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
            (log.dept || '').toLowerCase().includes(filterSearch.toLowerCase()) ||
            (log.requestedBy || '').toLowerCase().includes(filterSearch.toLowerCase())
        );

        tbody.innerHTML = filtered.map(log => `
            <tr>
                <td>${log.date}</td>
                <td><strong>${log.item}</strong></td>
                <td><span class="badge badge-red">-${log.qty} ${log.unit || ''}</span></td>
                <td><span class="pill pill-blue">${log.dept}</span></td>
                <td>${log.requestedBy}</td>
                <td>${log.approvedBy}</td>
                <td>${log.notes || 'Routine issue'}</td>
            </tr>
        `).join('');
    }

    // 4. Render Categories Grid
    function renderCategories() {
        const container = document.getElementById('sk-categories-grid');
        if (!container) return;

        container.style.display = 'grid';
        container.style.gridTemplateColumns = 'repeat(auto-fit, minmax(220px, 1fr))';
        container.style.gap = '1.25rem';

        container.innerHTML = categoriesList.map(cat => {
            const catItems = inventory.filter(i => i.category === cat);
            const count = catItems.length;
            const lowCount = catItems.filter(i => getItemStatus(i) !== 'In Stock').length;

            return `
                <div class="card-panel" style="padding:1.25rem; cursor:pointer;" onclick="skFilterByCategory('${cat}')">
                    <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.75rem;">
                        <h4 style="font-size:1rem; font-weight:700;">${cat}</h4>
                        <span class="badge badge-gray">${count} items</span>
                    </div>
                    <p style="font-size:0.85rem; color:var(--color-text-muted);">
                        ${lowCount > 0 ? `<span style="color:#ef4444; font-weight:600;">${lowCount} items need attention</span>` : 'All items in stock'}
                    </p>
                </div>
            `;
        }).join('');
    }

    // Populate Select Dropdowns in Modals
    function populateItemSelects() {
        const inSelect = document.getElementById('sk-in-item-select');
        const outSelect = document.getElementById('sk-out-item-select');

        const optionsHtml = inventory.map(i => `
            <option value="${i.code}">${i.name} (${i.code}) - [Available: ${i.qty} ${i.unit}]</option>
        `).join('');

        if (inSelect) inSelect.innerHTML = optionsHtml;
        if (outSelect) outSelect.innerHTML = optionsHtml;
    }

    // --- MODAL EVENT HANDLERS ---
    const modalItem = document.getElementById('sk-modal-item');
    const modalStockIn = document.getElementById('sk-modal-stock-in');
    const modalStockOut = document.getElementById('sk-modal-stock-out');
    const modalDetails = document.getElementById('sk-modal-item-details');

    // Add Item Modal
    document.getElementById('sk-btn-add-item-modal')?.addEventListener('click', () => modalItem?.classList.add('active'));
    document.getElementById('sk-close-item-modal')?.addEventListener('click', () => modalItem?.classList.remove('active'));
    document.getElementById('sk-cancel-item-modal')?.addEventListener('click', () => modalItem?.classList.remove('active'));

    // Stock In Modal
    function openStockInModal() {
        populateItemSelects();
        if (modalStockIn) modalStockIn.classList.add('active');
    }

    document.getElementById('sk-btn-top-stock-in')?.addEventListener('click', openStockInModal);
    document.getElementById('sk-btn-add-stock-in-modal')?.addEventListener('click', openStockInModal);
    document.getElementById('sk-close-stock-in-modal')?.addEventListener('click', () => modalStockIn?.classList.remove('active'));
    document.getElementById('sk-cancel-stock-in-modal')?.addEventListener('click', () => modalStockIn?.classList.remove('active'));

    // Stock Out Modal
    function openStockOutModal() {
        populateItemSelects();
        if (modalStockOut) modalStockOut.classList.add('active');
    }

    document.getElementById('sk-btn-issue-stock-out')?.addEventListener('click', openStockOutModal);
    document.getElementById('sk-btn-add-stock-out-modal')?.addEventListener('click', openStockOutModal);
    document.getElementById('sk-close-stock-out-modal')?.addEventListener('click', () => modalStockOut?.classList.remove('active'));
    document.getElementById('sk-cancel-stock-out-modal')?.addEventListener('click', () => modalStockOut?.classList.remove('active'));

    // Item Details Modal Close
    document.getElementById('sk-close-details-modal')?.addEventListener('click', () => modalDetails?.classList.remove('active'));
    document.getElementById('sk-close-details-btn')?.addEventListener('click', () => modalDetails?.classList.remove('active'));

    // Submit Add Item Form with Live Backend Persistence
    document.getElementById('sk-form-item')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('sk-i-code').value.toUpperCase();
        const name = document.getElementById('sk-i-name').value;
        const category = document.getElementById('sk-i-category').value;
        const qty = parseInt(document.getElementById('sk-i-qty').value);
        const unit = document.getElementById('sk-i-unit').value;
        const minStock = parseInt(document.getElementById('sk-i-min').value);

        if (inventory.some(i => i.code === code)) {
            alert(`Item code ${code} already exists! Please use a unique code.`);
            return;
        }

        if (window.HMSDatabase && window.HMSDatabase.addInventoryItem) {
            window.HMSDatabase.addInventoryItem({ code, name, category, qty, unit, minStock });
        }

        modalItem?.classList.remove('active');
        document.getElementById('sk-form-item').reset();
        refreshAllViews();
        alert(`Inventory item ${name} (${code}) added and saved to backend database!`);
    });

    // Submit Record Stock In Form with Live Backend Persistence
    document.getElementById('sk-form-stock-in')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const itemCode = document.getElementById('sk-in-item-select').value;
        const qty = parseInt(document.getElementById('sk-in-qty').value);
        const supplier = document.getElementById('sk-in-supplier').value;
        const receivedBy = document.getElementById('sk-in-received-by').value;
        const cost = parseFloat(document.getElementById('sk-in-cost').value);
        const invoice = document.getElementById('sk-in-invoice').value;

        const itemObj = inventory.find(i => i.code === itemCode);
        if (itemObj) {
            const now = new Date();
            const dateStr = `${now.getDate().toString().padStart(2, '0')} ${now.toLocaleString('default', { month: 'short' })} ${now.getFullYear()}`;

            const newLog = {
                date: dateStr,
                item: itemObj.name,
                qty,
                unit: itemObj.unit,
                supplier,
                receivedBy,
                cost,
                invoice
            };

            if (window.HMSDatabase && window.HMSDatabase.addStockInLog) {
                window.HMSDatabase.addStockInLog(newLog);
            }

            modalStockIn?.classList.remove('active');
            document.getElementById('sk-form-stock-in').reset();
            refreshAllViews();
            alert(`Recorded ${qty} ${itemObj.unit} of ${itemObj.name} received from ${supplier}! Saved to database.`);
        }
    });

    // Submit Issue Stock Out Form with Live Backend Persistence
    document.getElementById('sk-form-stock-out')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const itemCode = document.getElementById('sk-out-item-select').value;
        const qty = parseInt(document.getElementById('sk-out-qty').value);
        const dept = document.getElementById('sk-out-department').value;
        const requestedBy = document.getElementById('sk-out-requested-by').value;
        const approvedBy = document.getElementById('sk-out-approved-by').value;
        const notes = document.getElementById('sk-out-notes').value;

        const itemObj = inventory.find(i => i.code === itemCode);
        if (itemObj) {
            if (itemObj.qty < qty) {
                alert(`Insufficient stock! Only ${itemObj.qty} ${itemObj.unit} available in store.`);
                return;
            }

            const now = new Date();
            const dateStr = `${now.getDate().toString().padStart(2, '0')} ${now.toLocaleString('default', { month: 'short' })} ${now.getFullYear()}`;

            const newLog = {
                date: dateStr,
                item: itemObj.name,
                qty,
                unit: itemObj.unit,
                dept,
                requestedBy,
                approvedBy,
                notes
            };

            if (window.HMSDatabase && window.HMSDatabase.addStockOutLog) {
                window.HMSDatabase.addStockOutLog(newLog);
            }

            modalStockOut?.classList.remove('active');
            document.getElementById('sk-form-stock-out').reset();
            refreshAllViews();
            alert(`Issued ${qty} ${itemObj.unit} of ${itemObj.name} to ${dept}! Transaction recorded in database.`);
        }
    });

    // --- SEARCH LISTENERS ---
    document.getElementById('sk-inventory-search')?.addEventListener('input', (e) => {
        const val = e.target.value;
        const catVal = document.getElementById('sk-inventory-category-filter').value;
        renderInventory(val, catVal);
    });

    document.getElementById('sk-inventory-category-filter')?.addEventListener('change', (e) => {
        const catVal = e.target.value;
        const searchVal = document.getElementById('sk-inventory-search').value;
        renderInventory(searchVal, catVal);
    });

    document.getElementById('sk-stock-in-search')?.addEventListener('input', (e) => {
        renderStockIn(e.target.value);
    });

    document.getElementById('sk-stock-out-search')?.addEventListener('input', (e) => {
        renderStockOut(e.target.value);
    });

    document.getElementById('sk-global-search')?.addEventListener('input', (e) => {
        const val = e.target.value;
        renderInventory(val);
        renderStockIn(val);
        renderStockOut(val);
    });

    // --- GLOBAL TABLE ACTIONS ---
    window.skViewDetails = function(code) {
        const item = inventory.find(i => i.code === code);
        if (!item) return;
        const status = getItemStatus(item);

        document.getElementById('sk-details-title').textContent = `${item.name} (${item.code})`;
        document.getElementById('sk-details-content').innerHTML = `
            <div style="display:flex; flex-direction:column; gap:0.85rem;">
                <p><strong>Item Code:</strong> ${item.code}</p>
                <p><strong>Item Name:</strong> ${item.name}</p>
                <p><strong>Category:</strong> ${item.category}</p>
                <p><strong>Quantity Available:</strong> ${item.qty} ${item.unit}</p>
                <p><strong>Minimum Stock Level:</strong> ${item.minStock} ${item.unit}</p>
                <p><strong>Current Status:</strong> <span class="badge ${getStatusBadgeClass(status)}">${status}</span></p>
            </div>
        `;
        modalDetails?.classList.add('active');
    };

    window.skEditItem = function(code) {
        const item = inventory.find(i => i.code === code);
        if (!item) return;
        const newQtyStr = prompt(`Edit available quantity for ${item.name} (${item.code}):`, item.qty);
        if (newQtyStr !== null && !isNaN(newQtyStr)) {
            item.qty = parseInt(newQtyStr);
            refreshAllViews();
        }
    };

    window.skDeleteItem = function(code) {
        if (!confirm(`Are you sure you want to delete item ${code} from inventory?`)) return;
        inventory = inventory.filter(i => i.code !== code);
        refreshAllViews();
    };

    window.skFilterByCategory = function(categoryName) {
        document.querySelector('[data-view="inventory"]')?.click();
        const catSelect = document.getElementById('sk-inventory-category-filter');
        if (catSelect) {
            catSelect.value = categoryName;
            renderInventory('', categoryName);
        }
    };

    async function refreshAllViews() {
        if (window.HMSDatabase) {
            if (window.HMSDatabase.getInventory) inventory = (await window.HMSDatabase.getInventory());
            if (window.HMSDatabase.getStockInLogs) stockInLog = (await window.HMSDatabase.getStockInLogs());
            if (window.HMSDatabase.getStockOutLogs) stockOutLog = (await window.HMSDatabase.getStockOutLogs());
        }
        renderInventory();
        renderStockIn();
        renderStockOut();
        renderCategories();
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
