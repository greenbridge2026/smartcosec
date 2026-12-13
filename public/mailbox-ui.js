// Shared Digital Mail Box UI Module (Admin Portal, Staff Portal, and Client Portal)
(function () {
    const MAIL_CATEGORIES = [
        'Government / Statutory',
        'Tax / IRAS',
        'Bank / Financial',
        'Legal / Notice',
        'Courier / Parcel',
        'General'
    ];

    const QUICK_SENDERS = ['ACRA', 'IRAS', 'DBS / Bank', 'MOM', 'Legal / Court', 'Courier'];

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtSize(bytes) {
        const b = Number(bytes || 0);
        if (!b) return '';
        if (b < 1024) return `${b} B`;
        if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
        return `${(b / (1024 * 1024)).toFixed(2)} MB`;
    }

    window.initMailBoxModule = function initMailBoxModule(containerEl, opts = {}) {
        if (!containerEl) return;
        const mode = opts.mode || 'admin'; // 'admin' or 'client'
        const isClientMode = mode === 'client';
        const uploadedBy = opts.uploadedBy || 'Admin';
        const scopeClientId = opts.clientId || '';
        const scopeClientEmail = opts.clientEmail || '';
        const scopeCompanyName = opts.companyName || '';

        const state = {
            items: [],
            summary: { totalCount: 0, unreadCount: 0, readCount: 0, forwardedCount: 0, thisMonthCount: 0 },
            bucketConfigured: false,
            bucketName: '',
            clients: [],
            loading: true,
            statusFilter: 'ALL',
            categoryFilter: 'ALL',
            searchQuery: '',
            modalOpen: false,
            saving: false,
            clientSearchText: '',
            clientDropdownOpen: false,
            selectedClientId: '',
            formCompanyName: '',
            formClientName: '',
            formClientEmail: '',
            formSenderName: '',
            formMailType: 'Government / Statutory',
            formSubject: '',
            formReceivedDate: new Date().toISOString().split('T')[0],
            formNotes: '',
            formNotifyClient: true,
            selectedFile: null
        };

        async function loadMail() {
            state.loading = true;
            render();
            try {
                const params = new URLSearchParams();
                if (state.statusFilter !== 'ALL') params.set('status', state.statusFilter);
                if (state.categoryFilter !== 'ALL') params.set('mailType', state.categoryFilter);
                if (state.searchQuery.trim()) params.set('q', state.searchQuery.trim());
                if (isClientMode) {
                    if (scopeClientId) params.set('clientId', scopeClientId);
                    if (scopeClientEmail) params.set('clientEmail', scopeClientEmail);
                    if (scopeCompanyName) params.set('companyName', scopeCompanyName);
                }
                const res = await fetch('/api/mailbox?' + params.toString());
                if (res.ok) {
                    const data = await res.json();
                    state.items = data.items || [];
                    state.summary = data.summary || state.summary;
                    state.bucketConfigured = Boolean(data.bucketConfigured);
                    state.bucketName = data.bucketName || '';
                }
            } catch (e) {
                console.error('Failed to load mailbox items:', e);
            } finally {
                state.loading = false;
                render();
            }
        }

        async function loadClients() {
            if (isClientMode) return;
            try {
                const res = await fetch('/api/mailbox/clients');
                if (res.ok) {
                    state.clients = await res.json();
                }
            } catch (e) {
                console.error('Failed to load clients for mailbox:', e);
            }
        }

        function resetModal() {
            state.clientSearchText = '';
            state.clientDropdownOpen = false;
            state.selectedClientId = '';
            state.formCompanyName = '';
            state.formClientName = '';
            state.formClientEmail = '';
            state.formSenderName = '';
            state.formMailType = 'Government / Statutory';
            state.formSubject = '';
            state.formReceivedDate = new Date().toISOString().split('T')[0];
            state.formNotes = '';
            state.formNotifyClient = true;
            state.selectedFile = null;
        }

        function statusBadge(st) {
            const s = (st || 'UNREAD').toUpperCase();
            if (s === 'READ') return `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">READ</span>`;
            if (s === 'FORWARDED') return `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700 border border-blue-200">FORWARDED</span>`;
            return `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">UNREAD</span>`;
        }

        function render() {
            const s = state.summary;
            const filteredClients = state.clients.filter(c => {
                const q = state.clientSearchText.toLowerCase().trim();
                if (!q) return true;
                return (c.companyName || '').toLowerCase().includes(q)
                    || (c.clientName || '').toLowerCase().includes(q)
                    || (c.clientEmail || '').toLowerCase().includes(q);
            }).slice(0, 25);

            containerEl.innerHTML = `
                <div class="space-y-6">
                    <!-- Header -->
                    <div class="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h2 class="text-xl font-extrabold text-slate-900 tracking-tight">${isClientMode ? 'Digital Mail Box' : 'Digital Mail Box & Physical Mailroom'}</h2>
                            <p class="text-xs text-slate-500 mt-0.5">${isClientMode ? 'Physical letters and covers received at your registered office address and scanned for your review.' : `Scan physical letters received at the corporate office address and upload to GCP bucket${state.bucketName ? ` (${esc(state.bucketName)})` : ''} linked to each client.`}</p>
                        </div>
                        ${!isClientMode ? `
                            <button type="button" id="mb-open-modal-btn" class="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-sm shadow-blue-500/20 flex items-center gap-2 cursor-pointer transition">
                                <span>+ Scan &amp; Upload Mail</span>
                            </button>
                        ` : ''}
                    </div>

                    <!-- KPI Cards -->
                    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
                        <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
                            <div class="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Scanned Mail</div>
                            <div class="text-2xl font-extrabold text-slate-900 mt-1">${s.totalCount || 0}</div>
                            <div class="text-[11px] text-slate-500 mt-1">All recorded letters</div>
                        </div>
                        <div class="bg-white p-4 rounded-2xl border border-amber-200 shadow-xs">
                            <div class="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Unread</div>
                            <div class="text-2xl font-extrabold text-amber-700 mt-1">${s.unreadCount || 0}</div>
                            <div class="text-[11px] text-amber-700 font-semibold mt-1">Awaiting review</div>
                        </div>
                        <div class="bg-white p-4 rounded-2xl border border-emerald-200 shadow-xs">
                            <div class="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Read</div>
                            <div class="text-2xl font-extrabold text-emerald-700 mt-1">${s.readCount || 0}</div>
                            <div class="text-[11px] text-emerald-700 font-semibold mt-1">Viewed in portal</div>
                        </div>
                        <div class="bg-white p-4 rounded-2xl border border-blue-200 shadow-xs">
                            <div class="text-[10px] font-bold text-blue-600 uppercase tracking-wider">This Month</div>
                            <div class="text-2xl font-extrabold text-blue-700 mt-1">${s.thisMonthCount || 0}</div>
                            <div class="text-[11px] text-blue-700 font-semibold mt-1">${state.bucketConfigured ? 'GCP Bucket Active' : 'Storage Ready'}</div>
                        </div>
                    </div>

                    <!-- Filters & Search -->
                    <div class="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-1.5">
                            ${['ALL', 'UNREAD', 'READ', 'FORWARDED'].map(st => `
                                <button type="button" data-mb-status="${st}" class="mb-status-tab px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition ${state.statusFilter === st ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}">${st === 'ALL' ? 'All' : st.charAt(0) + st.slice(1).toLowerCase()}</button>
                            `).join('')}
                            <select id="mb-cat-filter" class="ml-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 focus:outline-none">
                                <option value="ALL" ${state.categoryFilter === 'ALL' ? 'selected' : ''}>All Categories</option>
                                ${MAIL_CATEGORIES.map(c => `<option value="${esc(c)}" ${state.categoryFilter === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                            </select>
                        </div>
                        <div class="flex items-center gap-2 flex-1 max-w-md justify-end">
                            <input type="text" id="mb-search-input" value="${esc(state.searchQuery)}" placeholder="Search mail ref, company, sender, subject..." class="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500">
                            <button type="button" id="mb-refresh-btn" class="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">Refresh</button>
                        </div>
                    </div>

                    <!-- Mail List Table -->
                    <div class="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse">
                                <thead>
                                    <tr class="bg-slate-50 border-b border-slate-200 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                        <th class="px-4 py-3">Mail Ref &amp; Date</th>
                                        ${!isClientMode ? `<th class="px-4 py-3">Client / Company</th>` : ''}
                                        <th class="px-4 py-3">Sender &amp; Subject</th>
                                        <th class="px-4 py-3">Scanned File</th>
                                        <th class="px-4 py-3">Status</th>
                                        <th class="px-4 py-3 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-100 text-xs">
                                    ${state.loading ? `
                                        <tr><td colspan="${isClientMode ? 5 : 6}" class="px-4 py-10 text-center text-slate-400">Loading mail box...</td></tr>
                                    ` : state.items.length === 0 ? `
                                        <tr><td colspan="${isClientMode ? 5 : 6}" class="px-4 py-12 text-center text-slate-400">No scanned mail items found.</td></tr>
                                    ` : state.items.map(item => `
                                        <tr class="hover:bg-slate-50/70">
                                            <td class="px-4 py-3 align-top whitespace-nowrap">
                                                <div class="font-mono font-bold text-slate-900">${esc(item.mailRef || 'MAIL')}</div>
                                                <div class="text-[10px] text-slate-400 mt-0.5">${esc(item.receivedDate || '')}</div>
                                            </td>
                                            ${!isClientMode ? `
                                                <td class="px-4 py-3 align-top">
                                                    <div class="font-bold text-slate-900">${esc(item.companyName || item.clientName || 'Client')}</div>
                                                    <div class="text-[11px] text-slate-500">${esc(item.clientName || '')}${item.clientEmail ? ` • ${esc(item.clientEmail)}` : ''}</div>
                                                </td>
                                            ` : ''}
                                            <td class="px-4 py-3 align-top max-w-[260px]">
                                                <div class="font-bold text-slate-900">${esc(item.senderName || 'Postal / Courier')}</div>
                                                <div class="text-[11px] text-slate-700 truncate" title="${esc(item.subject || '')}">${esc(item.subject || 'Scanned Mail')}</div>
                                                <span class="inline-block mt-1 px-2 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">${esc(item.mailType || 'General')}</span>
                                            </td>
                                            <td class="px-4 py-3 align-top">
                                                <div class="text-[11px] font-semibold text-slate-700 truncate max-w-[180px]" title="${esc(item.fileName || '')}">${esc(item.fileName || 'document.pdf')}</div>
                                                <div class="text-[10px] text-slate-400">${fmtSize(item.fileSize)}${item.uploadedBy ? ` • By ${esc(item.uploadedBy)}` : ''}</div>
                                            </td>
                                            <td class="px-4 py-3 align-top">
                                                ${statusBadge(item.status)}
                                            </td>
                                            <td class="px-4 py-3 align-top text-right whitespace-nowrap">
                                                <div class="flex items-center justify-end gap-1.5">
                                                    <button type="button" data-mb-view="${esc(item.id)}" class="mb-view-btn px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold cursor-pointer">View Scan</button>
                                                    ${!isClientMode ? `
                                                        ${item.status !== 'FORWARDED' ? `<button type="button" data-mb-status-id="${esc(item.id)}" data-mb-next="FORWARDED" class="mb-set-status-btn px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-bold cursor-pointer">Mark Forwarded</button>` : ''}
                                                        <button type="button" data-mb-del="${esc(item.id)}" class="mb-del-btn px-2 py-1 text-slate-400 hover:text-rose-600 text-[10px] font-bold cursor-pointer" title="Delete">&times;</button>
                                                    ` : ''}
                                                </div>
                                            </td>
                                        </tr>
                                    `).join('')}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                ${!isClientMode && state.modalOpen ? `
                <div class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
                    <div class="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
                        <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
                            <div>
                                <h3 class="text-base font-extrabold">Scan &amp; Upload Physical Mail</h3>
                                <p class="text-[11px] text-slate-300 mt-0.5">Upload scanned cover/letter to GCP bucket and link it to the client.</p>
                            </div>
                            <button type="button" id="mb-close-modal-btn" class="text-slate-300 hover:text-white text-lg font-bold cursor-pointer px-2">&times;</button>
                        </div>

                        <div class="p-6 overflow-y-auto space-y-4">
                            <!-- Client Lookup & Details -->
                            <div class="space-y-3">
                                <div class="space-y-1.5 relative">
                                    <label class="block text-[11px] font-bold text-slate-700">Search Client / Company (Auto-fills below)</label>
                                    <input type="text" id="mb-client-search" value="${esc(state.clientSearchText)}" placeholder="Search by company name, client name, or email..." autocomplete="off" class="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500">
                                    ${state.clientDropdownOpen ? `
                                        <div class="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-xl max-h-44 overflow-y-auto z-50 divide-y divide-slate-100">
                                            ${filteredClients.length === 0 ? `<div class="p-3 text-xs text-slate-400 italic text-center">No matching clients found. Enter details below directly.</div>` : filteredClients.map((c, idx) => `
                                                <div data-mb-pick="${idx}" class="mb-pick-client p-3 hover:bg-blue-50 cursor-pointer">
                                                    <div class="text-xs font-bold text-slate-900">${esc(c.companyName || c.clientName)}</div>
                                                    <div class="text-[11px] text-slate-500">${esc(c.clientName || '')} ${c.clientEmail ? `• ${esc(c.clientEmail)}` : ''}</div>
                                                </div>
                                            `).join('')}
                                        </div>
                                    ` : ''}
                                </div>
                                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label class="block text-[11px] font-bold text-slate-700 mb-1">Company Name *</label>
                                        <input type="text" id="mb-company" value="${esc(state.formCompanyName)}" placeholder="Acme Pte. Ltd." class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                    <div>
                                        <label class="block text-[11px] font-bold text-slate-700 mb-1">Contact Name</label>
                                        <input type="text" id="mb-client-name" value="${esc(state.formClientName)}" placeholder="John Tan" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                    <div>
                                        <label class="block text-[11px] font-bold text-slate-700 mb-1">Client Email</label>
                                        <input type="email" id="mb-client-email" value="${esc(state.formClientEmail)}" placeholder="client@company.com" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                </div>
                            </div>

                            <!-- Sender & Category -->
                            <div class="space-y-2">
                                <div class="flex flex-wrap items-center justify-between gap-2">
                                    <label class="text-[11px] font-bold text-slate-700">Sender / Authority</label>
                                    <div class="flex flex-wrap gap-1.5">
                                        ${QUICK_SENDERS.map(qs => `<button type="button" data-mb-sender="${esc(qs)}" class="mb-quick-sender px-2 py-0.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded text-[10px] font-bold cursor-pointer">+ ${esc(qs)}</button>`).join('')}
                                    </div>
                                </div>
                                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <input type="text" id="mb-sender-input" value="${esc(state.formSenderName)}" placeholder="e.g. ACRA, IRAS, DBS Bank" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                    <div>
                                        <select id="mb-type-select" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                            ${MAIL_CATEGORIES.map(c => `<option value="${esc(c)}" ${state.formMailType === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
                                        </select>
                                    </div>
                                    <div>
                                        <input type="date" id="mb-received-date" value="${esc(state.formReceivedDate)}" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                    </div>
                                </div>
                            </div>

                            <!-- Subject & Notes -->
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label class="block text-[11px] font-bold text-slate-700 mb-1">Subject / Letter Title *</label>
                                    <input type="text" id="mb-subject" value="${esc(state.formSubject)}" placeholder="e.g. Notice of Assessment / Bank Statement" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                </div>
                                <div>
                                    <label class="block text-[11px] font-bold text-slate-700 mb-1">Notes (Optional)</label>
                                    <input type="text" id="mb-notes" value="${esc(state.formNotes)}" placeholder="e.g. Urgent action required before 30 Dec" class="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold">
                                </div>
                            </div>

                            <!-- File Upload -->
                            <div>
                                <label class="block text-[11px] font-bold text-slate-700 mb-1.5">Scanned Cover / Letter File (PDF or Image) *</label>
                                <label class="flex flex-col items-center justify-center p-5 border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-xl bg-slate-50 cursor-pointer transition">
                                    <input type="file" id="mb-file-input" accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*" class="hidden">
                                    <div class="text-xs font-bold text-slate-700">${state.selectedFile ? esc(state.selectedFile.name) : 'Click to choose scanned PDF or photo'}</div>
                                    <div class="text-[11px] text-slate-400 mt-1">${state.selectedFile ? fmtSize(state.selectedFile.size) : 'Uploads directly to GCP bucket linked to this client'}</div>
                                </label>
                            </div>

                            <label class="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                <input type="checkbox" id="mb-notify-chk" ${state.formNotifyClient ? 'checked' : ''} class="rounded border-slate-300">
                                <span>Send email alert to client when uploaded</span>
                            </label>
                        </div>

                        <div class="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
                            <button type="button" id="mb-cancel-btn" class="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">Cancel</button>
                            <button type="button" id="mb-submit-btn" ${state.saving ? 'disabled' : ''} class="px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-extrabold cursor-pointer">${state.saving ? 'Uploading to Bucket...' : 'Upload & Link to Client'}</button>
                        </div>
                    </div>
                </div>
                ` : ''}
            `;

            bindEvents(filteredClients);
        }

        function bindEvents(filteredClients) {
            const openBtn = containerEl.querySelector('#mb-open-modal-btn');
            if (openBtn) openBtn.onclick = () => { resetModal(); state.modalOpen = true; render(); };

            containerEl.querySelectorAll('.mb-status-tab').forEach(btn => {
                btn.onclick = () => { state.statusFilter = btn.dataset.mbStatus; loadMail(); };
            });

            const catSel = containerEl.querySelector('#mb-cat-filter');
            if (catSel) catSel.onchange = () => { state.categoryFilter = catSel.value; loadMail(); };

            const searchInp = containerEl.querySelector('#mb-search-input');
            if (searchInp) {
                searchInp.onkeydown = (e) => {
                    if (e.key === 'Enter') { state.searchQuery = searchInp.value; loadMail(); }
                };
                searchInp.oninput = () => { state.searchQuery = searchInp.value; };
            }

            const refreshBtn = containerEl.querySelector('#mb-refresh-btn');
            if (refreshBtn) refreshBtn.onclick = () => loadMail();

            containerEl.querySelectorAll('.mb-view-btn').forEach(btn => {
                btn.onclick = async () => {
                    const id = btn.dataset.mbView;
                    window.open(`/api/mailbox/${encodeURIComponent(id)}/download`, '_blank');
                    if (isClientMode) {
                        await fetch(`/api/mailbox/${encodeURIComponent(id)}/status`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: 'READ' })
                        });
                        loadMail();
                    }
                };
            });

            containerEl.querySelectorAll('.mb-set-status-btn').forEach(btn => {
                btn.onclick = async () => {
                    const id = btn.dataset.mbStatusId;
                    const next = btn.dataset.mbNext;
                    const res = await fetch(`/api/mailbox/${encodeURIComponent(id)}/status`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status: next })
                    });
                    if (res.ok) loadMail();
                };
            });

            containerEl.querySelectorAll('.mb-del-btn').forEach(btn => {
                btn.onclick = async () => {
                    if (!confirm('Delete this scanned mail record and its file from the bucket?')) return;
                    const res = await fetch(`/api/mailbox/${encodeURIComponent(btn.dataset.mbDel)}`, { method: 'DELETE' });
                    if (res.ok) loadMail();
                };
            });

            const closeBtn = containerEl.querySelector('#mb-close-modal-btn');
            const cancelBtn = containerEl.querySelector('#mb-cancel-btn');
            if (closeBtn) closeBtn.onclick = () => { state.modalOpen = false; render(); };
            if (cancelBtn) cancelBtn.onclick = () => { state.modalOpen = false; render(); };

            const cliSearch = containerEl.querySelector('#mb-client-search');
            if (cliSearch) {
                cliSearch.onfocus = () => {
                    if (!state.clientDropdownOpen) {
                        state.clientDropdownOpen = true;
                        render();
                        const inp = containerEl.querySelector('#mb-client-search');
                        if (inp) inp.focus();
                    }
                };
                cliSearch.oninput = () => {
                    state.clientSearchText = cliSearch.value;
                    state.clientDropdownOpen = true;
                    render();
                    const inp = containerEl.querySelector('#mb-client-search');
                    if (inp) {
                        inp.focus();
                        inp.setSelectionRange(inp.value.length, inp.value.length);
                    }
                };
            }

            containerEl.querySelectorAll('.mb-pick-client').forEach(el => {
                el.onclick = () => {
                    const picked = filteredClients[Number(el.dataset.mbPick)];
                    if (picked) {
                        state.selectedClientId = picked.clientId || '';
                        state.clientSearchText = picked.companyName || picked.clientName || '';
                        state.formCompanyName = picked.companyName || '';
                        state.formClientName = picked.clientName || '';
                        state.formClientEmail = picked.clientEmail || '';
                        state.clientDropdownOpen = false;
                        render();
                    }
                };
            });

            const compInp = containerEl.querySelector('#mb-company');
            const cnameInp = containerEl.querySelector('#mb-client-name');
            const cemailInp = containerEl.querySelector('#mb-client-email');
            const senderInp = containerEl.querySelector('#mb-sender-input');
            const typeSel = containerEl.querySelector('#mb-type-select');
            const dateInp = containerEl.querySelector('#mb-received-date');
            const subjInp = containerEl.querySelector('#mb-subject');
            const notesInp = containerEl.querySelector('#mb-notes');
            const notifyChk = containerEl.querySelector('#mb-notify-chk');
            const fileInp = containerEl.querySelector('#mb-file-input');

            if (compInp) compInp.oninput = () => { state.formCompanyName = compInp.value; };
            if (cnameInp) cnameInp.oninput = () => { state.formClientName = cnameInp.value; };
            if (cemailInp) cemailInp.oninput = () => { state.formClientEmail = cemailInp.value; };
            if (senderInp) senderInp.oninput = () => { state.formSenderName = senderInp.value; };
            if (typeSel) typeSel.onchange = () => { state.formMailType = typeSel.value; };
            if (dateInp) dateInp.onchange = () => { state.formReceivedDate = dateInp.value; };
            if (subjInp) subjInp.oninput = () => { state.formSubject = subjInp.value; };
            if (notesInp) notesInp.oninput = () => { state.formNotes = notesInp.value; };
            if (notifyChk) notifyChk.onchange = () => { state.formNotifyClient = notifyChk.checked; };
            if (fileInp) fileInp.onchange = () => {
                state.selectedFile = fileInp.files && fileInp.files[0] ? fileInp.files[0] : null;
                render();
            };

            containerEl.querySelectorAll('.mb-quick-sender').forEach(btn => {
                btn.onclick = () => {
                    state.formSenderName = btn.dataset.mbSender;
                    render();
                };
            });

            const submitBtn = containerEl.querySelector('#mb-submit-btn');
            if (submitBtn) {
                submitBtn.onclick = async () => {
                    if (!state.formCompanyName.trim() && !state.formClientName.trim()) {
                        alert('Please select a client or enter a Company Name.');
                        return;
                    }
                    if (!state.selectedFile) {
                        alert('Please choose a scanned PDF or image file to upload.');
                        return;
                    }
                    state.saving = true;
                    render();
                    try {
                        const fd = new FormData();
                        fd.append('file', state.selectedFile);
                        fd.append('clientId', state.selectedClientId);
                        fd.append('companyName', state.formCompanyName.trim());
                        fd.append('clientName', state.formClientName.trim());
                        fd.append('clientEmail', state.formClientEmail.trim());
                        fd.append('senderName', state.formSenderName.trim() || 'Postal / Courier');
                        fd.append('mailType', state.formMailType);
                        fd.append('subject', state.formSubject.trim() || state.selectedFile.name);
                        fd.append('receivedDate', state.formReceivedDate);
                        fd.append('notes', state.formNotes.trim());
                        fd.append('notifyClient', String(state.formNotifyClient));
                        fd.append('uploadedBy', uploadedBy);

                        const res = await fetch('/api/mailbox/upload', { method: 'POST', body: fd });
                        const data = await res.json();
                        if (res.ok) {
                            state.modalOpen = false;
                            loadMail();
                        } else {
                            alert(data.error || 'Failed to upload scanned mail.');
                        }
                    } catch (e) {
                        alert('Network error while uploading mail scan.');
                    } finally {
                        state.saving = false;
                        render();
                    }
                };
            }
        }

        loadMail();
        loadClients();
    };
})();
