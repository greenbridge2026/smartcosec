(function () {
    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    let docxLibsPromise = null;
    function loadDocxPreviewLibs() {
        if (window.docx && window.JSZip) return Promise.resolve();
        if (docxLibsPromise) return docxLibsPromise;
        docxLibsPromise = new Promise((resolve) => {
            const loadScript = (src, cb) => {
                const s = document.createElement('script');
                s.src = src;
                s.onload = cb;
                s.onerror = cb;
                document.head.appendChild(s);
            };
            loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js', () => {
                loadScript('https://cdn.jsdelivr.net/npm/docx-preview@0.3.3/dist/docx-preview.min.js', resolve);
            });
        });
        return docxLibsPromise;
    }

    async function renderDocxIntoContainer(containerEl, docxBase64, fallbackHtml) {
        if (!containerEl) return;
        containerEl.innerHTML = `<div class="bg-white border border-slate-200 rounded-xl shadow-sm p-8 max-w-3xl mx-auto">${fallbackHtml || ''}</div>`;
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
        let modal = document.getElementById('doc-drafting-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'doc-drafting-modal';
            modal.className = 'fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[10050] flex items-center justify-center p-4';
            document.body.appendChild(modal);
        }
        modal.classList.remove('hidden');
        await mountDocumentDrafting(modal, appId, options, true);
    };

    window.renderDocumentDraftingTab = async function (containerEl, appId, options) {
        if (!containerEl || !appId) return;
        await mountDocumentDrafting(containerEl, appId, options, false);
    };

    async function mountDocumentDrafting(hostEl, appId, options, isModal) {
        const opts = options || {};
        const headers = typeof opts.getHeaders === 'function' ? opts.getHeaders() : { 'Content-Type': 'application/json' };
        const createdBy = opts.createdBy || 'Admin';

        let docs = [];
        let activeIdx = 0;
        let isEditing = false;
        let selectedIds = new Set();
        let manualSelection = false;
        let staffList = [];
        let ndState = { staffId: '', name: '', idNumber: '', nationality: 'SINGAPOREAN', residentialAddress: '', email: '', phone: '' };
        let ndSaving = false;

        async function loadNomineeDirectorAndStaff() {
            try {
                const [ndRes, stRes] = await Promise.all([
                    fetch(`/api/admin/applications/${appId}/nominee-director`, { headers }),
                    fetch(`/api/staff`, { headers })
                ]);
                if (ndRes.ok) {
                    const nd = await ndRes.json();
                    if (nd && typeof nd === 'object') {
                        ndState = Object.assign({}, ndState, nd);
                    }
                }
                if (stRes.ok) {
                    const st = await stRes.json();
                    staffList = Array.isArray(st) ? st : (st.staff || st.users || []);
                }
            } catch (e) {}
        }

        function syncSelectionFromDocs() {
            const draftDocs = docs.filter(d => d.status === 'DRAFT');
            const validIds = new Set(draftDocs.map(d => d.id));
            selectedIds = new Set([...selectedIds].filter(id => validIds.has(id)));
            if (!manualSelection) {
                const editedDrafts = draftDocs.filter(d => d.edited);
                if (editedDrafts.length > 0) {
                    selectedIds = new Set(editedDrafts.map(d => d.id));
                } else {
                    selectedIds = new Set(draftDocs.map(d => d.id));
                }
            }
        }

        async function loadDocs() {
            const res = await fetch(`/api/admin/applications/${appId}/draft-documents`, { headers });
            if (res.ok) docs = await res.json();
            if (!Array.isArray(docs)) docs = [];
            syncSelectionFromDocs();
        }

        async function generateDocs() {
            const btn = hostEl.querySelector('#dd-generate-btn');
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
                manualSelection = false;
                syncSelectionFromDocs();
            }
            render();
        }

        function render() {
            const activeDoc = docs[activeIdx] || null;
            const draftDocs = docs.filter(d => d.status === 'DRAFT');
            const draftCount = draftDocs.length;
            const editedDraftCount = draftDocs.filter(d => d.edited).length;
            const selectedCount = draftDocs.filter(d => selectedIds.has(d.id)).length;
            const shellCls = isModal
                ? 'bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-6xl h-[88vh] flex flex-col overflow-hidden'
                : 'bg-white rounded-2xl border border-slate-200/90 shadow-sm w-full min-h-[640px] flex flex-col overflow-hidden';

            hostEl.innerHTML = `
                <div class="${shellCls}">
                    <div class="px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
                        <div>
                            <h3 class="text-base font-extrabold">Statutory Document Drafting &amp; Preview</h3>
                            <p class="text-xs text-slate-300">Select the documents to send to Client Portal for e-signature. Edited documents are automatically targeted.</p>
                        </div>
                        <div class="flex items-center gap-2">
                            <button type="button" id="dd-generate-btn" class="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer">
                                ${docs.length > 0 ? 'Regenerate Drafts' : 'Generate Draft Pack'}
                            </button>
                            ${draftCount > 0 ? `
                                <button type="button" id="dd-send-btn" ${selectedCount === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl ${selectedCount === 0 ? 'bg-slate-600 opacity-60 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700 cursor-pointer'} text-white text-xs font-bold">
                                    Send (${selectedCount}) for Client Signature
                                </button>
                            ` : ''}
                            ${isModal ? `<button type="button" id="dd-close-btn" class="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold cursor-pointer">Close</button>` : ''}
                        </div>
                    </div>

                    <div class="px-6 py-3 bg-amber-50/70 border-b border-amber-200/80 flex flex-wrap items-end gap-2 shrink-0">
                        <div class="min-w-[180px] flex-1">
                            <label class="block text-[10px] font-bold text-amber-800 uppercase tracking-wider mb-1">Globalisor Nominee Director (ND)</label>
                            <select id="dd-nd-staff-sel" class="w-full px-2.5 py-1.5 bg-white border border-amber-200 rounded-lg text-xs font-semibold text-slate-800">
                                <option value="">-- Select Staff / Custom ND --</option>
                                ${staffList.map(s => {
                                    const sName = `${s.firstName || ''} ${s.lastName || ''}`.trim() || s.name || s.email || '';
                                    const sid = s.id || s.staffId || '';
                                    return `<option value="${esc(sid)}" ${ndState.staffId === sid ? 'selected' : ''}>${esc(sName)}${s.email ? ` (${esc(s.email)})` : ''}</option>`;
                                }).join('')}
                            </select>
                        </div>
                        <div class="w-40">
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">ND Name</label>
                            <input type="text" id="dd-nd-name" value="${esc(ndState.name)}" placeholder="Full Name" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800">
                        </div>
                        <div class="w-32">
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">NRIC / ID</label>
                            <input type="text" id="dd-nd-id" value="${esc(ndState.idNumber)}" placeholder="S1234567A" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800">
                        </div>
                        <div class="w-40">
                            <label class="block text-[10px] font-bold text-slate-500 uppercase mb-1">ND Email</label>
                            <input type="text" id="dd-nd-email" value="${esc(ndState.email)}" placeholder="nd@globalisor.com" class="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-semibold text-slate-800">
                        </div>
                        <button type="button" id="dd-nd-save-btn" ${ndSaving ? 'disabled' : ''} class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold cursor-pointer">
                            ${ndSaving ? 'Saving...' : 'Save ND'}
                        </button>
                    </div>

                    <div class="flex-1 grid grid-cols-1 md:grid-cols-12 min-h-0">
                        <div class="md:col-span-4 border-r border-slate-200 overflow-y-auto bg-slate-50 p-3 space-y-2">
                            ${draftCount > 0 ? `
                                <div class="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px]">
                                    <span class="font-bold text-slate-600">${selectedCount} of ${draftCount} selected</span>
                                    <div class="flex items-center gap-1.5">
                                        <button type="button" id="dd-sel-all" class="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 font-bold text-slate-700 cursor-pointer">All</button>
                                        ${editedDraftCount > 0 ? `<button type="button" id="dd-sel-edited" class="px-2 py-0.5 rounded bg-amber-100 hover:bg-amber-200 font-bold text-amber-800 cursor-pointer">Edited (${editedDraftCount})</button>` : ''}
                                        <button type="button" id="dd-sel-none" class="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 font-bold text-slate-600 cursor-pointer">None</button>
                                    </div>
                                </div>
                            ` : ''}
                            ${docs.length === 0 ? `
                                <div class="p-6 text-center text-xs text-slate-500">
                                    No draft documents yet. Click <strong>Generate Draft Pack</strong> above to auto-fill Form 45, Form 24, Form 44, Directors' Resolution, DPO Consent, Register of Nominee Director, and RONS notices.
                                </div>
                            ` : docs.map((d, idx) => {
                                const isDraft = d.status === 'DRAFT';
                                const isChecked = isDraft && selectedIds.has(d.id);
                                return `
                                <div data-doc-idx="${idx}" class="dd-doc-item w-full text-left p-3 rounded-xl border transition-all cursor-pointer flex items-start gap-2.5 ${idx === activeIdx ? 'bg-white border-blue-500 ring-2 ring-blue-500/20' : 'bg-white/70 border-slate-200 hover:bg-white'}">
                                    ${isDraft ? `
                                        <input type="checkbox" data-doc-id="${esc(d.id)}" class="dd-doc-check mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 cursor-pointer shrink-0" ${isChecked ? 'checked' : ''} title="Include when sending to client">
                                    ` : ''}
                                    <div class="min-w-0 flex-1">
                                        <div class="flex items-center justify-between gap-2">
                                            <span class="text-xs font-extrabold text-slate-900 truncate">${esc(d.title)}</span>
                                            <div class="flex items-center gap-1 shrink-0">
                                                ${d.edited ? '<span class="px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase bg-amber-100 text-amber-800">Edited</span>' : ''}
                                                ${statusBadge(d.status)}
                                            </div>
                                        </div>
                                        <div class="text-[11px] text-slate-500 mt-1">Signer: ${esc(d.signerName || '—')} (${esc(d.signerRole || '')})</div>
                                    </div>
                                </div>
                            `;}).join('')}
                        </div>

                        <div class="md:col-span-8 flex flex-col min-h-0 bg-slate-100">
                            ${activeDoc ? `
                                <div class="px-5 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-3 shrink-0">
                                    <div>
                                        <div class="text-sm font-extrabold text-slate-900">${esc(activeDoc.title)}</div>
                                        <div class="text-[11px] text-slate-500">Template: ${esc(activeDoc.templateKey)} • Status: ${esc(activeDoc.status)}</div>
                                    </div>
                                    <div class="flex items-center gap-2">
                                        ${activeDoc.docxBase64 ? `
                                            <a href="/api/draft-documents/${activeDoc.id}/download" target="_blank" class="px-3 py-1.5 rounded-lg border border-blue-200 bg-blue-50 text-xs font-bold text-blue-700 hover:bg-blue-100 cursor-pointer">
                                                Download .docx
                                            </a>
                                        ` : ''}
                                        <a href="/api/draft-documents/${activeDoc.id}/download-pdf" target="_blank" class="px-3 py-1.5 rounded-lg border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer">
                                            Download .pdf
                                        </a>
                                        ${activeDoc.status === 'DRAFT' ? `
                                            <button type="button" id="dd-toggle-edit" class="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer">
                                                ${isEditing ? 'Back to Preview' : 'Edit Draft'}
                                            </button>
                                        ` : ''}
                                    </div>
                                </div>
                                <div class="flex-1 overflow-y-auto p-6">
                                    ${isEditing ? `
                                        <div class="space-y-3 max-w-3xl mx-auto">
                                            <div class="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 shadow-2xs">
                                                <div class="flex items-center gap-1">
                                                    <button type="button" onclick="document.execCommand('bold')" class="px-2.5 py-1 rounded-lg hover:bg-slate-100 text-xs font-extrabold text-slate-700 cursor-pointer" title="Bold">B</button>
                                                    <button type="button" onclick="document.execCommand('italic')" class="px-2.5 py-1 rounded-lg hover:bg-slate-100 text-xs italic font-serif font-bold text-slate-700 cursor-pointer" title="Italic">I</button>
                                                    <button type="button" onclick="document.execCommand('underline')" class="px-2.5 py-1 rounded-lg hover:bg-slate-100 text-xs underline font-bold text-slate-700 cursor-pointer" title="Underline">U</button>
                                                    <span class="mx-1 text-slate-300">|</span>
                                                    <button type="button" onclick="document.execCommand('undo')" class="px-2.5 py-1 rounded-lg hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Undo</button>
                                                    <button type="button" onclick="document.execCommand('redo')" class="px-2.5 py-1 rounded-lg hover:bg-slate-100 text-xs font-semibold text-slate-600 cursor-pointer">Redo</button>
                                                </div>
                                                <span class="text-[11px] font-semibold text-blue-600">Click anywhere in the document below to edit text directly</span>
                                            </div>
                                            <div id="dd-edit-visual" contenteditable="true" class="bg-white border-2 border-blue-400 rounded-xl shadow-sm p-8 min-h-[420px] outline-none focus:ring-4 focus:ring-blue-500/10">${activeDoc.htmlContent || ''}</div>
                                            <div class="flex justify-end">
                                                <button type="button" id="dd-save-edit" class="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer shadow-sm">Save Changes</button>
                                            </div>
                                        </div>
                                    ` : `
                                        <div id="dd-preview-host" class="w-full overflow-x-auto"></div>
                                    `}
                                </div>
                            ` : `
                                <div class="flex-1 flex items-center justify-center text-sm text-slate-400 p-10">Select or generate a document to preview.</div>
                            `}
                        </div>
                    </div>
                </div>
            `;

            const closeBtn = hostEl.querySelector('#dd-close-btn');
            if (closeBtn) closeBtn.onclick = () => hostEl.classList.add('hidden');
            hostEl.querySelector('#dd-generate-btn').onclick = generateDocs;

            const sendBtn = hostEl.querySelector('#dd-send-btn');
            if (sendBtn) {
                sendBtn.onclick = async () => {
                    const idsToSend = draftDocs.filter(d => selectedIds.has(d.id)).map(d => d.id);
                    if (idsToSend.length === 0) {
                        alert('Please select at least one draft document to send.');
                        return;
                    }
                    if (!confirm(`Send ${idsToSend.length} selected document(s) to Client Portal for e-signature?`)) return;
                    sendBtn.disabled = true;
                    sendBtn.innerText = 'Sending...';
                    const res = await fetch(`/api/admin/applications/${appId}/draft-documents/send`, {
                        method: 'POST',
                        headers,
                        body: JSON.stringify({ documentIds: idsToSend })
                    });
                    if (res.ok) {
                        const out = await res.json();
                        docs = out.documents || docs;
                        isEditing = false;
                        manualSelection = false;
                        syncSelectionFromDocs();
                        render();
                        alert(`${idsToSend.length} document(s) sent to Client Portal for signature!`);
                    } else {
                        alert('Failed to send documents.');
                        render();
                    }
                };
            }

            const selAllBtn = hostEl.querySelector('#dd-sel-all');
            if (selAllBtn) {
                selAllBtn.onclick = () => {
                    manualSelection = true;
                    selectedIds = new Set(draftDocs.map(d => d.id));
                    render();
                };
            }
            const selEditedBtn = hostEl.querySelector('#dd-sel-edited');
            if (selEditedBtn) {
                selEditedBtn.onclick = () => {
                    manualSelection = true;
                    selectedIds = new Set(draftDocs.filter(d => d.edited).map(d => d.id));
                    render();
                };
            }
            const selNoneBtn = hostEl.querySelector('#dd-sel-none');
            if (selNoneBtn) {
                selNoneBtn.onclick = () => {
                    manualSelection = true;
                    selectedIds = new Set();
                    render();
                };
            }

            hostEl.querySelectorAll('.dd-doc-check').forEach(cb => {
                cb.onclick = (e) => {
                    e.stopPropagation();
                    manualSelection = true;
                    const id = cb.dataset.docId;
                    if (cb.checked) selectedIds.add(id);
                    else selectedIds.delete(id);
                    render();
                };
            });

            hostEl.querySelectorAll('.dd-doc-item').forEach(btn => {
                btn.onclick = () => {
                    activeIdx = Number(btn.dataset.docIdx);
                    isEditing = false;
                    render();
                };
            });

            const toggleEdit = hostEl.querySelector('#dd-toggle-edit');
            if (toggleEdit) {
                toggleEdit.onclick = () => { isEditing = !isEditing; render(); };
            }

            const saveEdit = hostEl.querySelector('#dd-save-edit');
            if (saveEdit && activeDoc) {
                saveEdit.onclick = async () => {
                    const visualEl = hostEl.querySelector('#dd-edit-visual');
                    const htmlContent = visualEl ? visualEl.innerHTML : (activeDoc.htmlContent || '');
                    const res = await fetch(`/api/admin/draft-documents/${activeDoc.id}`, {
                        method: 'PUT',
                        headers,
                        body: JSON.stringify({ htmlContent })
                    });
                    if (res.ok) {
                        docs[activeIdx] = await res.json();
                        isEditing = false;
                        manualSelection = false;
                        syncSelectionFromDocs();
                        render();
                    }
                };
            }

            if (!isEditing && activeDoc) {
                const previewHost = hostEl.querySelector('#dd-preview-host');
                renderDocxIntoContainer(previewHost, activeDoc.docxBase64, activeDoc.htmlContent);
            }

            const ndStaffSel = hostEl.querySelector('#dd-nd-staff-sel');
            const ndNameInp = hostEl.querySelector('#dd-nd-name');
            const ndIdInp = hostEl.querySelector('#dd-nd-id');
            const ndEmailInp = hostEl.querySelector('#dd-nd-email');
            const ndSaveBtn = hostEl.querySelector('#dd-nd-save-btn');
            if (ndStaffSel) {
                ndStaffSel.onchange = () => {
                    const sid = ndStaffSel.value;
                    ndState.staffId = sid;
                    const found = staffList.find(s => (s.id || s.staffId) === sid);
                    if (found) {
                        ndState.name = `${found.firstName || ''} ${found.lastName || ''}`.trim() || found.name || '';
                        ndState.email = found.email || '';
                        ndState.phone = found.phone || '';
                        ndState.idNumber = found.nric || found.idNumber || ndState.idNumber || '';
                    }
                    render();
                };
            }
            if (ndNameInp) ndNameInp.oninput = () => { ndState.name = ndNameInp.value; };
            if (ndIdInp) ndIdInp.oninput = () => { ndState.idNumber = ndIdInp.value; };
            if (ndEmailInp) ndEmailInp.oninput = () => { ndState.email = ndEmailInp.value; };
            if (ndSaveBtn) {
                ndSaveBtn.onclick = async () => {
                    ndSaving = true;
                    render();
                    try {
                        const r = await fetch(`/api/admin/applications/${appId}/nominee-director`, {
                            method: 'POST',
                            headers,
                            body: JSON.stringify(ndState)
                        });
                        if (r.ok) {
                            const out = await r.json();
                            if (out.nomineeDirector) ndState = out.nomineeDirector;
                            alert('Nominee Director saved! Click "Regenerate Drafts" to apply to ND documents.');
                        } else {
                            alert('Failed to save Nominee Director.');
                        }
                    } catch (e) {
                        alert('Network error saving Nominee Director.');
                    } finally {
                        ndSaving = false;
                        render();
                    }
                };
            }
        }

        await Promise.all([loadDocs(), loadNomineeDirectorAndStaff()]);
        render();
    }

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
                        <div id="cs-preview-host" class="w-full overflow-x-auto"></div>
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
            renderDocxIntoContainer(modal.querySelector('#cs-preview-host'), doc.docxBase64, doc.htmlContent);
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
