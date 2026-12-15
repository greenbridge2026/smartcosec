// Shared AML Case Report Preview & PDF Download Module
(function () {
    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function fmtNow(ts) {
        try {
            const d = ts ? new Date(ts) : new Date();
            return d.toLocaleString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric',
                hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true
            });
        } catch (e) {
            return new Date().toISOString();
        }
    }

    window.openAmlReportPreviewModal = function openAmlReportPreviewModal(ctx = {}) {
        const parties = Array.isArray(ctx.parties) ? ctx.parties : [];
        if (parties.length === 0) {
            alert('Please run AML Check first before viewing the AML Report.');
            return;
        }

        const companyName = ctx.companyName || 'Globalisor Entity';
        const appRef = ctx.appRef || ('CASE-' + Date.now());
        const screenedBy = ctx.screenedBy || 'Compliance Officer';

        let selectedPartyIdx = typeof ctx.selectedPartyIdx === 'number' ? ctx.selectedPartyIdx : -1; // -1 = All Parties, >=0 = specific party
        // Store manual resolutions keyed by "partyIdx:matchIdx"
        const resolutions = {};

        function getActiveMatches() {
            const targetParties = selectedPartyIdx === -1 ? parties : [parties[selectedPartyIdx]].filter(Boolean);
            const rows = [];
            targetParties.forEach((p, pOffset) => {
                const pIdx = selectedPartyIdx === -1 ? pOffset : selectedPartyIdx;
                const sr = p.screeningResult || {};
                const matches = Array.isArray(sr.matches) ? sr.matches : [];
                matches.forEach((m, mIdx) => {
                    const key = `${pIdx}:${mIdx}`;
                    const defaultRes = sr.sanction ? 'POSITIVE' : (sr.pep ? 'POSSIBLE' : 'FALSE');
                    if (!resolutions[key]) resolutions[key] = defaultRes;
                    const rawConf = m.confidenceScore != null ? m.confidenceScore : (m.confidence != null ? m.confidence : (sr.highestConfidence || 85));
                    const scoreRaw = Number(rawConf) > 1 ? Number(rawConf) / 100 : Number(rawConf);
                    const cat = m.category || m.source || (sr.sanction ? 'Sanction' : (sr.pep ? 'Pep-class-1' : 'Warning'));
                    const isPep = String(cat).toLowerCase().includes('pep') || String(m.entityType || '').toLowerCase().includes('pep') || Boolean(sr.pep);
                    const isSanc = String(cat).toLowerCase().includes('sanction') || String(cat).toLowerCase().includes('ofac') || String(cat).toLowerCase().includes('law_enforcement') || Boolean(sr.sanction);
                    const progStr = Array.isArray(m.programs) && m.programs.length > 0 ? m.programs.join(', ') : '';
                    const aliasStr = Array.isArray(m.aliases) && m.aliases.length > 0 ? ('Aliases: ' + m.aliases.slice(0, 5).join(', ')) : '';
                    const detailText = [m.recordId ? ('ID: ' + m.recordId) : '', m.matchedField ? ('Field: ' + m.matchedField) : '', progStr, aliasStr, m.remarks].filter(Boolean).join(' • ');
                    rows.push({
                        key,
                        rowNo: rows.length + 1,
                        screenedFor: p.name || sr.screenedName || 'Officer',
                        matchedName: m.primaryName || m.matchedValue || m.matchedName || m.name || p.name || 'Match',
                        score: scoreRaw.toFixed(2),
                        matchedCategory: cat,
                        entityType: m.entityType || 'INDIVIDUAL',
                        source: m.source || m.listName || 'MAS / UN / OFAC / OpenSanctions',
                        details: detailText,
                        pep: isPep ? 'Yes' : 'No',
                        sanctions: isSanc ? 'Yes' : 'No',
                        others: (!isPep && !isSanc) ? 'Yes' : 'No',
                        resolution: resolutions[key]
                    });
                });
            });
            return rows;
        }

        function buildReportHtml(forPdf = false) {
            const targetParties = selectedPartyIdx === -1 ? parties : [parties[selectedPartyIdx]].filter(Boolean);
            const focusParty = targetParties[0] || {};
            const focusSr = focusParty.screeningResult || {};
            const rows = getActiveMatches();
            const webRows = [];
            const adverseSummaries = [];
            targetParties.forEach(p => {
                const sr = p.screeningResult || {};
                if (sr.adverseMediaSummary) {
                    adverseSummaries.push({
                        name: p.name || sr.screenedName || 'Officer',
                        adverseHit: Boolean(sr.adverseMediaHit),
                        summary: sr.adverseMediaSummary
                    });
                }
                const wr = Array.isArray(sr.webResults) ? sr.webResults : [];
                wr.forEach(item => webRows.push(item));
            });

            let posCount = 0, possCount = 0, falseCount = 0, unspecCount = 0;
            rows.forEach(r => {
                if (r.resolution === 'POSITIVE') posCount++;
                else if (r.resolution === 'POSSIBLE') possCount++;
                else if (r.resolution === 'FALSE') falseCount++;
                else unspecCount++;
            });
            const resolvedCount = posCount + possCount + falseCount;
            const unresolvedCount = unspecCount;
            const screenedOn = fmtNow(focusSr.screenedAt);
            const searchName = selectedPartyIdx === -1
                ? targetParties.map(p => p.name).filter(Boolean).join(', ')
                : (focusParty.name || focusSr.screenedName || 'N/A');
            const searchId = selectedPartyIdx === -1
                ? targetParties.map(p => p.idNumber).filter(Boolean).join(', ') || 'On file'
                : (focusParty.idNumber || focusSr.screenedIdNumber || 'On file');
            const searchDob = selectedPartyIdx === -1
                ? (targetParties.map(p => p.dob).filter(Boolean).join(', ') || 'On file')
                : (focusParty.dob || 'On file');

            return `
                <div style="font-family:Helvetica,Arial,sans-serif;color:#0f172a;">
                    <h1 style="font-size:20px;font-weight:800;color:#1e3a8a;letter-spacing:0.03em;margin:0 0 16px 0;">SMARTCOSEC COMPLIANCE</h1>

                    <h2 style="font-size:13px;font-weight:800;border-bottom:1.5px solid #0f172a;padding-bottom:3px;margin:14px 0 6px 0;">Search Parameters</h2>
                    <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:12px;">
                        <tr><td style="padding:5px 8px;width:35%;color:#475569;font-weight:600;">Name</td><td style="padding:5px 8px;font-weight:700;">${esc(searchName)}</td></tr>
                        <tr style="background:#f8fafc;"><td style="padding:5px 8px;color:#475569;font-weight:600;">ID / Passport</td><td style="padding:5px 8px;">${esc(searchId)}</td></tr>
                        <tr><td style="padding:5px 8px;color:#475569;font-weight:600;">Date of Birth</td><td style="padding:5px 8px;">${esc(searchDob)}</td></tr>
                        <tr style="background:#f8fafc;"><td style="padding:5px 8px;color:#475569;font-weight:600;">Company / Application</td><td style="padding:5px 8px;">${esc(companyName)} (${esc(appRef)})</td></tr>
                    </table>

                    <h2 style="font-size:13px;font-weight:800;border-bottom:1.5px solid #0f172a;padding-bottom:3px;margin:14px 0 6px 0;">CASE REPORT</h2>
                    <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:12px;">
                        <tr><td style="padding:5px 8px;width:35%;color:#475569;font-weight:600;">Total Matches</td><td style="padding:5px 8px;font-weight:700;">${rows.length}</td></tr>
                        <tr style="background:#f8fafc;"><td style="padding:5px 8px;color:#475569;font-weight:600;">Case Id</td><td style="padding:5px 8px;font-family:monospace;">${esc(appRef)}</td></tr>
                        <tr><td style="padding:5px 8px;color:#475569;font-weight:600;">Current Group</td><td style="padding:5px 8px;">Globalisor Pte Ltd</td></tr>
                        <tr style="background:#f8fafc;"><td style="padding:5px 8px;color:#475569;font-weight:600;">Entity Type</td><td style="padding:5px 8px;">INDIVIDUAL</td></tr>
                        <tr><td style="padding:5px 8px;color:#475569;font-weight:600;">Name Transposition</td><td style="padding:5px 8px;">No</td></tr>
                        <tr style="background:#f8fafc;"><td style="padding:5px 8px;color:#475569;font-weight:600;">Archived</td><td style="padding:5px 8px;">No</td></tr>
                        <tr><td style="padding:5px 8px;color:#475569;font-weight:600;">Screened On</td><td style="padding:5px 8px;">${esc(screenedOn)}</td></tr>
                        <tr style="background:#f8fafc;"><td style="padding:5px 8px;color:#475569;font-weight:600;">Last Updated</td><td style="padding:5px 8px;">${esc(fmtNow())}</td></tr>
                    </table>

                    <h2 style="font-size:13px;font-weight:800;border-bottom:1.5px solid #0f172a;padding-bottom:3px;margin:14px 0 6px 0;">Key Findings</h2>
                    <table style="width:100%;border-collapse:collapse;font-size:11.5px;margin-bottom:16px;">
                        <tr><td style="padding:5px 8px;width:26%;color:#475569;font-weight:600;">Total Matches</td><td style="padding:5px 8px;font-weight:700;" colspan="4">${rows.length}</td></tr>
                        <tr style="background:#f8fafc;">
                            <td style="padding:5px 8px;color:#475569;font-weight:600;">Resolved Matches</td>
                            <td style="padding:5px 8px;font-weight:700;">${resolvedCount}</td>
                            <td style="padding:5px 8px;">Positive: <strong>${posCount}</strong></td>
                            <td style="padding:5px 8px;">Possible: <strong>${possCount}</strong></td>
                            <td style="padding:5px 8px;">False: <strong>${falseCount}</strong> &nbsp; Unspecified: <strong>${unspecCount}</strong></td>
                        </tr>
                        <tr><td style="padding:5px 8px;color:#475569;font-weight:600;">Unresolved Matches</td><td style="padding:5px 8px;" colspan="4">${unresolvedCount}</td></tr>
                    </table>

                    <h2 style="font-size:13px;font-weight:800;border-bottom:1.5px solid #0f172a;padding-bottom:3px;margin:16px 0 6px 0;">Summary</h2>
                    <div style="font-size:11.5px;font-weight:700;margin:8px 0 4px 0;">Checks Performed</div>
                    <table style="width:100%;border-collapse:collapse;font-size:11px;background:#f8fafc;margin-bottom:10px;">
                        <tr><td style="padding:5px 8px;">&#10003; Sanction</td><td style="padding:5px 8px;">&#10003; Warning</td><td style="padding:5px 8px;">&#10003; Fitness &amp; Probity</td></tr>
                        <tr><td style="padding:5px 8px;">&#10003; PEP</td><td style="padding:5px 8px;">&#10003; PEP Class 1</td><td style="padding:5px 8px;">&#10003; PEP Class 2</td></tr>
                        <tr><td style="padding:5px 8px;">&#10003; PEP Class 3</td><td style="padding:5px 8px;">&#10003; PEP Class 4</td><td style="padding:5px 8px;"></td></tr>
                    </table>

                    <div style="font-size:11.5px;font-weight:700;margin:8px 0 4px 0;">Sources Screened</div>
                    <table style="width:100%;border-collapse:collapse;font-size:11px;background:#f8fafc;margin-bottom:14px;">
                        <tr><td style="padding:5px 8px;">&#10003; Monetary Authority of Singapore (MAS)</td><td style="padding:5px 8px;">&#10003; United Nations (UN) Consolidated List</td><td style="padding:5px 8px;">&#10003; US OFAC SDN List</td></tr>
                        <tr><td style="padding:5px 8px;">&#10003; OpenSanctions Global PEP &amp; Sanctions</td><td style="padding:5px 8px;">&#10003; World Bank Debarment Lists</td><td style="padding:5px 8px;">&#10003; Internal AML Warehouse</td></tr>
                    </table>

                    <h2 style="font-size:13px;font-weight:800;border-bottom:1.5px solid #0f172a;padding-bottom:3px;margin:16px 0 6px 0;">RESULTS</h2>
                    <table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:16px;">
                        <thead>
                            <tr style="background:#e2e8f0;text-align:left;">
                                <th style="padding:6px 8px;">#</th>
                                <th style="padding:6px 8px;">Name</th>
                                <th style="padding:6px 8px;">Score</th>
                                <th style="padding:6px 8px;">Matched</th>
                                <th style="padding:6px 8px;">Relevance</th>
                                <th style="padding:6px 8px;">PEP</th>
                                <th style="padding:6px 8px;">Sanctions</th>
                                <th style="padding:6px 8px;">Others</th>
                                <th style="padding:6px 8px;">Resolution</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rows.length === 0 ? `
                                <tr><td colspan="9" style="padding:14px;text-align:center;color:#059669;font-weight:700;">No watchlist, sanctions, or PEP matches found (CLEAN).</td></tr>
                            ` : rows.map((r, i) => `
                                <tr style="${i % 2 === 1 ? 'background:#f8fafc;' : ''}">
                                    <td style="padding:6px 8px;vertical-align:top;">${r.rowNo}</td>
                                    <td style="padding:6px 8px;vertical-align:top;font-weight:600;">${esc(r.matchedName)}</td>
                                    <td style="padding:6px 8px;vertical-align:top;">${esc(r.score)}</td>
                                    <td style="padding:6px 8px;vertical-align:top;">${esc(r.matchedCategory)}</td>
                                    <td style="padding:6px 8px;vertical-align:top;">
                                        <div>Category: ${esc(r.source)}</div>
                                        <div>Entity type: ${esc(r.entityType)}</div>
                                        <div>Potential match: ${esc(r.screenedFor)}</div>
                                        <div>Profile name: ${esc(r.matchedName)}</div>
                                        ${r.details ? `<div style="color:#64748b;font-size:10px;">${esc(r.details)}</div>` : ''}
                                    </td>
                                    <td style="padding:6px 8px;vertical-align:top;">${esc(r.pep)}</td>
                                    <td style="padding:6px 8px;vertical-align:top;">${esc(r.sanctions)}</td>
                                    <td style="padding:6px 8px;vertical-align:top;">${esc(r.others)}</td>
                                    <td style="padding:6px 8px;vertical-align:top;font-weight:700;">
                                        ${forPdf ? esc(r.resolution) : `
                                            <select data-aml-res-key="${esc(r.key)}" class="aml-res-select px-2 py-1 rounded border border-slate-300 bg-white text-[11px] font-bold">
                                                ${['FALSE', 'POSSIBLE', 'POSITIVE', 'UNSPECIFIED'].map(opt => `<option value="${opt}" ${r.resolution === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                                            </select>
                                        `}
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>

                    ${(webRows.length > 0 || adverseSummaries.length > 0) ? `
                        <h2 style="font-size:13px;font-weight:800;border-bottom:1.5px solid #0f172a;padding-bottom:3px;margin:18px 0 6px 0;">WEB SEARCH &amp; ADVERSE MEDIA INTELLIGENCE</h2>
                        ${adverseSummaries.map(as => `
                            <div style="padding:10px 12px;border-radius:8px;margin-bottom:10px;border:1px solid ${as.adverseHit ? '#fecaca' : '#cbd5e1'};background:${as.adverseHit ? '#fef2f2' : '#f8fafc'};">
                                <div style="font-size:11px;font-weight:800;color:${as.adverseHit ? '#991b1b' : '#0f172a'};margin-bottom:4px;">
                                    ${as.adverseHit ? '&#9888; ADVERSE MEDIA / COURT / ENFORCEMENT FINDING' : 'PUBLIC RECORD SUMMARY'} — ${esc(as.name)}
                                </div>
                                <div style="font-size:11px;line-height:1.5;color:#1e293b;">${esc(as.summary)}</div>
                            </div>
                        `).join('')}
                        ${webRows.length > 0 ? `
                        <table style="width:100%;border-collapse:collapse;font-size:11px;margin-bottom:16px;">
                            <thead>
                                <tr style="background:#e2e8f0;text-align:left;">
                                    <th style="padding:6px 8px;width:18%;">Source</th>
                                    <th style="padding:6px 8px;width:46%;">Matched Details &amp; Findings</th>
                                    <th style="padding:6px 8px;width:12%;">Link</th>
                                    <th style="padding:6px 8px;">PEP</th>
                                    <th style="padding:6px 8px;">Court / Sanctions</th>
                                    <th style="padding:6px 8px;">Others</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${webRows.map((w, wi) => `
                                    <tr style="${wi % 2 === 1 ? 'background:#f8fafc;' : ''}">
                                        <td style="padding:6px 8px;vertical-align:top;font-weight:700;color:#0f172a;">${esc(w.source || w.name || 'Web')}</td>
                                        <td style="padding:6px 8px;vertical-align:top;color:#334155;line-height:1.45;">
                                            ${w.snippet ? esc(w.snippet) : esc(w.name || 'Public record match')}
                                        </td>
                                        <td style="padding:6px 8px;vertical-align:top;white-space:nowrap;">
                                            <a href="${esc(w.link || '#')}" target="_blank" style="color:#2563eb;text-decoration:underline;font-weight:600;">View Source</a>
                                        </td>
                                        <td style="padding:6px 8px;vertical-align:top;">${esc(w.pep || 'No')}</td>
                                        <td style="padding:6px 8px;vertical-align:top;font-weight:${w.sanctions === 'Yes' ? '700' : '400'};color:${w.sanctions === 'Yes' ? '#dc2626' : '#0f172a'};">${esc(w.sanctions || 'No')}</td>
                                        <td style="padding:6px 8px;vertical-align:top;">${esc(w.others || 'No')}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                        ` : ''}
                    ` : ''}

                    <div style="border-top:1px solid #e2e8f0;padding-top:10px;font-size:10.5px;color:#64748b;margin-top:18px;">
                        <div><strong>Group Name:</strong> Globalisor Pte Ltd &nbsp;&nbsp;|&nbsp;&nbsp; <strong>Screened By:</strong> ${esc(screenedBy)}</div>
                        <div style="margin-top:8px;font-size:9.5px;line-height:1.45;color:#94a3b8;">
                            <strong>Disclaimer:</strong> The contents of this record are private and confidential and prepared strictly for AML/CFT &amp; MAS regulatory due diligence. Screening hits represent potential name/watchlist matches and must be verified against official identification documents before final onboarding decisions.
                        </div>
                    </div>
                </div>
            `;
        }

        let modal = document.getElementById('aml-report-preview-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'aml-report-preview-modal';
            modal.className = 'fixed inset-0 z-[10050] bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4';
            document.body.appendChild(modal);
        }

        function renderModal(restoreFocusSelector = null) {
            const prevScrollEl = modal.querySelector('[data-aml-scroll="1"]');
            const prevScrollTop = prevScrollEl ? prevScrollEl.scrollTop : 0;
            modal.classList.remove('hidden');
            modal.innerHTML = `
                <div class="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden" style="max-height:92vh;display:flex;flex-direction:column;overflow:hidden;">
                    <div class="px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 shrink-0">
                        <div>
                            <h3 class="text-base font-extrabold">AML Screening Case Report Preview</h3>
                            <p class="text-[11px] text-slate-300">${esc(companyName)} (${esc(appRef)}) — Review matches &amp; resolutions before downloading PDF</p>
                        </div>
                        <div class="flex flex-wrap items-center gap-2">
                            <select id="aml-rpt-party-sel" class="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-white text-xs font-bold">
                                <option value="-1" ${selectedPartyIdx === -1 ? 'selected' : ''}>All Screened Parties (${parties.length})</option>
                                ${parties.map((p, idx) => `<option value="${idx}" ${selectedPartyIdx === idx ? 'selected' : ''}>${esc(p.name || 'Party ' + (idx + 1))} (${esc(p.role || 'Officer')})</option>`).join('')}
                            </select>
                            <button type="button" id="aml-rpt-download-pdf" class="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold cursor-pointer">
                                Download PDF
                            </button>
                            <button type="button" id="aml-rpt-close" class="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-bold cursor-pointer">
                                Close
                            </button>
                        </div>
                    </div>
                    <div data-aml-scroll="1" class="flex-1 overflow-y-auto bg-slate-100 p-6" style="flex:1 1 auto;min-height:0;overflow-y:auto;">
                        <div class="bg-white border border-slate-200 shadow-sm rounded-xl p-8 max-w-4xl mx-auto">
                            ${buildReportHtml(false)}
                        </div>
                    </div>
                </div>
            `;

            const newScrollEl = modal.querySelector('[data-aml-scroll="1"]');
            if (newScrollEl && prevScrollTop > 0) {
                newScrollEl.scrollTop = prevScrollTop;
                requestAnimationFrame(() => { newScrollEl.scrollTop = prevScrollTop; });
            }
            if (restoreFocusSelector) {
                const targetEl = modal.querySelector(restoreFocusSelector);
                if (targetEl && typeof targetEl.focus === 'function') {
                    try { targetEl.focus({ preventScroll: true }); } catch (e) {}
                }
            }

            modal.querySelector('#aml-rpt-close').onclick = () => modal.classList.add('hidden');
            modal.querySelector('#aml-rpt-party-sel').onchange = (e) => {
                selectedPartyIdx = Number(e.target.value);
                renderModal('#aml-rpt-party-sel');
            };
            modal.querySelectorAll('.aml-res-select').forEach(sel => {
                sel.onchange = () => {
                    const key = sel.dataset.amlResKey;
                    resolutions[key] = sel.value;
                    renderModal(`[data-aml-res-key="${key.replace(/"/g, '\\"')}"]`);
                };
            });
            modal.querySelector('#aml-rpt-download-pdf').onclick = async (e) => {
                const btn = e.currentTarget;
                btn.disabled = true;
                btn.textContent = 'Generating PDF...';
                try {
                    const targetName = selectedPartyIdx === -1
                        ? companyName
                        : (parties[selectedPartyIdx]?.name || companyName);
                    const fileName = `AML_Report_${String(targetName).replace(/[^a-zA-Z0-9_-]+/g, '_')}.pdf`;
                    const res = await fetch('/api/admin/aml/report/pdf', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ html: buildReportHtml(true), fileName })
                    });
                    if (!res.ok) throw new Error('PDF generation failed');
                    const blob = await res.blob();
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = fileName;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                    URL.revokeObjectURL(url);
                } catch (err) {
                    alert('Failed to generate AML PDF report.');
                } finally {
                    btn.disabled = false;
                    btn.textContent = 'Download PDF';
                }
            };
        }

        renderModal();
    };
})();
