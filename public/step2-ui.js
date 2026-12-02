(function () {
    const expandedDirectors = {};
    const expandedShareholders = {};
    let showStructureEditor = false;

    function esc(v) {
        return String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function getCounts(w) {
        const dirs = w.data.directors || [];
        const shs = w.data.shareholders || [];
        const localDirs = dirs.filter(d => d.idType === 'local' || d.source === 'globalisor' || d.source === 'corporate_secretary').length;
        const foreignDirs = Math.max(0, dirs.length - localDirs);
        const indShs = shs.filter(s => s.type !== 'corporate').length;
        const corpShs = shs.filter(s => s.type === 'corporate').length;
        return { dirs, shs, localDirs, foreignDirs, indShs, corpShs };
    }

    function getRorcControllers(w) {
        const shs = w.data.shareholders || [];
        const qualSh = shs.filter(s => (parseFloat(s.sharePercent) || 0) >= 25);
        const extraUbos = Array.isArray(w.data.ubos) ? w.data.ubos : [];
        const list = qualSh.map((s, i) => ({
            name: s.name || `Controller ${i + 1}`,
            idNum: s.idNum || '—',
            address: s.addr || s.address || '—',
            email: s.email || '—',
            contact: s.phone || s.phoneRaw || '—',
            source: `>= 25% Shareholding (${s.sharePercent || 0}%)`,
            status: (s.name && s.idNum) ? 'Recorded' : 'Pending'
        }));
        extraUbos.forEach((u, i) => {
            list.push({
                name: u.name || `Additional Controller ${i + 1}`,
                idNum: u.idNum || '—',
                address: u.addr || u.address || '—',
                email: u.email || '—',
                contact: u.phone || '—',
                source: 'Indirect / Executive Control',
                status: (u.name && u.idNum) ? 'Recorded' : 'Pending'
            });
        });
        if (list.length === 0) {
            list.push({
                name: 'Controller 1',
                idNum: '—',
                address: '—',
                email: '—',
                contact: '—',
                source: '>= 25% Shareholding',
                status: 'Pending'
            });
        }
        return list;
    }

    window.getStep2SubStepsV2 = function (w) {
        const { dirs, shs } = getCounts(w);
        const ctrlCount = getRorcControllers(w).length;
        return [
            { key: 'director_details', label: `Directors (${dirs.length})`, title: 'Directors Identity & Contact Details' },
            { key: 'share_capital', label: 'Share Capital', title: 'Share Capital Configuration' },
            { key: 'ind_shareholder', label: `Shareholders (${shs.length})`, title: 'Shareholder Identity, Share Allocation & Contact Details' },
            { key: 'rons', label: 'Nominee', title: 'Nominee Shareholder Declaration' },
            { key: 'fye', label: 'FYE', title: 'Financial Year End (FYE)' },
            { key: 'ubo', label: `Controllers (${ctrlCount})`, title: 'Register of Registrable Controllers' },
            { key: 'final_declaration', label: 'Review', title: 'Review & Statutory Consent' }
        ];
    };

    window.toggleStep2DirectorEdit = function (idx) {
        expandedDirectors[idx] = !expandedDirectors[idx];
        if (window.wizard) window.wizard.render();
    };

    window.toggleStep2ShareholderEdit = function (idx) {
        expandedShareholders[idx] = !expandedShareholders[idx];
        if (window.wizard) window.wizard.render();
    };

    window.toggleStep2StructureEditor = function () {
        showStructureEditor = !showStructureEditor;
        if (window.wizard) window.wizard.render();
    };

    window.step2UpdateFyeParts = function (dayMonth, year) {
        if (!window.wizard) return;
        const map = {
            '31 Dec': '12-31',
            '31 Mar': '03-31',
            '30 Jun': '06-30',
            '30 Sep': '09-30',
            '31 Jan': '01-31',
            '28 Feb': '02-28',
            '30 Apr': '04-30',
            '31 May': '05-31',
            '31 Jul': '07-31',
            '31 Aug': '08-31',
            '31 Oct': '10-31',
            '30 Nov': '11-30'
        };
        const mmdd = map[dayMonth] || '12-31';
        const fullDate = `${year || '2027'}-${mmdd}`;
        window.wizard.data.fyeDayMonth = dayMonth;
        window.wizard.data.fyeYear = year;
        if (typeof window.wizard.updateFyeDate === 'function') {
            window.wizard.updateFyeDate(fullDate);
        } else {
            window.wizard.data.fyeDate = fullDate;
            window.wizard.save();
            window.wizard.render();
        }
    };

    window.step2UseSampleDoc = async function (role, idx, field) {
        if (!window.wizard) return;
        const samples = {
            director_idDoc: {
                name: 'sample-nric-front.png',
                extracted: { fullName: 'TAN WEI MING', idNumber: 'S9012345A', nationality: 'SINGAPOREAN', gender: 'Male', dateOfBirth: '1990-04-15' }
            },
            director_proofOfAddress: {
                name: 'sample-nric-back.png',
                extracted: { residentialAddress: 'BLK 123 ANG MO KIO AVE 4 #05-67, SINGAPORE 560123' }
            },
            sh_idDoc: {
                name: 'sample-nric-front.png',
                extracted: { fullName: 'TAN WEI MING', idNumber: 'S9012345A', nationality: 'SINGAPOREAN', gender: 'Male', dateOfBirth: '1990-04-15' }
            },
            sh_proofOfAddress: {
                name: 'sample-utility-bill.pdf',
                extracted: { residentialAddress: 'BLK 123 ANG MO KIO AVE 4 #05-67, SINGAPORE 560123' }
            }
        };
        const key = `${role === 'director' ? 'director' : 'sh'}_${field}`;
        const sample = samples[key] || samples.director_idDoc;
        const targetList = role === 'director' ? (window.wizard.data.directors || []) : (window.wizard.data.shareholders || []);
        const target = targetList[idx];
        if (!target) return;
        if (!target.docs) target.docs = {};
        target.docs[field] = { name: sample.name, type: 'image/png', uploadedAt: Date.now(), isSample: true };
        if (sample.extracted.fullName && !target.name) target.name = sample.extracted.fullName;
        if (sample.extracted.idNumber && !target.idNum) target.idNum = sample.extracted.idNumber;
        if (sample.extracted.nationality && !target.nationality) target.nationality = sample.extracted.nationality;
        if (sample.extracted.gender && !target.gender) target.gender = sample.extracted.gender;
        if (sample.extracted.dateOfBirth && !target.dob) target.dob = sample.extracted.dateOfBirth;
        if (sample.extracted.residentialAddress && !target.addr) target.addr = sample.extracted.residentialAddress;
        window.wizard.save();
        window.wizard.render();
    };

    function renderStepperBar(w, substeps, curIdx) {
        const companyName = (w.data.names && w.data.names[0]) ? w.data.names[0] : '—';
        return `
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:#64748b;margin-bottom:0.75rem;">
                <button type="button" onclick="wizard.prevStep2SubStep()" style="background:none;border:none;color:#64748b;font-weight:600;cursor:pointer;padding:0;font-family:inherit;">
                    ← ${curIdx === 0 ? 'Back to Contact Details' : ('Back to ' + substeps[curIdx - 1].label)}
                </button>
                <div style="font-weight:600;color:#64748b;">Client KYC &amp; Onboarding · <strong style="color:#0f172a;">${esc(companyName)}</strong></div>
            </div>
            <div style="position:relative;padding:0.5rem 0 1.25rem;">
                <div style="position:absolute;top:22px;left:6%;right:6%;height:2px;background:#2563eb;z-index:1;"></div>
                <div style="display:grid;grid-template-columns:repeat(7,1fr);position:relative;z-index:2;gap:4px;">
                    ${substeps.map((s, idx) => {
                        const isActive = idx === curIdx;
                        const isPast = idx < curIdx;
                        return `
                            <button type="button" onclick="wizard.goToStep2SubStep(${idx})" style="background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;padding:0;font-family:inherit;">
                                <span style="width:28px;height:28px;border-radius:50%;background:#ffffff;border:${isActive ? '2.5px solid #2563eb' : '1.5px solid #3b82f6'};box-shadow:${isActive ? '0 0 0 4px rgba(37,99,235,0.15)' : 'none'};display:flex;align-items:center;justify-content:center;">
                                    ${isPast ? '' : `<span style="width:${isActive ? '12px' : '6px'};height:${isActive ? '12px' : '6px'};border-radius:50%;background:#2563eb;"></span>`}
                                </span>
                                <span style="font-size:0.75rem;font-weight:${isActive ? '800' : '600'};color:${isActive ? '#2563eb' : '#475569'};white-space:nowrap;">${esc(s.label)}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    function renderStructurePill(w) {
        const { localDirs, foreignDirs, indShs, corpShs } = getCounts(w);
        return `
            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:0.7rem 1.15rem;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;font-size:0.78rem;color:#64748b;">
                <div>
                    <strong style="color:#0f172a;">Selected Structure:</strong>
                    <span style="margin-left:8px;"><strong>${localDirs}</strong> Local Director</span>
                    <span style="margin:0 6px;">•</span>
                    <span><strong>${foreignDirs}</strong> Foreign Directors</span>
                    <span style="margin:0 6px;">•</span>
                    <span><strong>${indShs}</strong> Individual Shareholder</span>
                    <span style="margin:0 6px;">•</span>
                    <span><strong>${corpShs}</strong> Corporate Shareholders</span>
                </div>
                <button type="button" onclick="toggleStep2StructureEditor()" style="background:none;border:none;color:#2563eb;font-weight:700;font-size:0.74rem;cursor:pointer;font-family:inherit;">
                    ${showStructureEditor ? 'Hide Structure' : 'Edit Structure'}
                </button>
            </div>
            ${showStructureEditor ? `<div style="margin-top:0.75rem;">${w.renderSubStepLocalDirectors()}</div>` : ''}
        `;
    }

    function yellowCtaFooter(label, onClickJs, leftText) {
        return `
            <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:1rem;padding-top:0.5rem;">
                <div style="font-size:0.75rem;color:#64748b;">${leftText || ''}</div>
                <button type="button" onclick="${onClickJs}" style="background:#facc15;hover:background:#eab308;color:#0f172a;border:none;border-radius:999px;padding:0.8rem 1.75rem;font-size:0.86rem;font-weight:800;cursor:pointer;box-shadow:0 4px 12px rgba(250,204,21,0.35);font-family:inherit;">
                    ${label} &nbsp;›
                </button>
            </div>
        `;
    }

    function renderDirectorsStep(w) {
        const dirs = w.data.directors || [];
        const completedCount = dirs.filter(d => d.name && (d.email || d.phoneRaw)).length;

        return `
            <div style="text-align:center;margin:0.5rem 0 0.75rem;">
                <h2 style="margin:0;font-size:1.55rem;font-weight:800;color:#0f172a;">Directors Identity &amp; Contact Details</h2>
                <p style="margin:0.45rem auto 0;max-width:650px;font-size:0.83rem;color:#64748b;line-height:1.5;">
                    Upload ID and proof of residential address documents directly in the table below for OCR auto-fill, then review or add contact details for each director.
                </p>
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.5rem;box-shadow:0 1px 3px rgba(0,0,0,0.02);">
                <div style="margin-bottom:1rem;">
                    <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">Directors List (${dirs.length})</div>
                    <div style="font-size:0.78rem;color:#64748b;margin-top:2px;">Upload each director's ID and address proof and enter their email &amp; contact number directly in the table. Click Edit to review extracted identity or address fields.</div>
                    <span style="display:inline-block;margin-top:0.65rem;padding:4px 10px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;font-size:0.72rem;font-weight:700;color:#475569;">
                        ${completedCount} of ${dirs.length} director completed
                    </span>
                </div>

                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;text-align:left;">
                        <thead>
                            <tr style="border-bottom:1px solid #f1f5f9;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;letter-spacing:0.05em;">
                                <th style="padding:10px 8px;">Director</th>
                                <th style="padding:10px 8px;">Documents (OCR)</th>
                                <th style="padding:10px 8px;">Email &amp; Contact</th>
                                <th style="padding:10px 8px;text-align:right;">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${dirs.map((dir, idx) => {
                                const docs = dir.docs || {};
                                const isLocal = dir.idType === 'local' || dir.source === 'globalisor' || dir.source === 'corporate_secretary';
                                const isExpanded = !!expandedDirectors[idx];
                                return `
                                    <tr style="border-bottom:1px solid #f1f5f9;vertical-align:top;">
                                        <td style="padding:14px 8px;min-width:160px;">
                                            <div style="font-size:0.86rem;font-weight:800;color:#0f172a;">${esc(dir.name || 'Pending name')}</div>
                                            <div style="font-size:0.74rem;color:#64748b;margin-top:2px;">${isLocal ? `Local Director ${idx + 1}` : `Foreign Director ${idx + 1}`}</div>
                                            <div style="font-size:0.72rem;color:#94a3b8;margin-top:2px;">${esc(dir.addr ? dir.addr : 'Address pending')}</div>
                                        </td>
                                        <td style="padding:14px 8px;min-width:340px;">
                                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                                                <div>
                                                    <div style="font-size:0.65rem;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">ID Document</div>
                                                    <input type="file" id="s2-dir-id-${idx}" style="display:none;" accept=".pdf,.png,.jpg,.jpeg" onchange="wizard.handleDocUpload(event, 'director', ${idx}, 'idDoc')">
                                                    <button type="button" onclick="document.getElementById('s2-dir-id-${idx}').click()" style="width:100%;padding:8px 10px;border:1.5px dashed ${docs.idDoc ? '#22c55e' : '#cbd5e1'};border-radius:10px;background:${docs.idDoc ? '#f0fdf4' : '#ffffff'};color:${docs.idDoc ? '#166534' : '#334155'};font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                                                        ${docs.idDoc ? '✓ ' + esc(docs.idDoc.name) : (isLocal ? '↑ Upload NRIC Front' : '↑ Upload Passport')}
                                                    </button>
                                                    <button type="button" onclick="step2UseSampleDoc('director', ${idx}, 'idDoc')" style="background:none;border:none;color:#2563eb;font-size:0.69rem;font-weight:700;cursor:pointer;margin-top:4px;padding:0;font-family:inherit;">Use sample NRIC</button>
                                                </div>
                                                <div>
                                                    <div style="font-size:0.65rem;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Address Proof</div>
                                                    <input type="file" id="s2-dir-addr-${idx}" style="display:none;" accept=".pdf,.png,.jpg,.jpeg" onchange="wizard.handleDocUpload(event, 'director', ${idx}, 'proofOfAddress')">
                                                    <button type="button" onclick="document.getElementById('s2-dir-addr-${idx}').click()" style="width:100%;padding:8px 10px;border:1.5px dashed ${docs.proofOfAddress ? '#22c55e' : '#cbd5e1'};border-radius:10px;background:${docs.proofOfAddress ? '#f0fdf4' : '#ffffff'};color:${docs.proofOfAddress ? '#166534' : '#334155'};font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                                                        ${docs.proofOfAddress ? '✓ ' + esc(docs.proofOfAddress.name) : '↑ Upload NRIC Back / Bill'}
                                                    </button>
                                                    <div style="margin-top:4px;font-size:0.69rem;color:#2563eb;font-weight:700;">
                                                        <button type="button" onclick="step2UseSampleDoc('director', ${idx}, 'proofOfAddress')" style="background:none;border:none;color:#2563eb;font-weight:700;cursor:pointer;padding:0;font-family:inherit;">Sample NRIC Back</button>
                                                        <span style="color:#cbd5e1;"> | </span>
                                                        <button type="button" onclick="step2UseSampleDoc('director', ${idx}, 'proofOfAddress')" style="background:none;border:none;color:#2563eb;font-weight:700;cursor:pointer;padding:0;font-family:inherit;">Sample Bill</button>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td style="padding:14px 8px;min-width:220px;">
                                            <div style="font-size:0.65rem;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Email</div>
                                            <input type="email" value="${esc(dir.email || '')}" placeholder="name@company.com" oninput="wizard.updateDirectorField(${idx}, 'email', this.value)" style="width:100%;padding:7px 10px;border:1px solid #e2e8f0;border-radius:8px;font-size:0.78rem;margin-bottom:8px;">
                                            <div style="font-size:0.65rem;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Contact Number</div>
                                            <div style="display:flex;gap:6px;">
                                                <select onchange="wizard.updateDirectorField(${idx}, 'phoneCountry', this.value)" style="padding:7px 6px;border:1px solid #e2e8f0;border-radius:8px;font-size:0.76rem;font-weight:700;background:#fff;">
                                                    <option value="SG" ${(!dir.phoneCountry || dir.phoneCountry === 'SG') ? 'selected' : ''}>+65</option>
                                                    <option value="IN" ${dir.phoneCountry === 'IN' ? 'selected' : ''}>+91</option>
                                                    <option value="MY" ${dir.phoneCountry === 'MY' ? 'selected' : ''}>+60</option>
                                                    <option value="US" ${dir.phoneCountry === 'US' ? 'selected' : ''}>+1</option>
                                                    <option value="UK" ${dir.phoneCountry === 'UK' ? 'selected' : ''}>+44</option>
                                                </select>
                                                <input type="text" value="${esc(dir.phoneRaw || dir.phone || '')}" placeholder="Contact number" oninput="wizard.updateDirectorField(${idx}, 'phoneRaw', this.value); wizard.updateDirectorField(${idx}, 'phone', this.value)" style="flex:1;padding:7px 10px;border:1px solid #e2e8f0;border-radius:8px;font-size:0.78rem;">
                                            </div>
                                        </td>
                                        <td style="padding:14px 8px;text-align:right;white-space:nowrap;">
                                            <button type="button" onclick="toggleStep2DirectorEdit(${idx})" style="padding:6px 12px;border-radius:8px;border:1px solid #e2e8f0;background:${isExpanded ? '#eff6ff' : '#ffffff'};color:${isExpanded ? '#2563eb' : '#2563eb'};font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;">
                                                Edit ${isExpanded ? '⌃' : '⌄'}
                                            </button>
                                        </td>
                                    </tr>
                                    ${isExpanded ? `
                                        <tr>
                                            <td colspan="4" style="padding:12px 8px 18px;background:#f8fafc;">
                                                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:14px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;">
                                                    <div>
                                                        <label style="display:block;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Full Legal Name</label>
                                                        <input type="text" value="${esc(dir.name || '')}" oninput="wizard.updateDirectorField(${idx}, 'name', this.value)" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
                                                    </div>
                                                    <div>
                                                        <label style="display:block;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:4px;">NRIC / FIN / Passport</label>
                                                        <input type="text" value="${esc(dir.idNum || '')}" oninput="wizard.updateDirectorField(${idx}, 'idNum', this.value.toUpperCase())" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
                                                    </div>
                                                    <div>
                                                        <label style="display:block;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Nationality</label>
                                                        <input type="text" value="${esc(dir.nationality || '')}" oninput="wizard.updateDirectorField(${idx}, 'nationality', this.value)" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
                                                    </div>
                                                    <div>
                                                        <label style="display:block;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Date of Birth</label>
                                                        <input type="date" value="${esc(dir.dob || '')}" onchange="wizard.updateDirectorField(${idx}, 'dob', this.value)" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
                                                    </div>
                                                    <div style="grid-column:1 / -1;">
                                                        <label style="display:block;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Residential Address</label>
                                                        <input type="text" value="${esc(dir.addr || '')}" oninput="wizard.updateDirectorField(${idx}, 'addr', this.value)" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
                                                    </div>
                                                    <div style="grid-column:1 / -1;display:flex;align-items:center;gap:8px;">
                                                        <input type="checkbox" ${dir.disqualificationAcknowledge ? 'checked' : ''} onchange="wizard.updateDirectorField(${idx}, 'disqualificationAcknowledge', this.checked)" style="accent-color:#2563eb;">
                                                        <span style="font-size:0.76rem;font-weight:600;color:#334155;">I confirm that I am not disqualified from acting as a director under the laws of Singapore.</span>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ` : ''}
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>

            ${yellowCtaFooter('Continue to Share Capital', 'wizard.nextStep2SubStep()', `${completedCount} of ${dirs.length} director completed`)}
        `;
    }

    window.step2UpdateCapitalField = function (field, val) {
        if (!window.wizard) return;
        window.wizard.ensureCapitalCurrencies();
        const cap = window.wizard.data.capital || (window.wizard.data.capital = {});
        const curArr = window.wizard.data.capitalCurrencies || [];
        const c0 = curArr[0] || (curArr[0] = { currency: 'SGD', ordinary: { enabled: true, shares: 1000, amount: 1000 }, preference: { enabled: false, shares: 0, amount: 0 } });

        if (field === 'currency') {
            cap.currency = val;
            c0.currency = val;
        } else if (field === 'shareClassMode') {
            cap.shareClassMode = val;
            if (!c0.ordinary) c0.ordinary = { enabled: true, shares: 1000, amount: 1000 };
            if (!c0.preference) c0.preference = { enabled: false, shares: 0, amount: 0 };
            c0.ordinary.enabled = (val === 'ordinary' || val === 'both');
            c0.preference.enabled = (val === 'preference' || val === 'both');
            cap.shareClass = val === 'both' ? 'Ordinary & Preference' : (val === 'preference' ? 'Preference' : 'Ordinary');
        } else if (field === 'ordShares') {
            if (!c0.ordinary) c0.ordinary = { enabled: true, shares: 0, amount: 0 };
            c0.ordinary.shares = parseFloat(val) || 0;
        } else if (field === 'ordAmount') {
            if (!c0.ordinary) c0.ordinary = { enabled: true, shares: 0, amount: 0 };
            c0.ordinary.amount = parseFloat(val) || 0;
        } else if (field === 'prefShares') {
            if (!c0.preference) c0.preference = { enabled: true, shares: 0, amount: 0 };
            c0.preference.shares = parseFloat(val) || 0;
        } else if (field === 'prefAmount') {
            if (!c0.preference) c0.preference = { enabled: true, shares: 0, amount: 0 };
            c0.preference.amount = parseFloat(val) || 0;
        }

        const totalShares = (c0.ordinary?.enabled ? (c0.ordinary.shares || 0) : 0) + (c0.preference?.enabled ? (c0.preference.shares || 0) : 0);
        const totalAmount = (c0.ordinary?.enabled ? (c0.ordinary.amount || 0) : 0) + (c0.preference?.enabled ? (c0.preference.amount || 0) : 0);
        cap.shares = totalShares;
        cap.amount = totalAmount;
        cap.isConfirmed = true;

        // Sync each shareholder's shares & paid-up amount from their sharePercent
        const shs = window.wizard.data.shareholders || [];
        shs.forEach((sh) => {
            const pct = parseFloat(sh.sharePercent != null ? sh.sharePercent : (shs.length === 1 ? 100 : 0)) || 0;
            sh.sharePercent = pct;
            sh.shares = Math.round((totalShares * pct) / 100);
            sh.ordinaryShares = c0.ordinary?.enabled ? Math.round(((c0.ordinary.shares || 0) * pct) / 100) : 0;
            sh.preferenceShares = c0.preference?.enabled ? Math.round(((c0.preference.shares || 0) * pct) / 100) : 0;
            sh.amount = Number(((totalAmount * pct) / 100).toFixed(2));
        });

        window.wizard.save();
        window.wizard.render();
    };

    window.step2UpdateShareholderPct = function (idx, rawPct) {
        if (!window.wizard) return;
        const pct = Math.max(0, Math.min(100, parseFloat(rawPct) || 0));
        window.wizard.updateShareholderField(idx, 'sharePercent', pct);
        window.step2UpdateCapitalField('_syncOnly', null);
    };

    function renderShareCapitalStep(w) {
        w.ensureCapitalCurrencies();
        const cap = w.data.capital || {};
        const c0 = (w.data.capitalCurrencies && w.data.capitalCurrencies[0]) || { currency: cap.currency || 'SGD', ordinary: { enabled: true, shares: 1000, amount: 1000 }, preference: { enabled: false, shares: 0, amount: 0 } };
        const currency = c0.currency || cap.currency || 'SGD';
        const ordOn = c0.ordinary ? c0.ordinary.enabled !== false : true;
        const prefOn = !!(c0.preference && c0.preference.enabled);
        const mode = cap.shareClassMode || (ordOn && prefOn ? 'both' : (prefOn ? 'preference' : 'ordinary'));

        const ordShares = ordOn ? (parseFloat(c0.ordinary?.shares) || 0) : 0;
        const ordAmount = ordOn ? (parseFloat(c0.ordinary?.amount) || 0) : 0;
        const prefShares = prefOn ? (parseFloat(c0.preference?.shares) || 0) : 0;
        const prefAmount = prefOn ? (parseFloat(c0.preference?.amount) || 0) : 0;

        const totalShares = ordShares + prefShares;
        const totalAmount = ordAmount + prefAmount;
        const ordIssuePrice = ordShares > 0 ? (ordAmount / ordShares) : 0;
        const prefIssuePrice = prefShares > 0 ? (prefAmount / prefShares) : 0;
        const activeClassLabel = mode === 'both' ? 'Ordinary & Preference' : (mode === 'preference' ? 'Preference Shares' : 'Ordinary Shares');

        const shs = w.data.shareholders || [];
        const totalPct = shs.reduce((sum, s) => sum + (parseFloat(s.sharePercent != null ? s.sharePercent : (shs.length === 1 ? 100 : 0)) || 0), 0);

        return `
            <div style="text-align:center;margin:0.5rem 0 0.75rem;">
                <h2 style="margin:0;font-size:1.55rem;font-weight:800;color:#0f172a;">Share Capital Configuration</h2>
                <p style="margin:0.45rem auto 0;max-width:650px;font-size:0.83rem;color:#64748b;line-height:1.5;">
                    Select the applicable share classes (ordinary and/or preference shares), share currency, total number of shares, and share capital amount before proceeding to shareholder allocation.
                </p>
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.5rem;space-y:1.25rem;">
                <div style="display:flex;align-items:center;gap:12px;padding-bottom:1rem;border-bottom:1px solid #f1f5f9;">
                    <div style="width:34px;height:34px;border-radius:10px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;font-weight:800;">$</div>
                    <div>
                        <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">Share Capital Configuration</div>
                        <div style="font-size:0.74rem;color:#64748b;">Ordinary &amp; Preference share classes · Issued &amp; paid-up capital for ACRA incorporation filing</div>
                    </div>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:1.15rem;">
                    <div>
                        <label style="display:block;font-size:0.72rem;font-weight:700;color:#475569;margin-bottom:6px;">Share Capital Currency</label>
                        <select onchange="step2UpdateCapitalField('currency', this.value)" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:0.84rem;font-weight:600;background:#fff;">
                            <option value="SGD" ${currency === 'SGD' ? 'selected' : ''}>SGD — Singapore Dollar</option>
                            <option value="USD" ${currency === 'USD' ? 'selected' : ''}>USD — US Dollar</option>
                            <option value="EUR" ${currency === 'EUR' ? 'selected' : ''}>EUR — Euro</option>
                            <option value="GBP" ${currency === 'GBP' ? 'selected' : ''}>GBP — British Pound</option>
                            <option value="AUD" ${currency === 'AUD' ? 'selected' : ''}>AUD — Australian Dollar</option>
                        </select>
                    </div>
                    <div>
                        <label style="display:block;font-size:0.72rem;font-weight:700;color:#475569;margin-bottom:6px;">Share Class(es) to Issue</label>
                        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;background:#f1f5f9;padding:4px;border-radius:10px;gap:4px;">
                            <button type="button" onclick="step2UpdateCapitalField('shareClassMode', 'ordinary')" style="padding:8px 10px;border-radius:8px;border:none;font-size:0.76rem;font-weight:700;cursor:pointer;background:${mode === 'ordinary' ? '#ffffff' : 'transparent'};color:${mode === 'ordinary' ? '#0f172a' : '#64748b'};box-shadow:${mode === 'ordinary' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'};">Ordinary Only</button>
                            <button type="button" onclick="step2UpdateCapitalField('shareClassMode', 'preference')" style="padding:8px 10px;border-radius:8px;border:none;font-size:0.76rem;font-weight:700;cursor:pointer;background:${mode === 'preference' ? '#ffffff' : 'transparent'};color:${mode === 'preference' ? '#0f172a' : '#64748b'};box-shadow:${mode === 'preference' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'};">Preference Only</button>
                            <button type="button" onclick="step2UpdateCapitalField('shareClassMode', 'both')" style="padding:8px 10px;border-radius:8px;border:none;font-size:0.76rem;font-weight:700;cursor:pointer;background:${mode === 'both' ? '#ffffff' : 'transparent'};color:${mode === 'both' ? '#0f172a' : '#64748b'};box-shadow:${mode === 'both' ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'};">Both Classes</button>
                        </div>
                    </div>
                </div>

                ${mode === 'ordinary' || mode === 'both' ? `
                    <div style="margin-top:1.25rem;padding-top:1rem;border-top:1px solid #f1f5f9;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                            <span style="font-size:0.72rem;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.05em;">Ordinary Shares</span>
                            <span style="font-size:0.76rem;color:#64748b;font-family:monospace;">Issue Price: <strong style="color:#0f172a;">${esc(currency)} ${ordIssuePrice.toFixed(2)}</strong> / share</span>
                        </div>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
                            <div>
                                <label style="display:block;font-size:0.72rem;font-weight:700;color:#475569;margin-bottom:5px;">Number of Ordinary Shares</label>
                                <div style="display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:10px;padding:0 12px;background:#fff;">
                                    <input type="number" min="0" value="${ordShares}" onchange="step2UpdateCapitalField('ordShares', this.value)" style="flex:1;border:none;outline:none;padding:10px 0;font-size:0.86rem;font-weight:700;">
                                    <span style="font-size:0.76rem;color:#94a3b8;">shares</span>
                                </div>
                            </div>
                            <div>
                                <label style="display:block;font-size:0.72rem;font-weight:700;color:#475569;margin-bottom:5px;">Ordinary Share Capital Amount</label>
                                <div style="display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:10px;padding:0 12px;background:#fff;gap:8px;">
                                    <span style="font-size:0.78rem;font-weight:700;color:#64748b;">${esc(currency)}</span>
                                    <input type="number" min="0" step="0.01" value="${ordAmount}" onchange="step2UpdateCapitalField('ordAmount', this.value)" style="flex:1;border:none;outline:none;padding:10px 0;font-size:0.86rem;font-weight:700;">
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}

                ${mode === 'preference' || mode === 'both' ? `
                    <div style="margin-top:1.25rem;padding-top:1rem;border-top:1px solid #f1f5f9;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                            <span style="font-size:0.72rem;font-weight:800;color:#475569;text-transform:uppercase;letter-spacing:0.05em;">Preference Shares</span>
                            <span style="font-size:0.76rem;color:#64748b;font-family:monospace;">Issue Price: <strong style="color:#0f172a;">${esc(currency)} ${prefIssuePrice.toFixed(2)}</strong> / share</span>
                        </div>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
                            <div>
                                <label style="display:block;font-size:0.72rem;font-weight:700;color:#475569;margin-bottom:5px;">Number of Preference Shares</label>
                                <div style="display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:10px;padding:0 12px;background:#fff;">
                                    <input type="number" min="0" value="${prefShares}" onchange="step2UpdateCapitalField('prefShares', this.value)" style="flex:1;border:none;outline:none;padding:10px 0;font-size:0.86rem;font-weight:700;">
                                    <span style="font-size:0.76rem;color:#94a3b8;">shares</span>
                                </div>
                            </div>
                            <div>
                                <label style="display:block;font-size:0.72rem;font-weight:700;color:#475569;margin-bottom:5px;">Preference Share Capital Amount</label>
                                <div style="display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:10px;padding:0 12px;background:#fff;gap:8px;">
                                    <span style="font-size:0.78rem;font-weight:700;color:#64748b;">${esc(currency)}</span>
                                    <input type="number" min="0" step="0.01" value="${prefAmount}" onchange="step2UpdateCapitalField('prefAmount', this.value)" style="flex:1;border:none;outline:none;padding:10px 0;font-size:0.86rem;font-weight:700;">
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}

                <div style="margin-top:1.25rem;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">
                    <div>
                        <div style="font-size:0.7rem;color:#64748b;font-weight:600;">Active Share Class(es)</div>
                        <div style="font-size:0.88rem;font-weight:800;color:#0f172a;margin-top:2px;">${esc(activeClassLabel)}</div>
                    </div>
                    <div>
                        <div style="font-size:0.7rem;color:#64748b;font-weight:600;">Total Issued Shares</div>
                        <div style="font-size:0.88rem;font-weight:800;color:#0f172a;margin-top:2px;">${totalShares.toLocaleString()} shares</div>
                    </div>
                    <div>
                        <div style="font-size:0.7rem;color:#64748b;font-weight:600;">Combined Share Capital</div>
                        <div style="font-size:0.88rem;font-weight:800;color:#0f172a;margin-top:2px;">${esc(currency)} ${totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                    </div>
                </div>
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.5rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <div style="width:32px;height:32px;border-radius:10px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;font-weight:800;">👥</div>
                        <div>
                            <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">Shareholder Share Allocation (${shs.length})</div>
                            <div style="font-size:0.74rem;color:#64748b;">Allot share percentages across your individual and corporate shareholders (capped at 100% per share class).</div>
                        </div>
                    </div>
                    <span style="padding:4px 10px;border-radius:8px;font-size:0.72rem;font-weight:800;background:${Math.abs(totalPct - 100) < 0.01 ? '#dcfce7' : '#fef3c7'};color:${Math.abs(totalPct - 100) < 0.01 ? '#166534' : '#92400e'};border:1px solid ${Math.abs(totalPct - 100) < 0.01 ? '#bbf7d0' : '#fde68a'};">
                        Allocated: ${totalPct}% / 100%
                    </span>
                </div>
                <table style="width:100%;border-collapse:collapse;text-align:left;font-size:0.8rem;">
                    <thead>
                        <tr style="border-bottom:1px solid #f1f5f9;font-size:0.7rem;font-weight:700;color:#64748b;">
                            <th style="padding:10px 8px;">Shareholder</th>
                            <th style="padding:10px 8px;">Type</th>
                            <th style="padding:10px 8px;">Share Allocation (%)</th>
                            <th style="padding:10px 8px;text-align:right;">Shares &amp; Paid-Up Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${shs.map((sh, i) => {
                            const pct = parseFloat(sh.sharePercent != null ? sh.sharePercent : (shs.length === 1 ? 100 : 0)) || 0;
                            const shShares = Math.round((totalShares * pct) / 100);
                            const shAmt = (totalAmount * pct) / 100;
                            return `
                                <tr style="border-bottom:1px solid #f8fafc;">
                                    <td style="padding:12px 8px;font-weight:800;color:#0f172a;">${esc(sh.name || (sh.type === 'corporate' ? `Corporate Shareholder ${i + 1}` : `Individual Shareholder ${i + 1}`))}</td>
                                    <td style="padding:12px 8px;"><span style="padding:3px 9px;border-radius:8px;background:#eff6ff;color:#2563eb;border:1px solid #dbeafe;font-size:0.7rem;font-weight:700;">${sh.type === 'corporate' ? 'Corporate' : 'Individual'}</span></td>
                                    <td style="padding:12px 8px;">
                                        <div style="display:inline-flex;align-items:center;border:1px solid #cbd5e1;border-radius:8px;padding:0 8px;background:#fff;">
                                            <input type="number" min="0" max="100" value="${pct}" onchange="step2UpdateShareholderPct(${i}, this.value)" style="width:60px;border:none;outline:none;padding:6px 0;font-weight:700;font-size:0.82rem;">
                                            <span style="font-size:0.75rem;color:#94a3b8;">%</span>
                                        </div>
                                    </td>
                                    <td style="padding:12px 8px;text-align:right;font-family:monospace;">
                                        <div style="font-weight:800;color:#0f172a;">${shShares.toLocaleString()} shares</div>
                                        <div style="font-size:0.72rem;color:#64748b;">${esc(currency)} ${shAmt.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                    </td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                    <tfoot>
                        <tr>
                            <td colspan="2" style="padding:12px 8px;font-weight:800;color:#0f172a;">Total Allocated</td>
                            <td style="padding:12px 8px;font-weight:800;color:${Math.abs(totalPct - 100) < 0.01 ? '#16a34a' : '#d97706'};font-family:monospace;">${totalPct}% / 100%</td>
                            <td style="padding:12px 8px;text-align:right;font-family:monospace;">
                                <div style="font-weight:800;color:#0f172a;">${Math.round((totalShares * totalPct) / 100).toLocaleString()} shares</div>
                                <div style="font-size:0.72rem;color:#64748b;">${esc(currency)} ${((totalAmount * totalPct) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            ${yellowCtaFooter('Continue to Shareholders', 'wizard.updateCapitalConfirm(true); wizard.nextStep2SubStep()', 'Enter valid share count and share capital amount for each selected share class.')}
        `;
    }

    function renderShareholdersStep(w) {
        const shs = w.data.shareholders || [];
        const dirs = w.data.directors || [];
        const cap = w.data.capital || {};
        const currency = cap.currency || 'SGD';
        const totalCapShares = parseFloat(cap.shares) || 0;
        const totalCapAmount = parseFloat(cap.amount) || 0;
        const totalPct = shs.reduce((sum, s) => sum + (parseFloat(s.sharePercent != null ? s.sharePercent : (shs.length === 1 ? 100 : 0)) || 0), 0);
        const completedCount = shs.filter(s => s.name && (s.email || s.phoneRaw)).length;
        const indEntries = shs.map((sh, idx) => ({ sh, idx })).filter(({ sh }) => sh.type !== 'corporate');
        const corpEntries = shs.map((sh, idx) => ({ sh, idx })).filter(({ sh }) => sh.type === 'corporate');
        const hasCorpSh = corpEntries.length > 0;

        const shSummaryParts = [];
        if (indEntries.length > 0) shSummaryParts.push(`${indEntries.length} individual`);
        if (corpEntries.length > 0) shSummaryParts.push(`${corpEntries.length} corporate`);
        const shSummaryText = shSummaryParts.length > 0 ? shSummaryParts.join(' and ') : `${shs.length}`;

        const renderShareholderSection = (sectionTitle, entries, isCorporateSection) => {
            if (!entries.length) return '';
            const secCompleted = entries.filter(({ sh }) => sh.name && (sh.email || sh.phoneRaw)).length;
            return `
            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.5rem;">
                <div style="margin-bottom:1rem;">
                    <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">${sectionTitle} (${entries.length})</div>
                    <span style="display:inline-block;margin-top:0.5rem;padding:4px 10px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;font-size:0.72rem;font-weight:700;color:#475569;">
                        ${secCompleted} of ${entries.length} completed
                    </span>
                </div>

                <div style="overflow-x:auto;">
                    <table style="width:100%;border-collapse:collapse;text-align:left;">
                        <thead>
                            <tr style="border-bottom:1px solid #f1f5f9;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;">
                                <th style="padding:10px 8px;">${isCorporateSection ? 'Corporate Shareholder' : 'Individual Shareholder'}</th>
                                <th style="padding:10px 8px;">Documents (OCR)</th>
                                <th style="padding:10px 8px;">Email &amp; Contact</th>
                                <th style="padding:10px 8px;">Allocation</th>
                                <th style="padding:10px 8px;text-align:right;">Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${entries.map(({ sh, idx }, localIdx) => {
                                const docs = sh.docs || {};
                                const isExpanded = !!expandedShareholders[idx];
                                return `
                                    <tr style="border-bottom:1px solid #f1f5f9;vertical-align:top;">
                                        <td style="padding:14px 8px;min-width:170px;">
                                            <div style="font-size:0.86rem;font-weight:800;color:#0f172a;">${esc(sh.name || 'Pending name')}</div>
                                            <div style="font-size:0.74rem;color:#64748b;margin-top:2px;">${isCorporateSection ? 'Corporate Shareholder' : 'Individual Shareholder'} ${localIdx + 1}</div>
                                            ${dirs.length > 0 && !isCorporateSection ? `
                                                <div style="margin-top:8px;">
                                                    <div style="font-size:0.62rem;font-weight:800;color:#64748b;text-transform:uppercase;">Copy Details From</div>
                                                    <select onchange="if(this.value !== '') wizard.copyDirectorToShareholder(parseInt(this.value), ${idx})" style="margin-top:3px;width:100%;padding:5px 8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.72rem;font-weight:600;">
                                                        <option value="">Select Director...</option>
                                                        ${dirs.map((d, dIdx) => `<option value="${dIdx}">${esc(d.name || `Local Resident Director ${dIdx + 1}`)}</option>`).join('')}
                                                    </select>
                                                </div>
                                            ` : ''}
                                        </td>
                                        <td style="padding:14px 8px;min-width:320px;">
                                            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
                                                <div>
                                                    <div style="font-size:0.65rem;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">${isCorporateSection ? 'COI / BizFile' : 'ID Document'}</div>
                                                    <input type="file" id="s2-sh-id-${idx}" style="display:none;" accept=".pdf,.png,.jpg,.jpeg" onchange="wizard.handleDocUpload(event, '${isCorporateSection ? 'corp_shareholder' : 'ind_shareholder'}', ${idx}, 'idDoc')">
                                                    <button type="button" onclick="document.getElementById('s2-sh-id-${idx}').click()" style="width:100%;padding:8px 10px;border:1.5px dashed ${docs.idDoc ? '#22c55e' : '#cbd5e1'};border-radius:10px;background:${docs.idDoc ? '#f0fdf4' : '#ffffff'};color:${docs.idDoc ? '#166534' : '#334155'};font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                                                        ${docs.idDoc ? '✓ ' + esc(docs.idDoc.name) : (isCorporateSection ? '↑ Upload COI / BizFile' : '↑ Upload NRIC Front')}
                                                    </button>
                                                    <button type="button" onclick="step2UseSampleDoc('shareholder', ${idx}, 'idDoc')" style="background:none;border:none;color:#2563eb;font-size:0.69rem;font-weight:700;cursor:pointer;margin-top:4px;padding:0;font-family:inherit;">${isCorporateSection ? 'Use sample COI' : 'Use sample NRIC'}</button>
                                                </div>
                                                <div>
                                                    <div style="font-size:0.65rem;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Address Proof</div>
                                                    <input type="file" id="s2-sh-addr-${idx}" style="display:none;" accept=".pdf,.png,.jpg,.jpeg" onchange="wizard.handleDocUpload(event, '${isCorporateSection ? 'corp_shareholder' : 'ind_shareholder'}', ${idx}, 'proofOfAddress')">
                                                    <button type="button" onclick="document.getElementById('s2-sh-addr-${idx}').click()" style="width:100%;padding:8px 10px;border:1.5px dashed ${docs.proofOfAddress ? '#22c55e' : '#cbd5e1'};border-radius:10px;background:${docs.proofOfAddress ? '#f0fdf4' : '#ffffff'};color:${docs.proofOfAddress ? '#166534' : '#334155'};font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                                                        ${docs.proofOfAddress ? '✓ ' + esc(docs.proofOfAddress.name) : '↑ Upload NRIC Back / Bill'}
                                                    </button>
                                                    <button type="button" onclick="step2UseSampleDoc('shareholder', ${idx}, 'proofOfAddress')" style="background:none;border:none;color:#2563eb;font-size:0.69rem;font-weight:700;cursor:pointer;margin-top:4px;padding:0;font-family:inherit;">Sample Bill</button>
                                                </div>
                                            </div>
                                        </td>
                                        <td style="padding:14px 8px;min-width:210px;">
                                            <div style="font-size:0.65rem;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Email</div>
                                            <input type="email" value="${esc(sh.email || '')}" placeholder="name@company.com" oninput="wizard.updateShareholderField(${idx}, 'email', this.value)" style="width:100%;padding:7px 10px;border:1px solid #e2e8f0;border-radius:8px;font-size:0.78rem;margin-bottom:8px;">
                                            <div style="font-size:0.65rem;font-weight:700;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Contact Number</div>
                                            <input type="text" value="${esc(sh.phoneRaw || sh.phone || '')}" placeholder="Contact number" oninput="wizard.updateShareholderField(${idx}, 'phoneRaw', this.value); wizard.updateShareholderField(${idx}, 'phone', this.value)" style="width:100%;padding:7px 10px;border:1px solid #e2e8f0;border-radius:8px;font-size:0.78rem;">
                                        </td>
                                        <td style="padding:14px 8px;font-weight:800;color:#0f172a;font-size:0.85rem;">
                                            <div>${sh.sharePercent != null ? sh.sharePercent : (shs.length === 1 ? 100 : 0)}%</div>
                                            <div style="font-size:0.72rem;font-weight:600;color:#64748b;margin-top:2px;">${Math.round((totalCapShares * (parseFloat(sh.sharePercent != null ? sh.sharePercent : (shs.length === 1 ? 100 : 0)) || 0)) / 100).toLocaleString()} shares</div>
                                            <div style="font-size:0.72rem;font-weight:600;color:#64748b;">${esc(currency)} ${((totalCapAmount * (parseFloat(sh.sharePercent != null ? sh.sharePercent : (shs.length === 1 ? 100 : 0)) || 0)) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                        </td>
                                        <td style="padding:14px 8px;text-align:right;white-space:nowrap;">
                                            <button type="button" onclick="toggleStep2ShareholderEdit(${idx})" style="padding:6px 12px;border-radius:8px;border:1px solid #e2e8f0;background:#ffffff;color:#2563eb;font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;">
                                                Edit ${isExpanded ? '⌃' : '⌄'}
                                            </button>
                                        </td>
                                    </tr>
                                    ${isExpanded ? `
                                        <tr>
                                            <td colspan="5" style="padding:12px 8px 18px;background:#f8fafc;">
                                                <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:14px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;">
                                                    <div>
                                                        <label style="display:block;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Full Legal Name</label>
                                                        <input type="text" value="${esc(sh.name || '')}" oninput="wizard.updateShareholderField(${idx}, 'name', this.value)" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
                                                    </div>
                                                    <div>
                                                        <label style="display:block;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:4px;">NRIC / FIN / UEN</label>
                                                        <input type="text" value="${esc(sh.idNum || '')}" oninput="wizard.updateShareholderField(${idx}, 'idNum', this.value.toUpperCase())" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
                                                    </div>
                                                    <div style="grid-column:1 / -1;">
                                                        <label style="display:block;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;margin-bottom:4px;">Address</label>
                                                        <input type="text" value="${esc(sh.addr || '')}" oninput="wizard.updateShareholderField(${idx}, 'addr', this.value)" style="width:100%;padding:8px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.8rem;">
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    ` : ''}
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            `;
        };

        return `
            <div style="text-align:center;margin:0.5rem 0 0.75rem;">
                <h2 style="margin:0;font-size:1.55rem;font-weight:800;color:#0f172a;">Shareholder Identity, Share Allocation &amp; Contact Details</h2>
                <p style="margin:0.45rem auto 0;max-width:650px;font-size:0.83rem;color:#64748b;line-height:1.5;">
                    Provide the identification or entity registration details, residential or registered address, email address, and shareholding allocation for your ${shSummaryText} shareholder(s).
                </p>
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:0.75rem 1.15rem;display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;">
                <div><strong>Configured Share Capital:</strong> ${esc(currency)} ${totalCapAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} · ${totalCapShares.toLocaleString()} Shares</div>
                <span style="padding:4px 10px;border-radius:8px;background:${Math.abs(totalPct - 100) < 0.01 ? '#dcfce7' : '#fef3c7'};color:${Math.abs(totalPct - 100) < 0.01 ? '#166534' : '#92400e'};font-weight:800;font-size:0.72rem;">✓ Total shares ${totalPct}% / 100%</span>
            </div>

            ${renderShareholderSection('Individual Shareholders', indEntries, false)}
            ${renderShareholderSection('Corporate Shareholders', corpEntries, true)}

            ${hasCorpSh ? `<div>${w.renderSubStepCorporateShareholders()}${w.renderSubStepCorporateReps()}</div>` : ''}

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:1rem 1.25rem;display:flex;justify-content:space-between;align-items:center;">
                <div>
                    <div style="font-size:0.85rem;font-weight:800;color:#0f172a;">Total issued share capital</div>
                    <div style="font-size:0.74rem;color:#64748b;">Combined allocation across all shareholders</div>
                </div>
                <div style="text-align:right;">
                    <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">${totalPct}%</div>
                    <div style="font-size:0.74rem;color:#64748b;">${Math.round((totalCapShares * totalPct) / 100).toLocaleString()} shares · ${esc(currency)} ${((totalCapAmount * totalPct) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
            </div>

            ${yellowCtaFooter('Continue to Nominee Check', 'wizard.nextStep2SubStep()', `${completedCount} of ${shs.length} shareholder completed`)}
        `;
    }

    function renderNomineeStep(w) {
        const hasNominee = (w.data.rons && w.data.rons.hasNominee === 'Yes');
        return `
            <div style="text-align:center;margin:0.5rem 0 0.75rem;">
                <h2 style="margin:0;font-size:1.55rem;font-weight:800;color:#0f172a;">Nominee Shareholder Declaration</h2>
                <p style="margin:0.45rem auto 0;max-width:650px;font-size:0.83rem;color:#64748b;line-height:1.5;">
                    Indicate whether any shareholder holds shares on behalf of a nominator. If applicable, provide the nominator's identification details, address proof, and contact information.
                </p>
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.5rem;space-y:1rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
                    <div>
                        <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">Nominee Shareholder Declaration</div>
                        <div style="font-size:0.76rem;color:#64748b;">Select any shareholder acting as a nominee and upload Nominator KYC via OCR</div>
                    </div>
                    <button type="button" onclick="wizard.goToStep2SubStep(2)" style="background:none;border:none;color:#2563eb;font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;">Edit Shareholders</button>
                </div>

                <label style="display:flex;align-items:flex-start;gap:12px;padding:14px;border:1px solid #e2e8f0;border-radius:12px;background:#f8fafc;cursor:pointer;">
                    <input type="checkbox" ${hasNominee ? 'checked' : ''} onchange="wizard.updateRonsField('hasNominee', this.checked ? 'Yes' : 'No')" style="width:18px;height:18px;margin-top:2px;accent-color:#2563eb;">
                    <div>
                        <div style="font-size:0.85rem;font-weight:800;color:#0f172a;">Yes, one or more shareholders is a Nominee Shareholder</div>
                        <div style="font-size:0.76rem;color:#64748b;margin-top:2px;">Check this box if any shareholder holds shares on behalf of a nominator or beneficial owner. Leave unchecked if every shareholder holds shares on their own behalf.</div>
                    </div>
                </label>

                ${hasNominee ? `<div style="margin-top:1rem;">${w.renderSubStepRons()}</div>` : ''}
            </div>

            ${yellowCtaFooter('Continue to FYE', 'wizard.nextStep2SubStep()', hasNominee ? 'Nominee declaration active.' : 'No nominee shareholders declared. Next: select Financial Year End.')}
        `;
    }

    function renderFyeStep(w) {
        const dayMonth = w.data.fyeDayMonth || '31 Dec';
        const year = w.data.fyeYear || '2027';
        const monthMap = {
            '31 Dec': '31 December', '31 Mar': '31 March', '30 Jun': '30 June', '30 Sep': '30 September',
            '31 Jan': '31 January', '28 Feb': '28 February', '30 Apr': '30 April', '31 May': '31 May',
            '31 Jul': '31 July', '31 Aug': '31 August', '31 Oct': '31 October', '30 Nov': '30 November'
        };

        return `
            <div style="text-align:center;margin:0.5rem 0 0.75rem;">
                <h2 style="margin:0;font-size:1.55rem;font-weight:800;color:#0f172a;">Financial Year End (FYE)</h2>
                <p style="margin:0.45rem auto 0;max-width:650px;font-size:0.83rem;color:#64748b;line-height:1.5;">
                    Select the first Financial Year End date.
                </p>
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.5rem;">
                <div style="margin-bottom:1.25rem;">
                    <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">Financial Year End (FYE)</div>
                    <div style="font-size:0.76rem;color:#64748b;">The first financial year must not exceed 18 months from the date of incorporation.</div>
                </div>

                <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:1.25rem;">
                    <div>
                        <label style="display:block;font-size:0.72rem;font-weight:700;color:#475569;margin-bottom:6px;">Financial Year End (Day &amp; Month)</label>
                        <select id="s2-fye-dm" onchange="step2UpdateFyeParts(this.value, document.getElementById('s2-fye-yr').value)" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:0.85rem;font-weight:600;background:#fff;">
                            ${Object.keys(monthMap).map(dm => `<option value="${dm}" ${dm === dayMonth ? 'selected' : ''}>${dm}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label style="display:block;font-size:0.72rem;font-weight:700;color:#475569;margin-bottom:6px;">Financial Year End Year</label>
                        <select id="s2-fye-yr" onchange="step2UpdateFyeParts(document.getElementById('s2-fye-dm').value, this.value)" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:0.85rem;font-weight:600;background:#fff;">
                            ${['2026', '2027', '2028'].map(y => `<option value="${y}" ${y === year ? 'selected' : ''}>${y}</option>`).join('')}
                        </select>
                    </div>
                </div>

                <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;display:grid;grid-template-columns:1fr 1fr;gap:12px;">
                    <div>
                        <div style="font-size:0.7rem;color:#64748b;font-weight:600;">Selected First Financial Year End</div>
                        <div style="font-size:0.9rem;font-weight:800;color:#0f172a;margin-top:2px;">${esc(dayMonth)} ${esc(year)}</div>
                    </div>
                    <div>
                        <div style="font-size:0.7rem;color:#64748b;font-weight:600;">Recurring Annual FYE</div>
                        <div style="font-size:0.9rem;font-weight:800;color:#0f172a;margin-top:2px;">${esc(monthMap[dayMonth] || '31 December')} each year</div>
                    </div>
                </div>
            </div>

            ${yellowCtaFooter('Continue to Controllers', 'wizard.nextStep2SubStep()', `First FYE ${esc(dayMonth)} ${esc(year)} selected. Next: confirm registrable controllers.`)}
        `;
    }

    function renderControllersStep(w) {
        const ctrls = getRorcControllers(w);
        const hasExtra = Array.isArray(w.data.ubos) && w.data.ubos.length > 0;

        return `
            <div style="text-align:center;margin:0.5rem 0 0.75rem;">
                <h2 style="margin:0;font-size:1.55rem;font-weight:800;color:#0f172a;">Register of Registrable Controllers</h2>
                <p style="margin:0.45rem auto 0;max-width:650px;font-size:0.83rem;color:#64748b;line-height:1.5;">
                    Under ACRA requirements, any individual or entity holding <strong>more than 25%</strong> of the issued share capital or voting rights, or otherwise exercising significant control over the company, may be considered a registrable controller.
                </p>
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.5rem;">
                <div style="margin-bottom:0.85rem;">
                    <div style="font-size:0.95rem;font-weight:800;color:#0f172a;">Register of Registrable Controllers (RORC) List (${ctrls.length})</div>
                    <div style="font-size:0.76rem;color:#64748b;">Consolidated register of all qualifying shareholders (&ge; 25%) and additional appointed controllers.</div>
                </div>
                <table style="width:100%;border-collapse:collapse;text-align:left;font-size:0.78rem;">
                    <thead>
                        <tr style="border-bottom:1px solid #f1f5f9;font-size:0.68rem;font-weight:800;color:#64748b;text-transform:uppercase;">
                            <th style="padding:8px;">Name</th>
                            <th style="padding:8px;">ID / Passport / UEN</th>
                            <th style="padding:8px;">Address</th>
                            <th style="padding:8px;">Email</th>
                            <th style="padding:8px;">Contact</th>
                            <th style="padding:8px;text-align:right;">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${ctrls.map(c => `
                            <tr style="border-bottom:1px solid #f8fafc;">
                                <td style="padding:10px 8px;">
                                    <div style="font-weight:800;color:#0f172a;">${esc(c.name)}</div>
                                    <div style="font-size:0.7rem;color:#64748b;">${esc(c.source)}</div>
                                </td>
                                <td style="padding:10px 8px;color:#475569;">${esc(c.idNum)}</td>
                                <td style="padding:10px 8px;color:#475569;">${esc(c.address)}</td>
                                <td style="padding:10px 8px;color:#475569;">${esc(c.email)}</td>
                                <td style="padding:10px 8px;color:#475569;">${esc(c.contact)}</td>
                                <td style="padding:10px 8px;text-align:right;">
                                    <span style="padding:3px 9px;border-radius:999px;font-size:0.68rem;font-weight:800;background:${c.status === 'Recorded' ? '#dcfce7' : '#fef3c7'};color:${c.status === 'Recorded' ? '#166534' : '#b45309'};">${esc(c.status)}</span>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.25rem 1.5rem;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.85rem;">
                    <div>
                        <div style="font-size:0.9rem;font-weight:800;color:#0f172a;">Shareholder Controllers (&ge; 25% Share Capital)</div>
                        <div style="font-size:0.74rem;color:#64748b;">Automatically identified from your shareholder allocation table.</div>
                    </div>
                    <button type="button" onclick="wizard.goToStep2SubStep(1)" style="background:none;border:none;color:#2563eb;font-size:0.76rem;font-weight:700;cursor:pointer;font-family:inherit;">Adjust Share %</button>
                </div>
                ${ctrls.map((c, idx) => `
                    <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;margin-bottom:6px;">
                        <div>
                            <div style="font-size:0.82rem;font-weight:800;color:#0f172a;">Controller ${idx + 1} Details — ${esc(c.name)}</div>
                            <div style="font-size:0.72rem;color:#64748b;">Auto-filled from shareholder details</div>
                        </div>
                        <span style="font-size:0.72rem;font-weight:700;color:#16a34a;">✓ Registrable Controller (${esc(c.source)})</span>
                    </div>
                `).join('')}
            </div>

            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.25rem 1.5rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;">
                <div>
                    <div style="font-size:0.88rem;font-weight:800;color:#0f172a;">Will there be any more controller?</div>
                    <div style="font-size:0.75rem;color:#64748b;">Include any additional person who holds &ge; 25% indirect control, has the right to appoint or remove directors, or exercises executive control.</div>
                </div>
                <div style="display:flex;gap:6px;background:#f1f5f9;padding:4px;border-radius:10px;">
                    <button type="button" onclick="wizard.data.ubos = []; wizard.save(); wizard.render();" style="padding:6px 14px;border-radius:8px;border:none;font-size:0.76rem;font-weight:700;cursor:pointer;background:${!hasExtra ? '#ffffff' : 'transparent'};color:#0f172a;">No</button>
                    <button type="button" onclick="if(!Array.isArray(wizard.data.ubos) || wizard.data.ubos.length===0){wizard.data.ubos=[{name:'',idNum:'',email:''}];} wizard.save(); wizard.render();" style="padding:6px 14px;border-radius:8px;border:none;font-size:0.76rem;font-weight:700;cursor:pointer;background:${hasExtra ? '#ffffff' : 'transparent'};color:#0f172a;">Yes, add controller</button>
                </div>
            </div>
            ${hasExtra ? `<div>${w.renderSubStepUbo()}</div>` : ''}

            ${yellowCtaFooter('Proceed to review', 'wizard.nextStep2SubStep()', `${ctrls.length} registrable controller recorded.`)}
        `;
    }

    function renderReviewStep(w) {
        return `
            <div style="text-align:center;margin:0.5rem 0 0.75rem;">
                <h2 style="margin:0;font-size:1.55rem;font-weight:800;color:#0f172a;">Review &amp; Statutory Consent</h2>
                <p style="margin:0.45rem auto 0;max-width:650px;font-size:0.83rem;color:#64748b;line-height:1.5;">
                    Review your directors, share capital, shareholders, nominee declaration, FYE, and controllers, then confirm statutory consent below.
                </p>
            </div>
            ${w.renderSubStepFinalDeclaration()}
            ${yellowCtaFooter('Continue to Next Section', 'wizard.nextStep2SubStep()', 'Confirm statutory declarations to continue.')}
        `;
    }

    window.renderStep2V2 = function (w, sec, rejectionBanner) {
        w.syncDirectorsAndShareholders();
        const substeps = window.getStep2SubStepsV2(w);
        if (w.data.step2SubStepIndex === undefined || w.data.step2SubStepIndex < 0 || w.data.step2SubStepIndex >= substeps.length) {
            w.data.step2SubStepIndex = 0;
        }
        const curIdx = w.data.step2SubStepIndex;
        const active = substeps[curIdx] || substeps[0];

        let bodyHtml = '';
        switch (active.key) {
            case 'director_details': bodyHtml = renderDirectorsStep(w); break;
            case 'share_capital': bodyHtml = renderShareCapitalStep(w); break;
            case 'ind_shareholder': bodyHtml = renderShareholdersStep(w); break;
            case 'rons': bodyHtml = renderNomineeStep(w); break;
            case 'fye': bodyHtml = renderFyeStep(w); break;
            case 'ubo': bodyHtml = renderControllersStep(w); break;
            case 'final_declaration': bodyHtml = renderReviewStep(w); break;
            default: bodyHtml = renderDirectorsStep(w);
        }

        return `
            <div style="display:flex;flex-direction:column;gap:1.15rem;width:100%;">
                ${rejectionBanner || ''}
                ${renderStepperBar(w, substeps, curIdx)}
                ${renderStructurePill(w)}
                ${bodyHtml}
            </div>
        `;
    };

    // Client Portal (portal-main.js) Adapter for exact same 7-step UI & data flow
    let portalSaveTimer = null;
    window.renderPortalOnboardingV2 = function (container, portalState) {
        if (!container || !portalState) return;
        const ob = portalState.onboarding || {};
        const req = portalState.requirements || {};

        if (!portalState._v2Data) {
            const dirList = (ob.step2DirectorDetails?.data?.list || req.directors || []).map(d => ({
                name: d.fullName || d.name || '',
                idNum: d.idNumber || d.idNum || '',
                nationality: d.nationality || d.nation || 'Singaporean',
                dob: d.dateOfBirth || d.dob || '',
                addr: d.residentialAddress || d.addr || '',
                email: d.email || '',
                phone: d.mobile || d.phone || '',
                phoneRaw: d.mobile || d.phone || '',
                idType: d.idType || 'local',
                source: d.source || 'self',
                disqualificationAcknowledge: !!d.disqualificationAcknowledge,
                docs: d.docs || {}
            }));
            if (dirList.length === 0) dirList.push({ name: '', idNum: '', nationality: 'Singaporean', idType: 'local', source: 'self', docs: {} });

            const indList = (ob.step3IndividualShareholder?.data?.list || (req.shareholders || []).filter(s => s.type !== 'corporate') || []).map(s => ({
                type: 'individual',
                name: s.fullName || s.name || '',
                idNum: s.idNumber || s.idNum || '',
                nationality: s.nationality || s.nation || 'Singaporean',
                dob: s.dateOfBirth || s.dob || '',
                addr: s.residentialAddress || s.addr || '',
                email: s.email || '',
                phone: s.mobile || s.phone || '',
                phoneRaw: s.mobile || s.phone || '',
                sharePercent: parseFloat(s.sharePercent || s.ownershipPercentage || (req.shareholders?.length === 1 ? 100 : 100)) || 100,
                shares: parseFloat(s.numberOfShares || s.shares || 0) || 0,
                docs: s.docs || {}
            }));
            const corpList = (ob.step4CorporateShareholder?.data?.list || (req.shareholders || []).filter(s => s.type === 'corporate') || []).map(s => ({
                type: 'corporate',
                name: s.companyName || s.name || '',
                idNum: s.uen || s.regNum || s.idNum || '',
                addr: s.registeredAddress || s.addr || '',
                email: s.email || '',
                phone: s.mobile || s.phone || '',
                sharePercent: parseFloat(s.sharePercent || s.ownershipPercentage || 0) || 0,
                shares: parseFloat(s.numberOfShares || s.shares || 0) || 0,
                docs: s.docs || {}
            }));
            const shList = [...indList, ...corpList];
            if (shList.length === 0) shList.push({ type: 'individual', name: '', idNum: '', sharePercent: 100, shares: 1000, docs: {} });

            const capCurrencies = ob.stepShareCapital?.data?.currencies || [];
            const c0 = capCurrencies[0] || {};
            const initShares = parseFloat(c0.numberOfShares || req.capital?.shares || 1000) || 1000;
            const initAmount = parseFloat(c0.shareCapitalAmount || req.capital?.amount || 1000) || 1000;
            const initCurrency = c0.currency || req.capital?.currency || 'SGD';

            portalState._v2Data = {
                step2SubStepIndex: 0,
                names: [ob.clientName || req.names?.[0] || 'Company Incorporation'],
                directors: dirList,
                shareholders: shList,
                capital: { currency: initCurrency, shares: initShares, amount: initAmount, shareClassMode: 'ordinary', isConfirmed: true },
                capitalCurrencies: [{ currency: initCurrency, ordinary: { enabled: true, shares: initShares, amount: initAmount }, preference: { enabled: false, shares: 0, amount: 0 } }],
                rons: ob.step7FinalDeclaration?.data?.rons || { hasNominee: 'No', nomineeList: [] },
                fyeDayMonth: ob.step7FinalDeclaration?.data?.fyeDayMonth || '31 Dec',
                fyeYear: ob.step7FinalDeclaration?.data?.fyeYear || '2027',
                fyeDate: ob.step7FinalDeclaration?.data?.fyeDate || '2027-12-31',
                ubos: ob.step5UBO?.data?.extraList || [],
                declaration: { confirmed: ob.step7FinalDeclaration?.status === 'submitted' || ob.step7FinalDeclaration?.status === 'approved' }
            };
        }

        const adapter = {
            data: portalState._v2Data,
            syncDirectorsAndShareholders() {},
            ensureCapitalCurrencies() {
                if (!this.data.capitalCurrencies || !this.data.capitalCurrencies.length) {
                    this.data.capitalCurrencies = [{ currency: 'SGD', ordinary: { enabled: true, shares: 1000, amount: 1000 }, preference: { enabled: false, shares: 0, amount: 0 } }];
                }
            },
            render() {
                window.wizard = adapter;
                container.innerHTML = window.renderStep2V2(adapter, {}, '');
            },
            save() {
                clearTimeout(portalSaveTimer);
                portalSaveTimer = setTimeout(async () => {
                    if (!portalState.onboardingId) return;
                    const d = adapter.data;
                    const updates = [
                        {
                            key: 'director_details',
                            data: {
                                list: d.directors.map(x => ({
                                    fullName: x.name, idNumber: x.idNum, nationality: x.nationality,
                                    dateOfBirth: x.dob, residentialAddress: x.addr, email: x.email,
                                    mobile: x.phoneRaw || x.phone, idType: x.idType, source: x.source,
                                    disqualificationAcknowledge: !!x.disqualificationAcknowledge
                                }))
                            }
                        },
                        {
                            key: 'share_capital',
                            data: {
                                currencies: [{
                                    currency: d.capital.currency || 'SGD',
                                    shareClass: d.capital.shareClass || 'Ordinary',
                                    numberOfShares: String(d.capital.shares || 0),
                                    shareCapitalAmount: String(d.capital.amount || 0),
                                    paidUpShareCapital: String(d.capital.amount || 0)
                                }]
                            }
                        },
                        {
                            key: 'individual_shareholder',
                            data: {
                                list: d.shareholders.filter(s => s.type !== 'corporate').map(s => ({
                                    fullName: s.name, idNumber: s.idNum, nationality: s.nationality,
                                    dateOfBirth: s.dob, residentialAddress: s.addr, email: s.email,
                                    mobile: s.phoneRaw || s.phone, sharePercent: s.sharePercent,
                                    numberOfShares: String(s.shares || 0), ownershipPercentage: String(s.sharePercent || 0)
                                }))
                            }
                        },
                        {
                            key: 'final_declaration',
                            data: { fyeDayMonth: d.fyeDayMonth, fyeYear: d.fyeYear, fyeDate: d.fyeDate, rons: d.rons, confirmed: !!d.declaration?.confirmed }
                        }
                    ];
                    for (const u of updates) {
                        try {
                            await fetch(`/api/onboarding/${portalState.onboardingId}/step/${u.key}`, {
                                method: 'PATCH',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ data: u.data, status: 'in_progress' })
                            });
                        } catch (e) {}
                    }
                }, 400);
            },
            goToStep2SubStep(idx) { this.data.step2SubStepIndex = idx; this.render(); },
            prevStep2SubStep() {
                if ((this.data.step2SubStepIndex || 0) > 0) {
                    this.data.step2SubStepIndex -= 1;
                    this.render();
                }
            },
            async nextStep2SubStep() {
                const cur = this.data.step2SubStepIndex || 0;
                if (cur < 6) {
                    this.data.step2SubStepIndex = cur + 1;
                    this.save();
                    this.render();
                } else {
                    if (!this.data.declaration?.confirmed) {
                        alert('Please confirm the statutory declaration checkbox before submitting.');
                        return;
                    }
                    this.save();
                    if (portalState.onboardingId) {
                        await fetch(`/api/onboarding/${portalState.onboardingId}/step/final_declaration`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ data: { fyeDate: this.data.fyeDate, confirmed: true }, status: 'submitted' })
                        });
                    }
                    alert('Onboarding details saved and submitted for review!');
                }
            },
            updateDirectorField(idx, field, val) {
                if (this.data.directors[idx]) {
                    this.data.directors[idx][field] = val;
                    this.save();
                    if (field === 'name' || field === 'addr' || field === 'disqualificationAcknowledge') this.render();
                }
            },
            updateShareholderField(idx, field, val) {
                if (this.data.shareholders[idx]) {
                    this.data.shareholders[idx][field] = val;
                    this.save();
                    if (field === 'name' || field === 'addr' || field === 'sharePercent') this.render();
                }
            },
            copyDirectorToShareholder(dIdx, shIdx) {
                const d = this.data.directors[dIdx];
                const s = this.data.shareholders[shIdx];
                if (!d || !s) return;
                Object.assign(s, { name: d.name, idNum: d.idNum, nationality: d.nationality, dob: d.dob, addr: d.addr, email: d.email, phone: d.phone, phoneRaw: d.phoneRaw, docs: Object.assign({}, d.docs) });
                this.save();
                this.render();
            },
            updateRonsField(field, val) {
                if (!this.data.rons) this.data.rons = {};
                this.data.rons[field] = val;
                this.save();
                this.render();
            },
            updateFyeDate(val) { this.data.fyeDate = val; this.save(); this.render(); },
            updateCapitalConfirm(val) { this.data.capital.isConfirmed = !!val; this.save(); },
            handleDocUpload(event, entityType, index, docKey) {
                const file = event.target.files && event.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = async (e) => {
                    const dataUrl = e.target.result;
                    const target = entityType === 'director' ? this.data.directors[index] : this.data.shareholders[index];
                    if (target) {
                        if (!target.docs) target.docs = {};
                        target.docs[docKey] = { name: file.name, type: file.type, data: dataUrl, uploadedAt: Date.now() };
                        this.save();
                        this.render();
                    }
                    try {
                        const base64 = String(dataUrl).split(',')[1] || '';
                        const res = await fetch('/api/onboarding/ocr-extract', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ type: 'nric', fileData: base64, mimeType: file.type || 'image/png' })
                        });
                        if (res.ok) {
                            const ocr = await res.json();
                            if (ocr && ocr.ocrAvailable && target) {
                                if (ocr.fullName) target.name = ocr.fullName;
                                if (ocr.idNumber) target.idNum = ocr.idNumber;
                                if (ocr.nationality) target.nationality = ocr.nationality;
                                if (ocr.dateOfBirth) target.dob = ocr.dateOfBirth;
                                if (ocr.residentialAddress) target.addr = ocr.residentialAddress;
                                this.save();
                                this.render();
                            }
                        }
                    } catch (err) {}
                };
                reader.readAsDataURL(file);
            },
            renderSubStepLocalDirectors() {
                return `
                    <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:1rem;display:flex;gap:12px;align-items:center;flex-wrap:wrap;font-size:0.78rem;">
                        <button type="button" onclick="wizard.data.directors.push({name:'',idNum:'',nationality:'Singaporean',idType:'local',source:'self',docs:{}}); wizard.save(); wizard.render();" style="padding:6px 12px;border-radius:8px;border:1px solid #bfdbfe;background:#eff6ff;color:#2563eb;font-weight:700;cursor:pointer;">+ Add Director</button>
                        <button type="button" onclick="wizard.data.shareholders.push({type:'individual',name:'',idNum:'',sharePercent:0,shares:0,docs:{}}); wizard.save(); wizard.render();" style="padding:6px 12px;border-radius:8px;border:1px solid #bfdbfe;background:#eff6ff;color:#2563eb;font-weight:700;cursor:pointer;">+ Add Shareholder</button>
                    </div>`;
            },
            renderSubStepRons() {
                return `<div style="padding:12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;font-size:0.8rem;color:#475569;">Nominator particulars &amp; trust agreement will be recorded with your submission.</div>`;
            },
            renderSubStepUbo() {
                const ubos = this.data.ubos || [];
                return `<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:14px;space-y:8px;">
                    ${ubos.map((u, i) => `
                        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:8px;">
                            <input type="text" placeholder="Controller Full Name" value="${esc(u.name || '')}" oninput="wizard.data.ubos[${i}].name=this.value; wizard.save();" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;">
                            <input type="text" placeholder="NRIC / Passport" value="${esc(u.idNum || '')}" oninput="wizard.data.ubos[${i}].idNum=this.value; wizard.save();" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;">
                            <input type="email" placeholder="Email" value="${esc(u.email || '')}" oninput="wizard.data.ubos[${i}].email=this.value; wizard.save();" style="padding:8px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;">
                        </div>
                    `).join('')}
                </div>`;
            },
            renderSubStepCorporateShareholders() { return ''; },
            renderSubStepCorporateReps() { return ''; },
            renderSubStepFinalDeclaration() {
                return `
                    <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;padding:1.5rem;">
                        <label style="display:flex;align-items:flex-start;gap:12px;cursor:pointer;">
                            <input type="checkbox" ${this.data.declaration?.confirmed ? 'checked' : ''} onchange="wizard.data.declaration.confirmed=this.checked; wizard.save();" style="width:18px;height:18px;margin-top:2px;accent-color:#2563eb;">
                            <div style="font-size:0.84rem;color:#334155;line-height:1.5;">
                                <strong>Statutory Declaration &amp; Consent:</strong> I confirm that all directors, shareholders, share capital, nominee declarations, FYE, and registrable controller details provided above are true and accurate for ACRA incorporation filing.
                            </div>
                        </label>
                    </div>`;
            }
        };

        window.wizard = adapter;
        adapter.render();
    };
})();
