(function () {
    const SERVICE_PRESETS = [
        { serviceName: 'Company Incorporation Service', description: 'Singapore Pte Ltd incorporation', amount: 1000 },
        { serviceName: 'ACRA Name & Registration Filing Fee', description: 'Official ACRA statutory fee', amount: 315 },
        { serviceName: 'Corporate Secretary (Annual)', description: 'Statutory company secretary service', amount: 900 },
        { serviceName: 'Registered Office Address (Annual)', description: 'Singapore registered business address', amount: 600 },
        { serviceName: 'Nominee Director Service (Annual)', description: 'Local resident nominee director', amount: 3000 },
        { serviceName: 'Accounting & Tax Filing', description: 'Annual compilation & corporate tax', amount: 1200 }
    ];

    function esc(str) {
        return String(str == null ? '' : str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function fmtMoney(currency, amount) {
        const num = Number(amount || 0);
        return `${currency || 'SGD'} ${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }

    window.initInvoicingModule = async function (containerEl, opts = {}) {
        if (!containerEl) return;
        const createdBy = opts.createdBy || 'Admin';

        const state = {
            invoices: [],
            summary: { totalCount: 0, paidCount: 0, unpaidCount: 0, overdueCount: 0, paidAmount: 0, unpaidAmount: 0 },
            paymentConfig: { provider: 'WISE', paymentHandleUrl: '', payNowUen: '', currency: 'SGD' },
            clients: [],
            statusFilter: (new URLSearchParams(window.location.search).get('status') || 'ALL').toUpperCase(),
            searchQuery: '',
            loading: true,
            modalOpen: false,
            clientMode: 'EXISTING',
            selectedClient: null,
            formItems: [{ serviceName: 'Corporate Secretarial Service', description: '', amount: '' }],
            formCurrency: 'SGD',
            formDueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0],
            formNotes: '',
            formSendEmail: true,
            newCompanyName: '',
            newClientName: '',
            newClientEmail: '',
            newClientPhone: '',
            clientSearchText: '',
            clientDropdownOpen: false,
            saving: false
        };

        async function loadInvoices() {
            state.loading = true;
            render();
            try {
                const params = new URLSearchParams();
                if (state.statusFilter && state.statusFilter !== 'ALL') params.set('status', state.statusFilter);
                if (state.searchQuery.trim()) params.set('q', state.searchQuery.trim());
                const res = await fetch('/api/invoices?' + params.toString());
                if (res.ok) {
                    const data = await res.json();
                    state.invoices = Array.isArray(data.invoices) ? data.invoices : [];
                    state.summary = data.summary || state.summary;
                    state.paymentConfig = data.paymentConfig || state.paymentConfig;
                    if (state.paymentConfig.currency) state.formCurrency = state.paymentConfig.currency;
                }
            } catch (e) {
                console.error('Failed to load invoices:', e);
            } finally {
                state.loading = false;
                render();
            }
        }

        async function loadClients() {
            if (state.clients.length > 0) return;
            try {
                const res = await fetch('/api/invoices/clients');
                if (res.ok) {
                    const list = await res.json();
                    if (Array.isArray(list)) state.clients = list;
                }
            } catch (e) {}
        }

        function calcFormTotal() {
            return state.formItems.reduce((sum, it) => sum + (parseFloat(it.amount) || 0), 0);
        }

        function isOverdue(inv) {
            if (!inv || String(inv.status || '').toUpperCase() === 'PAID' || String(inv.status || '').toUpperCase() === 'CANCELLED') return false;
            const today = new Date().toISOString().split('T')[0];
            return inv.dueDate && inv.dueDate < today;
        }

        function render() {
            const s = state.summary || {};
            const pg = state.paymentConfig || {};
            const todayStr = new Date().toISOString().split('T')[0];

            containerEl.innerHTML = `
                <div class="space-y-5">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 class="text-xl font-extrabold text-slate-900">Invoicing &amp; Payment Tracker</h2>
                            <p class="text-xs text-slate-500 mt-0.5">
                                Raise invoices for existing or new clients, auto-generate payment links from Settings
                                (<strong class="text-slate-700">${esc(pg.provider || 'WISE')}</strong>), and track paid/unpaid status.
                            </p>
                        </div>
                        <button type="button" id="inv-open-modal-btn" class="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer flex items-center gap-1.5">
                            <span>+ Raise New Invoice</span>
                        </button>
                    </div>

                    <!-- KPI Summary Cards -->
                    <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-2xs">
                            <div class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Invoices</div>
                            <div class="text-2xl font-extrabold text-slate-900 mt-1">${s.totalCount || 0}</div>
                            <div class="text-[11px] text-slate-500 mt-0.5">All raised invoices</div>
                        </div>
                        <div class="bg-white rounded-2xl border border-emerald-200 p-4 shadow-2xs">
                            <div class="text-[10px] font-bold uppercase tracking-wider text-emerald-600">Paid</div>
                            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${s.paidCount || 0}</div>
                            <div class="text-[11px] font-semibold text-emerald-600 mt-0.5">${fmtMoney(pg.currency || 'SGD', s.paidAmount || 0)} collected</div>
                        </div>
                        <div class="bg-white rounded-2xl border border-amber-200 p-4 shadow-2xs">
                            <div class="text-[10px] font-bold uppercase tracking-wider text-amber-600">Unpaid / Pending</div>
                            <div class="text-2xl font-extrabold text-amber-700 mt-1">${s.unpaidCount || 0}</div>
                            <div class="text-[11px] font-semibold text-amber-600 mt-0.5">${fmtMoney(pg.currency || 'SGD', s.unpaidAmount || 0)} awaiting</div>
                        </div>
                        <div class="bg-white rounded-2xl border border-rose-200 p-4 shadow-2xs">
                            <div class="text-[10px] font-bold uppercase tracking-wider text-rose-600">Overdue</div>
                            <div class="text-2xl font-extrabold text-rose-700 mt-1">${s.overdueCount || 0}</div>
                            <div class="text-[11px] text-rose-500 mt-0.5">Past due date (${todayStr})</div>
                        </div>
                    </div>

                    <!-- Filter & Search Bar -->
                    <div class="bg-white rounded-2xl border border-slate-200 p-3.5 flex flex-wrap items-center justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-1.5">
                            ${['ALL', 'UNPAID', 'PAID', 'OVERDUE'].map(tab => {
                                const active = state.statusFilter === tab;
                                return `<button type="button" data-inv-tab="${tab}" class="inv-tab-btn px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${active ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${tab === 'ALL' ? 'All' : tab.charAt(0) + tab.slice(1).toLowerCase()}</button>`;
                            }).join('')}
                        </div>
                        <div class="flex items-center gap-2 flex-1 max-w-md">
                            <input type="text" id="inv-search-input" value="${esc(state.searchQuery)}" placeholder="Search invoice #, company, client, email..." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500">
                            <button type="button" id="inv-refresh-btn" class="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">Refresh</button>
                        </div>
                    </div>

                    <!-- Invoices Table -->
                    <div class="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead class="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-200">
                                    <tr>
                                        <th class="px-4 py-3">Invoice</th>
                                        <th class="px-4 py-3">Client / Company</th>
                                        <th class="px-4 py-3">Items</th>
                                        <th class="px-4 py-3 text-right">Amount</th>
                                        <th class="px-4 py-3">Due Date</th>
                                        <th class="px-4 py-3">Status</th>
                                        <th class="px-4 py-3">Payment Link</th>
                                        <th class="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 text-xs">
                                    ${state.loading ? `
                                        <tr><td colspan="8" class="px-4 py-10 text-center text-slate-400">Loading invoices...</td></tr>
                                    ` : (state.invoices.length === 0 ? `
                                        <tr><td colspan="8" class="px-4 py-10 text-center text-slate-400">No invoices found. Click <strong>+ Raise New Invoice</strong> to create one.</td></tr>
                                    ` : state.invoices.map(inv => {
                                        const paid = String(inv.status || '').toUpperCase() === 'PAID';
                                        const overdue = isOverdue(inv);
                                        const amt = inv.totalAmount != null ? inv.totalAmount : 0;
                                        const statusBadge = paid
                                            ? `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">Paid</span>`
                                            : (overdue
                                                ? `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-rose-50 text-rose-700 border border-rose-200">Overdue</span>`
                                                : `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-50 text-amber-700 border border-amber-200">Unpaid</span>`);
                                        const payLink = inv.paymentLink || '';
                                        return `
                                            <tr class="hover:bg-slate-50/70">
                                                <td class="px-4 py-3 align-top">
                                                    <div class="font-mono font-bold text-slate-900">${esc(inv.invoiceNumber || inv.id?.slice(-6) || 'INV')}</div>
                                                    <div class="text-[10px] text-slate-400 mt-0.5">${esc(inv.date || '')}</div>
                                                </td>
                                                <td class="px-4 py-3 align-top">
                                                    <div class="font-bold text-slate-900">${esc(inv.companyName || inv.clientName || 'Client')}</div>
                                                    <div class="text-[11px] text-slate-500">${esc(inv.clientName || '')}${inv.clientEmail ? ` • ${esc(inv.clientEmail)}` : ''}</div>
                                                </td>
                                                <td class="px-4 py-3 align-top max-w-[220px]">
                                                    <div class="text-slate-700 font-medium truncate" title="${esc(inv.description || '')}">${esc(inv.description || 'Service Fee')}</div>
                                                    ${inv.createdBy ? `<div class="text-[10px] text-slate-400 mt-0.5">By ${esc(inv.createdBy)}</div>` : ''}
                                                </td>
                                                <td class="px-4 py-3 align-top text-right font-extrabold text-slate-900 whitespace-nowrap">
                                                    ${esc(fmtMoney(inv.currency || 'SGD', amt))}
                                                </td>
                                                <td class="px-4 py-3 align-top whitespace-nowrap ${overdue ? 'text-rose-600 font-bold' : 'text-slate-600'}">
                                                    ${esc(inv.dueDate || '—')}
                                                </td>
                                                <td class="px-4 py-3 align-top">
                                                    ${statusBadge}
                                                    ${paid && inv.paymentReference ? `<div class="text-[10px] text-slate-400 mt-1 font-mono">Ref: ${esc(inv.paymentReference)}</div>` : ''}
                                                </td>
                                                <td class="px-4 py-3 align-top">
                                                    ${payLink ? `
                                                        <div class="flex items-center gap-1.5">
                                                            <button type="button" data-copy-link="${esc(payLink)}" class="inv-copy-link-btn px-2 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-[10px] font-bold cursor-pointer">Copy Link</button>
                                                            <a href="${esc(payLink)}" target="_blank" rel="noreferrer" class="px-2 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold">Open</a>
                                                        </div>
                                                    ` : `<span class="text-[11px] text-slate-400">${esc(inv.paymentProvider || pg.provider || 'Bank / PayNow')}</span>`}
                                                </td>
                                                <td class="px-4 py-3 align-top text-right whitespace-nowrap">
                                                    <div class="inline-flex items-center gap-1.5">
                                                        ${!paid
                                                            ? `<button type="button" data-mark-paid="${esc(inv.id)}" class="inv-mark-paid-btn px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold cursor-pointer">Mark Paid</button>`
                                                            : `<button type="button" data-mark-unpaid="${esc(inv.id)}" class="inv-mark-unpaid-btn px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold cursor-pointer">Mark Unpaid</button>`}
                                                        ${inv.clientEmail ? `<button type="button" data-send-email="${esc(inv.id)}" class="inv-send-email-btn px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold cursor-pointer">${inv.emailSentAt ? 'Resend' : 'Send Email'}</button>` : ''}
                                                        <button type="button" data-del-inv="${esc(inv.id)}" class="inv-del-btn px-2 py-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-[10px] font-bold cursor-pointer" title="Delete">✕</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        `;
                                    }).join(''))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                ${state.modalOpen ? renderCreateModal() : ''}
            `;

            bindEvents();
        }

        function renderCreateModal() {
            const pg = state.paymentConfig || {};
            const total = calcFormTotal();
            const filteredClients = state.clients.filter(c => {
                const q = state.clientSearchText.toLowerCase().trim();
                if (!q) return true;
                return (c.companyName || '').toLowerCase().includes(q)
                    || (c.clientName || '').toLowerCase().includes(q)
                    || (c.clientEmail || '').toLowerCase().includes(q);
            }).slice(0, 25);

            return `
                <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div class="bg-white rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
                        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
                            <div>
                                <h3 class="text-base font-extrabold">Raise New Invoice</h3>
                                <p class="text-[11px] text-slate-300 mt-0.5">Payment link is generated automatically using your Settings (${esc(pg.provider || 'WISE')}).</p>
                            </div>
                            <button type="button" id="inv-close-modal-btn" class="text-slate-300 hover:text-white text-lg font-bold cursor-pointer px-2">&times;</button>
                        </div>

                        <div class="p-6 overflow-y-auto space-y-5">
                            <!-- Unified Client Lookup & Details -->
                            <div class="space-y-3">
                                <div class="space-y-1.5 relative">
                                    <label class="block text-[11px] font-bold text-slate-700">Search Client (Optional — auto-fills below)</label>
                                    <input type="text" id="inv-client-search" value="${esc(state.clientSearchText)}" placeholder="Search by company name, client name, or email..." autocomplete="off" class="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500">
                                    ${state.clientDropdownOpen ? `
                                        <div class="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-48 overflow-y-auto z-50 divide-y divide-slate-100">
                                            ${filteredClients.length === 0 ? `<div class="p-3 text-xs text-slate-400 italic text-center">No matching clients found. Enter details below directly.</div>` : filteredClients.map((c, idx) => `
                                                <div data-pick-client="${idx}" class="inv-pick-client p-3 hover:bg-blue-50 cursor-pointer">
                                                    <div class="text-xs font-bold text-slate-900">${esc(c.companyName || c.clientName)}</div>
                                                    <div class="text-[11px] text-slate-500">${esc(c.clientName || '')} ${c.clientEmail ? `• ${esc(c.clientEmail)}` : ''}</div>
                                                </div>
                                            `).join('')}
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label class="block text-[11px] font-bold text-slate-700 mb-1">Company / Entity Name *</label>
                                        <input type="text" id="inv-new-company" value="${esc(state.newCompanyName)}" placeholder="e.g. Acme Pte. Ltd." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                    <div>
                                        <label class="block text-[11px] font-bold text-slate-700 mb-1">Contact / Client Name *</label>
                                        <input type="text" id="inv-new-name" value="${esc(state.newClientName)}" placeholder="e.g. John Tan" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                    <div>
                                        <label class="block text-[11px] font-bold text-slate-700 mb-1">Client Email</label>
                                        <input type="email" id="inv-new-email" value="${esc(state.newClientEmail)}" placeholder="client@company.com" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                    <div>
                                        <label class="block text-[11px] font-bold text-slate-700 mb-1">Phone (Optional)</label>
                                        <input type="text" id="inv-new-phone" value="${esc(state.newClientPhone)}" placeholder="+65 9123 4567" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                </div>
                            </div>

                            <!-- Quick Add Service -->
                            <div class="space-y-2">
                                <div class="flex items-center justify-between">
                                    <span class="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Quick Add Service</span>
                                    <div class="flex items-center gap-2">
                                        <label class="text-[11px] font-bold text-slate-500">Currency</label>
                                        <select id="inv-currency" class="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800">
                                            ${['SGD', 'USD', 'HKD', 'AED', 'AUD', 'GBP'].map(c => `<option value="${c}" ${c === state.formCurrency ? 'selected' : ''}>${c}</option>`).join('')}
                                        </select>
                                    </div>
                                </div>
                                <div class="flex flex-wrap gap-1.5">
                                    ${SERVICE_PRESETS.map((p, idx) => `
                                        <button type="button" data-preset="${idx}" class="inv-preset-btn px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 text-[11px] font-semibold text-slate-700 cursor-pointer">+ ${esc(p.serviceName)}</button>
                                    `).join('')}
                                </div>
                            </div>

                            <!-- Line Items -->
                            <div class="border border-slate-200 rounded-xl overflow-hidden">
                                <table class="w-full text-left border-collapse">
                                    <thead class="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
                                        <tr>
                                            <th class="px-3 py-2">Service Name</th>
                                            <th class="px-3 py-2">Description</th>
                                            <th class="px-3 py-2 w-32 text-right">Amount (${esc(state.formCurrency)})</th>
                                            <th class="px-3 py-2 w-10"></th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-slate-100">
                                        ${state.formItems.map((it, idx) => `
                                            <tr>
                                                <td class="p-2"><input type="text" data-idx="${idx}" data-field="serviceName" value="${esc(it.serviceName)}" placeholder="Service name" class="inv-item-inp w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg"></td>
                                                <td class="p-2"><input type="text" data-idx="${idx}" data-field="description" value="${esc(it.description)}" placeholder="Optional details" class="inv-item-inp w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg"></td>
                                                <td class="p-2"><input type="number" min="0" step="0.01" data-idx="${idx}" data-field="amount" value="${esc(it.amount)}" placeholder="0.00" class="inv-item-inp w-full px-2.5 py-1.5 text-xs font-bold text-right border border-slate-200 rounded-lg"></td>
                                                <td class="p-2 text-center"><button type="button" data-rm-item="${idx}" class="inv-rm-item text-slate-400 hover:text-rose-600 text-xs font-bold cursor-pointer">✕</button></td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>

                            <div class="flex items-center justify-between">
                                <button type="button" id="inv-add-item-btn" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">+ Add Line Item</button>
                                <div class="text-sm font-extrabold text-slate-900">Total: <span id="inv-form-total" class="text-blue-600">${esc(fmtMoney(state.formCurrency, total))}</span></div>
                            </div>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label class="block text-[11px] font-bold text-slate-700 mb-1">Due Date</label>
                                    <input type="date" id="inv-due-date" value="${esc(state.formDueDate)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                </div>
                                <div>
                                    <label class="block text-[11px] font-bold text-slate-700 mb-1">Payment Notes (Optional)</label>
                                    <input type="text" id="inv-notes" value="${esc(state.formNotes)}" placeholder="e.g. PayNow or Wise transfer within 7 days" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                </div>
                            </div>

                            <label class="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                <input type="checkbox" id="inv-send-email-chk" ${state.formSendEmail ? 'checked' : ''} class="rounded border-slate-300">
                                <span>Send invoice &amp; payment link email to client immediately</span>
                            </label>
                        </div>

                        <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
                            <button type="button" id="inv-cancel-modal-btn" class="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer">Cancel</button>
                            <button type="button" id="inv-submit-btn" ${state.saving ? 'disabled' : ''} class="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-sm cursor-pointer">
                                ${state.saving ? 'Creating...' : 'Create Invoice & Generate Link'}
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }

        function bindEvents() {
            const openBtn = containerEl.querySelector('#inv-open-modal-btn');
            if (openBtn) {
                openBtn.onclick = async () => {
                    state.modalOpen = true;
                    await loadClients();
                    render();
                };
            }

            containerEl.querySelectorAll('.inv-tab-btn').forEach(btn => {
                btn.onclick = () => {
                    state.statusFilter = btn.dataset.invTab;
                    loadInvoices();
                };
            });

            const searchInp = containerEl.querySelector('#inv-search-input');
            if (searchInp) {
                searchInp.onkeydown = (e) => {
                    if (e.key === 'Enter') {
                        state.searchQuery = searchInp.value;
                        loadInvoices();
                    }
                };
                searchInp.onchange = () => {
                    state.searchQuery = searchInp.value;
                };
            }

            const refreshBtn = containerEl.querySelector('#inv-refresh-btn');
            if (refreshBtn) refreshBtn.onclick = () => loadInvoices();

            containerEl.querySelectorAll('.inv-copy-link-btn').forEach(btn => {
                btn.onclick = async () => {
                    try {
                        await navigator.clipboard.writeText(btn.dataset.copyLink);
                        const orig = btn.innerText;
                        btn.innerText = 'Copied!';
                        setTimeout(() => { btn.innerText = orig; }, 1500);
                    } catch (e) {
                        prompt('Copy payment link:', btn.dataset.copyLink);
                    }
                };
            });

            containerEl.querySelectorAll('.inv-mark-paid-btn').forEach(btn => {
                btn.onclick = async () => {
                    const id = btn.dataset.markPaid;
                    const method = prompt('Payment Method (e.g. Wise, PayNow, Bank Transfer):', state.paymentConfig?.provider || 'Wise') || 'Wise';
                    const ref = prompt('Payment Reference / Transaction ID (optional):', '') || '';
                    const res = await fetch(`/api/invoices/${id}/mark-paid`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ paymentMethod: method, paymentReference: ref, confirmedBy: createdBy })
                    });
                    if (res.ok) loadInvoices();
                };
            });

            containerEl.querySelectorAll('.inv-mark-unpaid-btn').forEach(btn => {
                btn.onclick = async () => {
                    if (!confirm('Mark this invoice back as Unpaid?')) return;
                    const res = await fetch(`/api/invoices/${btn.dataset.markUnpaid}/mark-unpaid`, { method: 'POST' });
                    if (res.ok) loadInvoices();
                };
            });

            containerEl.querySelectorAll('.inv-send-email-btn').forEach(btn => {
                btn.onclick = async () => {
                    btn.disabled = true;
                    btn.innerText = 'Sending...';
                    const res = await fetch(`/api/invoices/${btn.dataset.sendEmail}/send-email`, { method: 'POST' });
                    if (res.ok) {
                        alert('Invoice email sent to client!');
                        loadInvoices();
                    } else {
                        alert('Could not send email.');
                        btn.disabled = false;
                        btn.innerText = 'Send Email';
                    }
                };
            });

            containerEl.querySelectorAll('.inv-del-btn').forEach(btn => {
                btn.onclick = async () => {
                    if (!confirm('Delete this invoice?')) return;
                    const res = await fetch(`/api/invoices/${btn.dataset.delInv}`, { method: 'DELETE' });
                    if (res.ok) loadInvoices();
                };
            });

            // Modal events
            const closeBtn = containerEl.querySelector('#inv-close-modal-btn');
            const cancelBtn = containerEl.querySelector('#inv-cancel-modal-btn');
            if (closeBtn) closeBtn.onclick = () => { state.modalOpen = false; render(); };
            if (cancelBtn) cancelBtn.onclick = () => { state.modalOpen = false; render(); };

            const cliSearch = containerEl.querySelector('#inv-client-search');
            if (cliSearch) {
                cliSearch.onfocus = () => {
                    if (!state.clientDropdownOpen) {
                        state.clientDropdownOpen = true;
                        render();
                        const inp = containerEl.querySelector('#inv-client-search');
                        if (inp) inp.focus();
                    }
                };
                cliSearch.oninput = () => {
                    state.clientSearchText = cliSearch.value;
                    state.clientDropdownOpen = true;
                    render();
                    const inp = containerEl.querySelector('#inv-client-search');
                    if (inp) {
                        inp.focus();
                        inp.setSelectionRange(inp.value.length, inp.value.length);
                    }
                };
            }

            const filteredClients = state.clients.filter(c => {
                const q = state.clientSearchText.toLowerCase().trim();
                if (!q) return true;
                return (c.companyName || '').toLowerCase().includes(q)
                    || (c.clientName || '').toLowerCase().includes(q)
                    || (c.clientEmail || '').toLowerCase().includes(q);
            }).slice(0, 25);

            containerEl.querySelectorAll('.inv-pick-client').forEach(el => {
                el.onclick = () => {
                    const picked = filteredClients[Number(el.dataset.pickClient)];
                    if (picked) {
                        state.selectedClient = picked;
                        state.clientSearchText = picked.companyName || picked.clientName || '';
                        state.newCompanyName = picked.companyName || '';
                        state.newClientName = picked.clientName || '';
                        state.newClientEmail = picked.clientEmail || '';
                        state.newClientPhone = picked.clientPhone || '';
                        state.clientDropdownOpen = false;
                        render();
                    }
                };
            });

            const nc = containerEl.querySelector('#inv-new-company');
            const nn = containerEl.querySelector('#inv-new-name');
            const ne = containerEl.querySelector('#inv-new-email');
            const np = containerEl.querySelector('#inv-new-phone');
            if (nc) nc.oninput = () => { state.newCompanyName = nc.value; };
            if (nn) nn.oninput = () => { state.newClientName = nn.value; };
            if (ne) ne.oninput = () => { state.newClientEmail = ne.value; };
            if (np) np.oninput = () => { state.newClientPhone = np.value; };

            const curSel = containerEl.querySelector('#inv-currency');
            if (curSel) curSel.onchange = () => { state.formCurrency = curSel.value; render(); };

            containerEl.querySelectorAll('.inv-preset-btn').forEach(btn => {
                btn.onclick = () => {
                    const p = SERVICE_PRESETS[Number(btn.dataset.preset)];
                    if (p) {
                        state.formItems.push({ serviceName: p.serviceName, description: p.description, amount: p.amount });
                        render();
                    }
                };
            });

            containerEl.querySelectorAll('.inv-item-inp').forEach(inp => {
                inp.oninput = () => {
                    const idx = Number(inp.dataset.idx);
                    const field = inp.dataset.field;
                    if (state.formItems[idx]) {
                        state.formItems[idx][field] = inp.value;
                        const totEl = containerEl.querySelector('#inv-form-total');
                        if (totEl) totEl.innerText = fmtMoney(state.formCurrency, calcFormTotal());
                    }
                };
            });

            containerEl.querySelectorAll('.inv-rm-item').forEach(btn => {
                btn.onclick = () => {
                    state.formItems.splice(Number(btn.dataset.rmItem), 1);
                    if (state.formItems.length === 0) state.formItems.push({ serviceName: '', description: '', amount: '' });
                    render();
                };
            });

            const addBtn = containerEl.querySelector('#inv-add-item-btn');
            if (addBtn) addBtn.onclick = () => { state.formItems.push({ serviceName: '', description: '', amount: '' }); render(); };

            const dueInp = containerEl.querySelector('#inv-due-date');
            const notesInp = containerEl.querySelector('#inv-notes');
            const emailChk = containerEl.querySelector('#inv-send-email-chk');
            if (dueInp) dueInp.onchange = () => { state.formDueDate = dueInp.value; };
            if (notesInp) notesInp.oninput = () => { state.formNotes = notesInp.value; };
            if (emailChk) emailChk.onchange = () => { state.formSendEmail = emailChk.checked; };

            const submitBtn = containerEl.querySelector('#inv-submit-btn');
            if (submitBtn) {
                submitBtn.onclick = async () => {
                    const clientId = (state.selectedClient && state.selectedClient.clientId) || '';
                    const companyName = state.newCompanyName.trim();
                    const clientName = state.newClientName.trim();
                    const clientEmail = state.newClientEmail.trim();
                    const clientPhone = state.newClientPhone.trim();
                    if (!companyName && !clientName) {
                        alert('Please enter Company Name or Client Name.');
                        return;
                    }
                    const validItems = state.formItems.filter(it => (it.serviceName || '').trim() && (parseFloat(it.amount) || 0) > 0);
                    if (validItems.length === 0) {
                        alert('Please add at least one service with an amount greater than 0.');
                        return;
                    }

                    state.saving = true;
                    render();
                    try {
                        const res = await fetch('/api/invoices', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                clientType: state.clientMode,
                                clientId,
                                companyName,
                                clientName,
                                clientEmail,
                                clientPhone,
                                currency: state.formCurrency,
                                dueDate: state.formDueDate,
                                notes: state.formNotes,
                                sendEmail: state.formSendEmail,
                                createdBy,
                                items: validItems.map(it => ({
                                    serviceName: it.serviceName.trim(),
                                    description: (it.description || '').trim(),
                                    amount: parseFloat(it.amount) || 0
                                }))
                            })
                        });
                        if (res.ok) {
                            state.modalOpen = false;
                            state.selectedClient = null;
                            state.clientSearchText = '';
                            state.newCompanyName = '';
                            state.newClientName = '';
                            state.newClientEmail = '';
                            state.newClientPhone = '';
                            state.formItems = [{ serviceName: 'Corporate Secretarial Service', description: '', amount: '' }];
                            state.formNotes = '';
                            await loadInvoices();
                        } else {
                            const err = await res.json().catch(() => ({}));
                            alert(err.error || 'Failed to create invoice.');
                        }
                    } catch (e) {
                        alert('Network error creating invoice.');
                    } finally {
                        state.saving = false;
                        render();
                    }
                };
            }
        }

        await loadInvoices();
    };
})();
