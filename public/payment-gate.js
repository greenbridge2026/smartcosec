(function () {
    const DEFAULT_SERVICES = [
        { serviceName: 'Company Incorporation Service', description: 'End-to-end Singapore Pte Ltd incorporation', amount: 1000 },
        { serviceName: 'ACRA Name & Registration Filing Fee', description: 'Official ACRA statutory filing fee', amount: 315 },
        { serviceName: 'Corporate Secretary (Annual)', description: 'Statutory company secretary appointment', amount: 900 },
        { serviceName: 'Registered Office Address (Annual)', description: 'Singapore registered business address', amount: 600 },
        { serviceName: 'Nominee Director Service (Annual)', description: 'Local resident nominee director', amount: 3000 }
    ];

    let catalogCache = null;

    async function loadCatalogServices() {
        if (catalogCache) return catalogCache;
        try {
            const res = await fetch('/api/catalog');
            if (res.ok) {
                const list = await res.json();
                if (Array.isArray(list) && list.length > 0) {
                    catalogCache = list.map(c => ({
                        serviceName: c.name || 'Service',
                        description: c.description || '',
                        amount: parseFloat(String(c.price || '0').replace(/[^0-9.]/g, '')) || 0
                    })).filter(c => c.amount > 0);
                    if (catalogCache.length > 0) return catalogCache;
                }
            }
        } catch (e) {}
        catalogCache = DEFAULT_SERVICES;
        return catalogCache;
    }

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

    window.renderPaymentStatusBadge = function (app) {
        const decision = (app && app.paymentDecision) || 'NOT_SET';
        const status = (app && app.paymentStatus) || 'NOT_REQUIRED';
        const currency = (app && app.paymentCurrency) || 'SGD';
        const total = Number((app && app.paymentTotalAmount) || 0);

        if (decision === 'COLLECT_LATER' || status === 'DEFERRED') {
            return '<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-50 text-blue-700 border border-blue-200 whitespace-nowrap">Collect Later</span>';
        }
        if (decision === 'COLLECT_NOW' && status === 'PAID') {
            return `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-50 text-emerald-700 border border-emerald-200 whitespace-nowrap">Paid (${esc(fmtMoney(currency, total))})</span>`;
        }
        if (decision === 'COLLECT_NOW' && status === 'PENDING') {
            return `<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-amber-50 text-amber-700 border border-amber-200 whitespace-nowrap">Pending (${esc(fmtMoney(currency, total))})</span>`;
        }
        return '<span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-slate-100 text-slate-500 whitespace-nowrap">Not Set</span>';
    };

    window.renderOnboardingPaymentGate = async function (containerEl, record, options) {
        if (!containerEl || !record) return;
        const opts = options || {};
        const headers = typeof opts.getHeaders === 'function' ? opts.getHeaders() : { 'Content-Type': 'application/json' };
        const decidedBy = opts.decidedBy || 'Management';
        const apiBase = opts.apiBase || `/api/onboarding/${record.id}`;

        const presets = await loadCatalogServices();

        let decision = record.paymentDecision || 'NOT_SET';
        let pStatus = record.paymentStatus || 'NOT_REQUIRED';
        let acraStatus = record.acraFilingStatus || 'PENDING_REVIEW';
        let currency = record.paymentCurrency || 'SGD';
        let discountType = record.paymentDiscountType || record.discountType || 'none';
        let discountValue = Number(record.paymentDiscountValue ?? record.discountValue ?? 0);
        let discountLabel = record.paymentDiscountLabel || record.discountLabel || '';
        const applySavedRecord = (updated) => {
            if (!updated || typeof updated !== 'object') return;
            const fields = [
                'paymentDecision', 'paymentStatus', 'acraFilingStatus', 'paymentCurrency',
                'paymentOriginalAmount', 'paymentDiscountType', 'paymentDiscountValue',
                'paymentDiscountAmount', 'paymentDiscountLabel', 'paymentTotalAmount',
                'paymentAmount', 'paymentItems', 'paymentInvoiceId', 'paymentNotes',
                'paymentDecidedBy', 'paymentDecidedAt', 'paymentPaidAt', 'paymentMethod', 'paymentReference'
            ];
            fields.forEach(k => {
                if (updated[k] !== undefined) record[k] = updated[k];
            });
            decision = record.paymentDecision || decision;
            pStatus = record.paymentStatus || pStatus;
            acraStatus = record.acraFilingStatus || acraStatus;
            currency = record.paymentCurrency || currency;
            discountType = record.paymentDiscountType || discountType || 'none';
            discountValue = Number(record.paymentDiscountValue ?? discountValue ?? 0);
            discountLabel = record.paymentDiscountLabel ?? discountLabel ?? '';
            if (Array.isArray(record.paymentItems) && record.paymentItems.length > 0) {
                items = record.paymentItems.map(it => ({
                    serviceName: it.serviceName || '',
                    description: it.description || '',
                    amount: Number(it.amount || 0)
                }));
            }
            activeMode = decision === 'COLLECT_LATER' ? 'COLLECT_LATER' : 'COLLECT_NOW';
        };

        let items = Array.isArray(record.paymentItems) && record.paymentItems.length > 0
            ? record.paymentItems.map(it => ({
                serviceName: it.serviceName || '',
                description: it.description || '',
                amount: Number(it.amount || 0)
            }))
            : [
                { serviceName: 'Company Incorporation Service', description: 'Singapore Pte Ltd incorporation', amount: 1000 },
                { serviceName: 'ACRA Name & Registration Filing Fee', description: 'Official ACRA statutory fee', amount: 315 }
            ];

        let activeMode = decision === 'COLLECT_LATER' ? 'COLLECT_LATER' : 'COLLECT_NOW';

        function discSummaryHtml(rec, cur) {
            const orig = Number(rec.paymentOriginalAmount || 0);
            const disc = Number(rec.paymentDiscountAmount || 0);
            const fin = Number(rec.paymentTotalAmount || 0);
            if (disc <= 0) return '';
            const lbl = rec.paymentDiscountLabel || (rec.paymentDiscountType === 'percentage' ? `Discount (${rec.paymentDiscountValue || 0}%)` : 'Discount');
            return ` Original: ${esc(fmtMoney(cur, orig))} · ${esc(lbl)}: -${esc(fmtMoney(cur, disc))} · Final Payable: ${esc(fmtMoney(cur, fin))}.`;
        }

        function statusBannerHtml() {
            if (decision === 'COLLECT_LATER' || pStatus === 'DEFERRED') {
                return `
                    <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                        <div>
                            <div class="text-xs font-extrabold text-emerald-800">Well-Known Client — Collect Payment Later</div>
                            <div class="text-[11px] text-emerald-700 mt-0.5">Cleared for official ACRA company registration. Decided by ${esc(record.paymentDecidedBy || 'Management')}.</div>
                        </div>
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-600 text-white shrink-0">Ready for ACRA</span>
                    </div>`;
            }
            if (decision === 'COLLECT_NOW' && pStatus === 'PAID') {
                return `
                    <div class="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
                        <div>
                            <div class="text-xs font-extrabold text-emerald-800">Payment Received (${esc(fmtMoney(currency, record.paymentTotalAmount))})</div>
                            <div class="text-[11px] text-emerald-700 mt-0.5">Method: ${esc(record.paymentMethod || 'Confirmed')} ${record.paymentReference ? '• Ref: ' + esc(record.paymentReference) : ''} — Cleared for ACRA registration.${discSummaryHtml(record, currency)}</div>
                        </div>
                        <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-600 text-white shrink-0">Paid • Ready for ACRA</span>
                    </div>`;
            }
            if (decision === 'COLLECT_NOW' && pStatus === 'PENDING') {
                return `
                    <div class="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div class="text-xs font-extrabold text-amber-900">Awaiting Client Payment — ${esc(fmtMoney(currency, record.paymentTotalAmount))}</div>
                            <div class="text-[11px] text-amber-800 mt-0.5">Invoice sent to client portal (${(record.paymentItems || []).length} service(s)).${discSummaryHtml(record, currency)} ACRA registration is on hold until payment is confirmed.</div>
                        </div>
                        <button type="button" id="pg-mark-paid-btn" class="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold transition-all cursor-pointer shrink-0">
                            Mark Payment Received
                        </button>
                    </div>`;
            }
            return `
                <div class="p-3.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-between gap-3">
                    <div>
                        <div class="text-xs font-extrabold text-blue-900">Management Payment Decision Required Before ACRA Filing</div>
                        <div class="text-[11px] text-blue-700 mt-0.5">Choose whether to collect itemized service fees now or defer payment for a well-known client.</div>
                    </div>
                    <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-blue-600 text-white shrink-0">${esc(acraStatus.replace(/_/g, ' '))}</span>
                </div>`;
        }

        function calcBreakdown() {
            const round2 = n => Math.round((Number(n) || 0) * 100) / 100;
            const originalAmount = round2(items.reduce((sum, it) => sum + Math.max(0, parseFloat(it.amount) || 0), 0));
            const rawVal = Math.max(0, Number(discountValue) || 0);
            let discountAmount = 0;
            if (discountType === 'percentage') {
                discountAmount = round2(originalAmount * (Math.min(100, rawVal) / 100));
            } else if (discountType === 'fixed') {
                discountAmount = round2(Math.min(originalAmount, rawVal));
            }
            discountAmount = Math.max(0, Math.min(originalAmount, discountAmount));
            const finalPayable = round2(Math.max(0, originalAmount - discountAmount));
            return { originalAmount, discountAmount, finalPayable };
        }

        function render() {
            const bd = calcBreakdown();
            const curEl = containerEl.querySelector('#pg-currency');
            const selectedCurrency = curEl ? curEl.value : currency;

            containerEl.innerHTML = `
                <div class="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm">
                    <div class="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div class="text-sm font-extrabold text-slate-900">Pre-ACRA Payment Gate & Service Fee Configuration</div>
                            <div class="text-[11px] text-slate-500">Step after document approval: decide whether to collect payment before ACRA registration or collect later.</div>
                        </div>
                    </div>

                    ${statusBannerHtml()}

                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button type="button" id="pg-mode-now" class="p-3.5 rounded-xl border text-left transition-all cursor-pointer ${activeMode === 'COLLECT_NOW' ? 'border-blue-600 bg-blue-50/70 ring-2 ring-blue-500/20' : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100'}">
                            <div class="text-xs font-extrabold text-slate-900">Collect Payment Before ACRA</div>
                            <div class="text-[11px] text-slate-500 mt-0.5">Configure service-by-service fees and send invoice to client.</div>
                        </button>
                        <button type="button" id="pg-mode-later" class="p-3.5 rounded-xl border text-left transition-all cursor-pointer ${activeMode === 'COLLECT_LATER' ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500/20' : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100'}">
                            <div class="text-xs font-extrabold text-slate-900">Well-Known Client — Collect Later</div>
                            <div class="text-[11px] text-slate-500 mt-0.5">Skip upfront payment gate and proceed directly to ACRA filing.</div>
                        </button>
                    </div>

                    ${activeMode === 'COLLECT_NOW' ? `
                        <div class="space-y-3 pt-1">
                            <div class="flex flex-wrap items-center justify-between gap-2">
                                <div class="text-[11px] font-bold text-slate-600 uppercase tracking-wider">Quick Add Service</div>
                                <div class="flex items-center gap-2">
                                    <label class="text-[11px] font-bold text-slate-500">Currency</label>
                                    <select id="pg-currency" class="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-bold text-slate-800">
                                        ${['SGD', 'USD', 'HKD', 'AED', 'AUD', 'GBP'].map(c => `<option value="${c}" ${c === selectedCurrency ? 'selected' : ''}>${c}</option>`).join('')}
                                    </select>
                                </div>
                            </div>

                            <div class="flex flex-wrap gap-1.5">
                                ${presets.map((p, idx) => `
                                    <button type="button" data-preset-idx="${idx}" class="pg-preset-btn px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer">
                                        + ${esc(p.serviceName)}
                                    </button>
                                `).join('')}
                            </div>

                            <div class="border border-slate-200 rounded-xl overflow-hidden">
                                <table class="w-full text-left border-collapse">
                                    <thead class="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase">
                                        <tr>
                                            <th class="px-3 py-2">Service Name</th>
                                            <th class="px-3 py-2">Description (Optional)</th>
                                            <th class="px-3 py-2 w-32">Amount (${esc(selectedCurrency)})</th>
                                            <th class="px-3 py-2 w-12 text-center"></th>
                                        </tr>
                                    </thead>
                                    <tbody class="divide-y divide-slate-100">
                                        ${items.map((it, idx) => `
                                            <tr>
                                                <td class="p-2">
                                                    <input type="text" data-field="serviceName" data-idx="${idx}" value="${esc(it.serviceName)}" placeholder="e.g. Company Incorporation" class="pg-item-input w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500">
                                                </td>
                                                <td class="p-2">
                                                    <input type="text" data-field="description" data-idx="${idx}" value="${esc(it.description)}" placeholder="Service details" class="pg-item-input w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500">
                                                </td>
                                                <td class="p-2">
                                                    <input type="number" min="0" step="0.01" data-field="amount" data-idx="${idx}" value="${it.amount}" class="pg-item-input w-full px-2.5 py-1.5 text-xs font-bold text-right border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500">
                                                </td>
                                                <td class="p-2 text-center">
                                                    <button type="button" data-remove-idx="${idx}" class="pg-remove-btn text-slate-400 hover:text-rose-600 text-xs font-bold px-2 py-1 cursor-pointer" title="Remove">✕</button>
                                                </td>
                                            </tr>
                                        `).join('')}
                                    </tbody>
                                </table>
                            </div>

                            <div class="flex flex-wrap items-center justify-between gap-3">
                                <button type="button" id="pg-add-row" class="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer">+ Add Custom Service</button>
                            </div>

                            <div class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                                <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div>
                                        <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Discount Type</label>
                                        <select id="pg-discount-type" class="w-full px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-white">
                                            <option value="none" ${discountType === 'none' ? 'selected' : ''}>No Discount</option>
                                            <option value="percentage" ${discountType === 'percentage' ? 'selected' : ''}>Percentage (%)</option>
                                            <option value="fixed" ${discountType === 'fixed' ? 'selected' : ''}>Fixed Amount (${esc(selectedCurrency)})</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">${discountType === 'percentage' ? 'Discount (%)' : `Discount (${esc(selectedCurrency)})`}</label>
                                        <input type="text" inputmode="decimal" id="pg-discount-value" value="${esc(discountValue || 0)}" placeholder="0" ${discountType === 'none' ? 'disabled' : ''} class="w-full px-2.5 py-1.5 text-xs font-bold text-right border border-slate-200 rounded-lg bg-white disabled:bg-slate-100 disabled:text-slate-400">
                                    </div>
                                    <div>
                                        <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Discount Reason / Label</label>
                                        <input type="text" id="pg-discount-label" value="${esc(discountLabel)}" placeholder="e.g. Early Bird / Retainer Promo" ${discountType === 'none' ? 'disabled' : ''} class="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg bg-white disabled:bg-slate-100 disabled:text-slate-400">
                                    </div>
                                </div>
                                <div class="pt-2.5 border-t border-slate-200 space-y-1 text-xs">
                                    <div class="flex justify-between text-slate-600">
                                        <span>Original Price (Subtotal)</span>
                                        <span id="pg-original-display" class="font-bold text-slate-800">${esc(fmtMoney(selectedCurrency, bd.originalAmount))}</span>
                                    </div>
                                    <div id="pg-discount-row" class="flex justify-between text-emerald-700 ${bd.discountAmount > 0 ? '' : 'hidden'}">
                                        <span id="pg-discount-label-display">${esc(discountLabel || (discountType === 'percentage' ? `Discount (${discountValue}%)` : 'Discount'))}</span>
                                        <span id="pg-discount-display" class="font-bold">-${esc(fmtMoney(selectedCurrency, bd.discountAmount))}</span>
                                    </div>
                                    <div class="flex justify-between text-sm font-extrabold text-slate-900 pt-1 border-t border-slate-200">
                                        <span>Final Payable Amount</span>
                                        <span id="pg-total-display" class="text-blue-600">${esc(fmtMoney(selectedCurrency, bd.finalPayable))}</span>
                                    </div>
                                </div>
                            </div>

                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Due Date</label>
                                    <input type="date" id="pg-due-date" value="${esc(new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10))}" class="w-full px-3 py-2 text-xs font-semibold border border-slate-200 rounded-xl bg-slate-50">
                                </div>
                                <div>
                                    <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Payment / Management Notes</label>
                                    <input type="text" id="pg-notes" value="${esc(record.paymentNotes || '')}" placeholder="e.g. PayNow / Bank Transfer before ACRA lodgement" class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50">
                                </div>
                            </div>

                            <div class="flex justify-end pt-1">
                                <button type="button" id="pg-save-collect-now" class="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 cursor-pointer">
                                    Save Fee Config & Request Payment
                                </button>
                            </div>
                        </div>
                    ` : `
                        <div class="space-y-3 pt-1">
                            <div>
                                <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">Management Approval Note (Optional)</label>
                                <input type="text" id="pg-later-notes" value="${esc(record.paymentNotes || '')}" placeholder="e.g. Well-known retainer client — bill after ACRA incorporation" class="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl bg-slate-50">
                            </div>
                            <div class="flex justify-end">
                                <button type="button" id="pg-save-collect-later" class="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-500/20 cursor-pointer">
                                    Confirm Collect Later & Clear for ACRA Filing
                                </button>
                            </div>
                        </div>
                    `}
                </div>
            `;

            bindEvents(selectedCurrency);
        }

        function bindEvents(selectedCurrency) {
            const nowBtn = containerEl.querySelector('#pg-mode-now');
            const laterBtn = containerEl.querySelector('#pg-mode-later');
            if (nowBtn) nowBtn.onclick = () => { activeMode = 'COLLECT_NOW'; render(); };
            if (laterBtn) laterBtn.onclick = () => { activeMode = 'COLLECT_LATER'; render(); };

            const markPaidBtn = containerEl.querySelector('#pg-mark-paid-btn');
            if (markPaidBtn) {
                markPaidBtn.onclick = async () => {
                    const ref = prompt('Enter payment reference (optional, e.g. PayNow / Bank Ref):', '') || '';
                    markPaidBtn.disabled = true;
                    markPaidBtn.innerText = 'Confirming...';
                    try {
                        const res = await fetch(`${apiBase}/payment-confirm`, {
                            method: 'POST',
                            headers,
                            body: JSON.stringify({ paymentMethod: 'Staff / Admin Confirmed', paymentReference: ref, confirmedBy: decidedBy })
                        });
                        if (res.ok) {
                            const updated = await res.json();
                            applySavedRecord(updated);
                            render();
                            if (typeof opts.onUpdated === 'function') opts.onUpdated(updated);
                        } else {
                            alert('Failed to confirm payment.');
                        }
                    } catch (e) {
                        console.error(e);
                    }
                };
            }

            const curSelect = containerEl.querySelector('#pg-currency');
            if (curSelect) {
                curSelect.onchange = () => render();
            }

            containerEl.querySelectorAll('.pg-preset-btn').forEach(btn => {
                btn.onclick = () => {
                    const p = presets[Number(btn.dataset.presetIdx)];
                    if (p) {
                        items.push({ serviceName: p.serviceName, description: p.description, amount: p.amount });
                        render();
                    }
                };
            });

            const updateLiveTotals = () => {
                const bd = calcBreakdown();
                const origEl = containerEl.querySelector('#pg-original-display');
                const discRowEl = containerEl.querySelector('#pg-discount-row');
                const discLblEl = containerEl.querySelector('#pg-discount-label-display');
                const discValEl = containerEl.querySelector('#pg-discount-display');
                const totEl = containerEl.querySelector('#pg-total-display');
                if (origEl) origEl.innerText = fmtMoney(selectedCurrency, bd.originalAmount);
                if (discRowEl) discRowEl.classList.toggle('hidden', bd.discountAmount <= 0);
                if (discLblEl) discLblEl.innerText = discountLabel || (discountType === 'percentage' ? `Discount (${discountValue}%)` : 'Discount');
                if (discValEl) discValEl.innerText = '-' + fmtMoney(selectedCurrency, bd.discountAmount);
                if (totEl) totEl.innerText = fmtMoney(selectedCurrency, bd.finalPayable);
            };

            containerEl.querySelectorAll('.pg-item-input').forEach(inp => {
                inp.oninput = () => {
                    const idx = Number(inp.dataset.idx);
                    const field = inp.dataset.field;
                    if (!items[idx]) return;
                    items[idx][field] = field === 'amount' ? (parseFloat(inp.value) || 0) : inp.value;
                    updateLiveTotals();
                };
            });

            const discTypeEl = containerEl.querySelector('#pg-discount-type');
            const discValEl = containerEl.querySelector('#pg-discount-value');
            const discLblEl = containerEl.querySelector('#pg-discount-label');
            if (discTypeEl) {
                discTypeEl.onchange = () => {
                    discountType = discTypeEl.value;
                    if (discountType === 'none') discountValue = 0;
                    render();
                };
            }
            if (discValEl) {
                discValEl.oninput = () => {
                    const cleaned = String(discValEl.value || '').replace(/[^0-9.]/g, '').replace(/^0+(?=\d)/, '');
                    if (discValEl.value !== cleaned) discValEl.value = cleaned;
                    discountValue = cleaned ? (parseFloat(cleaned) || 0) : 0;
                    updateLiveTotals();
                };
                discValEl.onblur = () => {
                    if (discValEl.value === '') discValEl.value = '0';
                };
            }
            if (discLblEl) {
                discLblEl.oninput = () => {
                    discountLabel = discLblEl.value;
                    updateLiveTotals();
                };
            }

            containerEl.querySelectorAll('.pg-remove-btn').forEach(btn => {
                btn.onclick = () => {
                    const idx = Number(btn.dataset.removeIdx);
                    items.splice(idx, 1);
                    if (items.length === 0) items.push({ serviceName: '', description: '', amount: 0 });
                    render();
                };
            });

            const addRowBtn = containerEl.querySelector('#pg-add-row');
            if (addRowBtn) {
                addRowBtn.onclick = () => {
                    items.push({ serviceName: '', description: '', amount: 0 });
                    render();
                };
            }

            const saveNowBtn = containerEl.querySelector('#pg-save-collect-now');
            if (saveNowBtn) {
                saveNowBtn.onclick = async () => {
                    const validItems = items.filter(it => it.serviceName.trim() && Number(it.amount) > 0);
                    if (validItems.length === 0) {
                        alert('Please add at least one service with a name and positive amount.');
                        return;
                    }
                    const dueDate = containerEl.querySelector('#pg-due-date')?.value || '';
                    const notes = containerEl.querySelector('#pg-notes')?.value || '';
                    const curr = containerEl.querySelector('#pg-currency')?.value || 'SGD';
                    const liveDiscTypeEl = containerEl.querySelector('#pg-discount-type');
                    const liveDiscValEl = containerEl.querySelector('#pg-discount-value');
                    const liveDiscLblEl = containerEl.querySelector('#pg-discount-label');
                    if (liveDiscTypeEl) discountType = liveDiscTypeEl.value || 'none';
                    if (liveDiscValEl) discountValue = Math.max(0, parseFloat(String(liveDiscValEl.value || '0').replace(/[^0-9.]/g, '')) || 0);
                    if (liveDiscLblEl) discountLabel = liveDiscLblEl.value || '';

                    const bd = calcBreakdown();
                    saveNowBtn.disabled = true;
                    saveNowBtn.innerText = 'Saving...';
                    try {
                        const res = await fetch(`${apiBase}/payment-decision`, {
                            method: 'POST',
                            headers,
                            body: JSON.stringify({
                                decision: 'COLLECT_NOW',
                                currency: curr,
                                items: validItems,
                                originalAmount: bd.originalAmount,
                                discountType,
                                discountValue: Number(discountValue) || 0,
                                discountAmount: bd.discountAmount,
                                discountLabel: discountLabel || '',
                                totalAmount: bd.finalPayable,
                                dueDate,
                                notes,
                                decidedBy
                            })
                        });
                        if (res.ok) {
                            const updated = await res.json();
                            applySavedRecord(updated);
                            render();
                            if (typeof opts.onUpdated === 'function') opts.onUpdated(updated);
                        } else {
                            const err = await res.json().catch(() => ({}));
                            alert(err.error || 'Failed to save payment configuration.');
                            saveNowBtn.disabled = false;
                            saveNowBtn.innerText = 'Save Fee Config & Request Payment';
                        }
                    } catch (e) {
                        console.error(e);
                        saveNowBtn.disabled = false;
                        saveNowBtn.innerText = 'Save Fee Config & Request Payment';
                    }
                };
            }

            const saveLaterBtn = containerEl.querySelector('#pg-save-collect-later');
            if (saveLaterBtn) {
                saveLaterBtn.onclick = async () => {
                    const notes = containerEl.querySelector('#pg-later-notes')?.value || '';
                    saveLaterBtn.disabled = true;
                    saveLaterBtn.innerText = 'Saving...';
                    try {
                        const res = await fetch(`${apiBase}/payment-decision`, {
                            method: 'POST',
                            headers,
                            body: JSON.stringify({
                                decision: 'COLLECT_LATER',
                                notes,
                                decidedBy
                            })
                        });
                        if (res.ok) {
                            const updated = await res.json();
                            applySavedRecord(updated);
                            render();
                            if (typeof opts.onUpdated === 'function') opts.onUpdated(updated);
                        } else {
                            alert('Failed to save payment decision.');
                            saveLaterBtn.disabled = false;
                            saveLaterBtn.innerText = 'Confirm Collect Later & Clear for ACRA Filing';
                        }
                    } catch (e) {
                        console.error(e);
                        saveLaterBtn.disabled = false;
                        saveLaterBtn.innerText = 'Confirm Collect Later & Clear for ACRA Filing';
                    }
                };
            }
        }

        render();
    };
})();
