(function () {
    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function statusBadge(status) {
        if (status === 'SIGNED') {
            return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-700">Signed</span>';
        }
        if (status === 'SENT_FOR_SIGNATURE') {
            return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-amber-100 text-amber-700">Awaiting Signature</span>';
        }
        return '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-slate-100 text-slate-600">Draft Preview</span>';
    }

    window.openDocumentDraftingModal = async function (appId, options) {
        if (!appId) return;
        const opts = options || {};
        const headers = typeof opts.getHeaders === 'function' ? opts.getHeaders() : { 'Content-Type': 'application/json' };
        const createdBy = opts.createdBy || 'Admin';

        let modal = document.getElementById('doc-drafting-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'doc-drafting-modal';
            modal.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[10050] flex items-center justify-center p-4';
            document.body.appendChild(modal);
        }
        modal.classList.remove('hidden');

        let docs = [];
        let activeIdx = 0;
        let isEditing = false;

        async function loadDocs() {
            const res = await fetch(`/api/admin/applications/${appId}/draft-documents`, { headers });
            if (res.ok) docs = await res.json();
            if (!Array.isArray(docs)) docs = [];
        }

        async function generateDocs() {
            const btn = modal.querySelector('#dd-generate-btn');
            if (btn) { btn.disabled = true; btn.innerText = 'Generating...'; }
            const res = await fetch(`/api/admin/applications/${appId}/draft-documents`, {
                method: 'POST',
                headers,
                body: JSON.stringify({ createdBy })
            });
            if (res.ok) {
                docs = await res.json();
                activeIdx = 0;
                isEditing = false;
            }
            render();
        }

        function render() {
            const activeDoc = docs[activeIdx] || null;
            const draftCount = docs.filter(d => d.status === 'DRAFT').length;

            modal.innerHTML = `
                <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden">
                    <div class="px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
                        <div>
                            <h3 class="text-base font-extrabold">Statutory Document Drafting &amp; Preview</h3>
                            <p class="text-xs text-slate-300">Auto-filled from application data. Preview &amp; verify before sending to Client Portal for e-signature.</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" id="dd-generate-btn" class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">
                                ${docs.length > 0 ? 'Regenerate Drafts' : 'Generate Draft Pack'}
                            </button>
                            ${draftCount > 0 ? `
                                <button type="button" id="dd-send-btn" class="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                                    Send (${draftCount}) for Client Signature
                                </button>
                            ` : ''}
                            <button type="button" id="dd-close-btn" class="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold cursor-pointer">Close</button>
                        </div>
                    </div>

                    <div class="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0">
                        <div class="md:col-span-4 border-r border-slate-200 overflow-y-auto bg-slate-50 p-3 space-y-2">
                            ${docs.length === 0 ? `
                                <div class="p-6 text-center text-xs text-slate-500">
                                    No draft documents yet. Click <strong>Generate Draft Pack</strong> above to auto-fill Form 45, Form 24, Form 44, Directors' Resolution, DPO Consent, Register of Nominee Director, and RONS notices.
                                </div>
                            ` : docs.map((d, idx) => `
                                <button type="button" data-doc-idx="${idx}" class="dd-doc-item w-full text-left p-3 rounded-xl border transition-all cursor-pointer ${idx === activeIdx ? 'bg-white border-blue-500 ring-2 ring-blue-500/20' : 'bg-white/70 border-slate-200 hover:bg-white'}">
                                    <div class="flex items-center justify-between gap-2">
                                        <span class="text-xs font-extrabold text-slate-900 truncate">${esc(d.title)}</span>
                                        ${statusBadge(d.status)}
                                    </div>
                                    <div class="text-[11px] text-slate-500 mt-1">Signer: ${esc(d.signerName || '—')} (${esc(d.signerRole || '')})</div>
                                </button>
                            `).join('')}
                        </div>

                        <div class="md:col-span-8 flex flex-col min-h-0 bg-slate-100">
                            ${activeDoc ? `
                                <div class="px-5 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
                                    <div>
                                        <div class="text-sm font-extrabold text-slate-900">${esc(activeDoc.title)}</div>
                                        <div class="text-[11px] text-slate-500">Template: ${esc(activeDoc.templateKey)} • Status: ${esc(activeDoc.status)}</div>
                                    </div>
                                    ${activeDoc.status === 'DRAFT' ? `
                                        <button type="button" id="dd-toggle-edit" class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer">
                                            ${isEditing ? 'Back to Preview' : 'Edit Draft'}
                                        </button>
                                    ` : ''}
                                </div>
                                <div class="flex-1 overflow-y-auto p-6">
                                    ${isEditing ? `
                                        <div class="space-y-3">
                                            <textarea id="dd-edit-html" rows="18" class="w-full p-3 text-xs font-mono border border-slate-300 rounded-xl bg-white">${esc(activeDoc.htmlContent || '')}</textarea>
                                            <div class="flex justify-end">
                                                <button type="button" id="dd-save-edit" class="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">Save Changes</button>
                                            </div>
                                        </div>
                                    ` : `
                                        <div class="bg-white border border-slate-200 rounded-xl shadow-sm p-8 max-w-3xl mx-auto">
                                            ${activeDoc.htmlContent || ''}
                                        </div>
                                    `}
                                </div>
                            ` : `
                                <div class="flex-1 flex items-center justify-center text-sm text-slate-400">Select or generate a document to preview.</div>
                            `}
                        </div>
                    </div>
                </div>
            `;

            modal.querySelector('#dd-close-btn').onclick = () => modal.classList.add('hidden');
            modal.querySelector('#dd-generate-btn').onclick = generateDocs;

            const sendBtn = modal.querySelector('#dd-send-btn');
            if (sendBtn) {
                sendBtn.onclick = async () => {
                    if (!confirm(`Send ${draftCount} document(s) to Client Portal for e-signature?`)) return;
                    sendBtn.disabled = true;
                    sendBtn.innerText = 'Sending...';
                    const res = await fetch(`/api/admin/applications/${appId}/draft-documents/send`, {
                        method: 'POST',
                        headers,
                        body: JSON.stringify({})
                    });
                    if (res.ok) {
                        const out = await res.json();
                        docs = out.documents || docs;
                        isEditing = false;
                        render();
                        alert('Documents sent to Client Portal for signature!');
                    } else {
                        alert('Failed to send documents.');
                        render();
                    }
                };
            }

            modal.querySelectorAll('.dd-doc-item').forEach(btn => {
                btn.onclick = () => {
                    activeIdx = Number(btn.dataset.docIdx);
                    isEditing = false;
                    render();
                };
            });

            const toggleEdit = modal.querySelector('#dd-toggle-edit');
            if (toggleEdit) {
                toggleEdit.onclick = () => { isEditing = !isEditing; render(); };
            }

            const saveEdit = modal.querySelector('#dd-save-edit');
            if (saveEdit && activeDoc) {
                saveEdit.onclick = async () => {
                    const htmlContent = modal.querySelector('#dd-edit-html').value;
                    const res = await fetch(`/api/admin/draft-documents/${activeDoc.id}`, {
                        method: 'PUT',
                        headers,
                        body: JSON.stringify({ htmlContent })
                    });
                    if (res.ok) {
                        docs[activeIdx] = await res.json();
                        isEditing = false;
                        render();
                    }
                };
            }
        }

        await loadDocs();
        render();
    };

    window.renderClientDraftSignaturePanel = async function (container, portalState) {
        if (!container || !portalState?.user?.id) return;
        let docs = [];
        try {
            const res = await fetch(`/api/clients/${portalState.user.id}/draft-documents`);
            if (res.ok) docs = await res.json();
        } catch (e) {}
        if (!Array.isArray(docs) || docs.length === 0) return;

        let wrapper = container.querySelector('#client-draft-sign-section');
        if (!wrapper) {
            wrapper = document.createElement('div');
            wrapper.id = 'client-draft-sign-section';
            wrapper.className = 'mb-8';
            container.prepend(wrapper);
        }

        wrapper.innerHTML = `
            <div class="premium-card p-6 border-2 border-blue-200 bg-blue-50/40 space-y-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 class="text-lg font-extrabold text-slate-900">Incorporation Documents for E-Signature (${docs.length})</h3>
                        <p class="text-xs text-slate-600">Review each statutory document prepared by Corporate Secretary and sign digitally to proceed with ACRA filing.</p>
                    </div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                    ${docs.map((d, i) => `
                        <div class="bg-white rounded-xl border border-slate-200 p-4 flex items-center justify-between gap-3">
                            <div class="min-w-0">
                                <div class="text-xs font-extrabold text-slate-900 truncate">${esc(d.title)}</div>
                                <div class="text-[11px] text-slate-500 mt-0.5">${esc(d.companyName || '')} • ${esc(d.signerRole || '')}</div>
                                <div class="mt-1.5">${statusBadge(d.status)}</div>
                            </div>
                            <button type="button" data-sign-idx="${i}" class="cd-open-sign-btn px-3.5 py-2 rounded-xl text-xs font-bold cursor-pointer shrink-0 ${d.status === 'SIGNED' ? 'bg-slate-100 text-slate-700' : 'bg-blue-600 hover:bg-blue-700 text-white'}">
                                ${d.status === 'SIGNED' ? 'View Signed' : 'Review & Sign'}
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        wrapper.querySelectorAll('.cd-open-sign-btn').forEach(btn => {
            btn.onclick = () => openClientSignModal(docs[Number(btn.dataset.signIdx)]);
        });

        function openClientSignModal(doc) {
            if (!doc) return;
            let modal = document.getElementById('client-sign-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'client-sign-modal';
                modal.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[10060] flex items-center justify-center p-4';
                document.body.appendChild(modal);
            }
            modal.classList.remove('hidden');
            modal.innerHTML = `
                <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
                    <div class="px-6 py-4 bg-slate-900 text-white flex items-center justify-between">
                        <div>
                            <h3 class="text-base font-extrabold">${esc(doc.title)}</h3>
                            <p class="text-xs text-slate-300">${esc(doc.companyName || '')}</p>
                        </div>
                        <button type="button" id="cs-close" class="px-3 py-1.5 rounded-lg bg-slate-700 text-xs font-bold cursor-pointer">Close</button>
                    </div>
                    <div class="flex-1 overflow-y-auto p-6 bg-slate-100 space-y-5">
                        <div class="bg-white border border-slate-200 rounded-xl p-8 shadow-sm">${doc.htmlContent || ''}</div>
                        ${doc.status !== 'SIGNED' ? `
                            <div class="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                                <div class="text-xs font-extrabold text-slate-900 uppercase">E-Signature</div>
                                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <div class="text-[11px] font-bold text-slate-500 mb-1">Draw Signature</div>
                                        <canvas id="cs-canvas" width="360" height="110" class="border border-slate-300 rounded-lg bg-slate-50 w-full cursor-crosshair"></canvas>
                                        <button type="button" id="cs-clear" class="text-[11px] text-blue-600 font-bold mt-1 cursor-pointer">Clear Canvas</button>
                                    </div>
                                    <div class="space-y-2">
                                        <div>
                                            <label class="block text-[11px] font-bold text-slate-500 mb-1">Or Type Full Name as Signature</label>
                                            <input type="text" id="cs-typed" value="${esc(portalState.user?.name || '')}" class="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm">
                                        </div>
                                        <button type="button" id="cs-submit-sign" class="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
                                            Sign &amp; Submit Document
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ` : ''}
                    </div>
                </div>
            `;

            modal.querySelector('#cs-close').onclick = () => modal.classList.add('hidden');
            const canvas = modal.querySelector('#cs-canvas');
            if (canvas) {
                const ctx = canvas.getContext('2d');
                let drawing = false;
                let hasStroke = false;
                ctx.lineWidth = 2;
                ctx.strokeStyle = '#0f172a';
                const pos = (e) => {
                    const r = canvas.getBoundingClientRect();
                    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
                };
                canvas.onmousedown = (e) => { drawing = true; hasStroke = true; const p = pos(e); ctx.beginPath(); ctx.moveTo(p.x, p.y); };
                canvas.onmousemove = (e) => { if (!drawing) return; const p = pos(e); ctx.lineTo(p.x, p.y); ctx.stroke(); };
                window.addEventListener('mouseup', () => { drawing = false; });
                modal.querySelector('#cs-clear').onclick = () => { ctx.clearRect(0, 0, canvas.width, canvas.height); hasStroke = false; };
                modal.querySelector('#cs-submit-sign').onclick = async () => {
                    const typed = modal.querySelector('#cs-typed').value.trim();
                    const sigUrl = hasStroke ? canvas.toDataURL('image/png') : '';
                    if (!sigUrl && !typed) {
                        alert('Please draw or type your signature.');
                        return;
                    }
                    const res = await fetch(`/api/clients/draft-documents/${doc.id}/sign`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            signatureDataUrl: sigUrl,
                            typedSignature: typed,
                            signedBy: portalState.user?.name || portalState.user?.email || 'Client'
                        })
                    });
                    if (res.ok) {
                        modal.classList.add('hidden');
                        window.renderClientDraftSignaturePanel(container, portalState);
                    } else {
                        alert('Failed to save signature.');
                    }
                };
            }
        }
    };
})();
