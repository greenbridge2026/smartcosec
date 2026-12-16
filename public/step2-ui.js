(function () {
    // =========================================================================
    // SmartCosec Client KYC & Onboarding Journey (v3)
    // Implements all Client KYC features with the screenshot horizontal bar line
    // Supports both Client Portal (renderPortalOnboardingV2) and Requirements Wizard (renderStep2V2)
    // =========================================================================

    const uiState = {
        expandedDirectors: {},
        expandedShareholders: {},
        expandedAutoControllers: {},
        expandedAddControllers: {},
        showStructureEditor: false,
        showContactDetailsModal: false,
        submittedView: false,
        isSubmitting: false,
        submitError: null,
        lastHydrateKey: null
    };

    const CURRENCIES = [
        { code: 'SGD', label: 'SGD — Singapore Dollar' },
        { code: 'USD', label: 'USD — US Dollar' },
        { code: 'EUR', label: 'EUR — Euro' },
        { code: 'GBP', label: 'GBP — British Pound' },
        { code: 'AUD', label: 'AUD — Australian Dollar' },
        { code: 'HKD', label: 'HKD — Hong Kong Dollar' },
        { code: 'INR', label: 'INR — Indian Rupee' },
        { code: 'JPY', label: 'JPY — Japanese Yen' }
    ];

    const PHONE_CODES = [
        { code: '+65', label: '+65', full: '+65 (Singapore · 8 digits)', minLen: 8, maxLen: 8, sample: '91234567' },
        { code: '+91', label: '+91', full: '+91 (India · 10 digits)', minLen: 10, maxLen: 10, sample: '9876543210' },
        { code: '+1', label: '+1', full: '+1 (US / Canada · 10 digits)', minLen: 10, maxLen: 10, sample: '4155550199' },
        { code: '+44', label: '+44', full: '+44 (UK · 10 digits)', minLen: 10, maxLen: 10, sample: '7911123456' },
        { code: '+61', label: '+61', full: '+61 (Australia · 9 digits)', minLen: 9, maxLen: 9, sample: '412345678' },
        { code: '+852', label: '+852', full: '+852 (Hong Kong · 8 digits)', minLen: 8, maxLen: 8, sample: '91234567' },
        { code: '+60', label: '+60', full: '+60 (Malaysia · 9-11 digits)', minLen: 9, maxLen: 11, sample: '123456789' },
        { code: '+62', label: '+62', full: '+62 (Indonesia · 9-12 digits)', minLen: 9, maxLen: 12, sample: '81234567890' },
        { code: '+86', label: '+86', full: '+86 (China · 11 digits)', minLen: 11, maxLen: 11, sample: '13800138000' },
        { code: '+81', label: '+81', full: '+81 (Japan · 10-11 digits)', minLen: 10, maxLen: 11, sample: '9012345678' },
        { code: '+82', label: '+82', full: '+82 (South Korea · 9-10 digits)', minLen: 9, maxLen: 10, sample: '1012345678' },
        { code: '+49', label: '+49', full: '+49 (Germany · 10-11 digits)', minLen: 10, maxLen: 11, sample: '15123456789' },
        { code: '+33', label: '+33', full: '+33 (France · 9 digits)', minLen: 9, maxLen: 9, sample: '612345678' },
        { code: '+971', label: '+971', full: '+971 (UAE · 9 digits)', minLen: 9, maxLen: 9, sample: '501234567' },
        { code: '+966', label: '+966', full: '+966 (Saudi Arabia · 9 digits)', minLen: 9, maxLen: 9, sample: '501234567' },
        { code: '+63', label: '+63', full: '+63 (Philippines · 10 digits)', minLen: 10, maxLen: 10, sample: '9171234567' },
        { code: '+66', label: '+66', full: '+66 (Thailand · 9 digits)', minLen: 9, maxLen: 9, sample: '812345678' },
        { code: '+84', label: '+84', full: '+84 (Vietnam · 9-10 digits)', minLen: 9, maxLen: 10, sample: '912345678' },
        { code: '+93', label: '+93', full: '+93 (Afghanistan · 9 digits)', minLen: 9, maxLen: 9, sample: '701234567' },
        { code: '+355', label: '+355', full: '+355 (Albania · 9 digits)', minLen: 9, maxLen: 9, sample: '691234567' },
        { code: '+213', label: '+213', full: '+213 (Algeria · 9 digits)', minLen: 9, maxLen: 9, sample: '551234567' },
        { code: '+376', label: '+376', full: '+376 (Andorra · 6 digits)', minLen: 6, maxLen: 6, sample: '312345' },
        { code: '+244', label: '+244', full: '+244 (Angola · 9 digits)', minLen: 9, maxLen: 9, sample: '923123456' },
        { code: '+54', label: '+54', full: '+54 (Argentina · 10 digits)', minLen: 10, maxLen: 10, sample: '1123456789' },
        { code: '+374', label: '+374', full: '+374 (Armenia · 8 digits)', minLen: 8, maxLen: 8, sample: '77123456' },
        { code: '+43', label: '+43', full: '+43 (Austria · 10 digits)', minLen: 10, maxLen: 10, sample: '6641234567' },
        { code: '+994', label: '+994', full: '+994 (Azerbaijan · 9 digits)', minLen: 9, maxLen: 9, sample: '501234567' },
        { code: '+973', label: '+973', full: '+973 (Bahrain · 8 digits)', minLen: 8, maxLen: 8, sample: '36123456' },
        { code: '+880', label: '+880', full: '+880 (Bangladesh · 10 digits)', minLen: 10, maxLen: 10, sample: '1712345678' },
        { code: '+375', label: '+375', full: '+375 (Belarus · 9 digits)', minLen: 9, maxLen: 9, sample: '291234567' },
        { code: '+32', label: '+32', full: '+32 (Belgium · 9 digits)', minLen: 9, maxLen: 9, sample: '470123456' },
        { code: '+975', label: '+975', full: '+975 (Bhutan · 8 digits)', minLen: 8, maxLen: 8, sample: '17123456' },
        { code: '+55', label: '+55', full: '+55 (Brazil · 10-11 digits)', minLen: 10, maxLen: 11, sample: '11987654321' },
        { code: '+673', label: '+673', full: '+673 (Brunei · 7 digits)', minLen: 7, maxLen: 7, sample: '8123456' },
        { code: '+359', label: '+359', full: '+359 (Bulgaria · 9 digits)', minLen: 9, maxLen: 9, sample: '881234567' },
        { code: '+855', label: '+855', full: '+855 (Cambodia · 8-9 digits)', minLen: 8, maxLen: 9, sample: '123456789' },
        { code: '+56', label: '+56', full: '+56 (Chile · 9 digits)', minLen: 9, maxLen: 9, sample: '912345678' },
        { code: '+57', label: '+57', full: '+57 (Colombia · 10 digits)', minLen: 10, maxLen: 10, sample: '3101234567' },
        { code: '+385', label: '+385', full: '+385 (Croatia · 9 digits)', minLen: 9, maxLen: 9, sample: '912345678' },
        { code: '+357', label: '+357', full: '+357 (Cyprus · 8 digits)', minLen: 8, maxLen: 8, sample: '96123456' },
        { code: '+420', label: '+420', full: '+420 (Czech Republic · 9 digits)', minLen: 9, maxLen: 9, sample: '601123456' },
        { code: '+45', label: '+45', full: '+45 (Denmark · 8 digits)', minLen: 8, maxLen: 8, sample: '20123456' },
        { code: '+20', label: '+20', full: '+20 (Egypt · 10 digits)', minLen: 10, maxLen: 10, sample: '1001234567' },
        { code: '+372', label: '+372', full: '+372 (Estonia · 7-8 digits)', minLen: 7, maxLen: 8, sample: '51234567' },
        { code: '+358', label: '+358', full: '+358 (Finland · 9-10 digits)', minLen: 9, maxLen: 10, sample: '401234567' },
        { code: '+995', label: '+995', full: '+995 (Georgia · 9 digits)', minLen: 9, maxLen: 9, sample: '555123456' },
        { code: '+233', label: '+233', full: '+233 (Ghana · 9 digits)', minLen: 9, maxLen: 9, sample: '241234567' },
        { code: '+30', label: '+30', full: '+30 (Greece · 10 digits)', minLen: 10, maxLen: 10, sample: '6912345678' },
        { code: '+36', label: '+36', full: '+36 (Hungary · 9 digits)', minLen: 9, maxLen: 9, sample: '201234567' },
        { code: '+354', label: '+354', full: '+354 (Iceland · 7 digits)', minLen: 7, maxLen: 7, sample: '6123456' },
        { code: '+98', label: '+98', full: '+98 (Iran · 10 digits)', minLen: 10, maxLen: 10, sample: '9121234567' },
        { code: '+964', label: '+964', full: '+964 (Iraq · 10 digits)', minLen: 10, maxLen: 10, sample: '7701234567' },
        { code: '+353', label: '+353', full: '+353 (Ireland · 9 digits)', minLen: 9, maxLen: 9, sample: '851234567' },
        { code: '+972', label: '+972', full: '+972 (Israel · 9 digits)', minLen: 9, maxLen: 9, sample: '501234567' },
        { code: '+39', label: '+39', full: '+39 (Italy · 9-10 digits)', minLen: 9, maxLen: 10, sample: '3123456789' },
        { code: '+962', label: '+962', full: '+962 (Jordan · 9 digits)', minLen: 9, maxLen: 9, sample: '791234567' },
        { code: '+7', label: '+7', full: '+7 (Kazakhstan / Russia · 10 digits)', minLen: 10, maxLen: 10, sample: '7011234567' },
        { code: '+254', label: '+254', full: '+254 (Kenya · 9 digits)', minLen: 9, maxLen: 9, sample: '712345678' },
        { code: '+965', label: '+965', full: '+965 (Kuwait · 8 digits)', minLen: 8, maxLen: 8, sample: '50012345' },
        { code: '+856', label: '+856', full: '+856 (Laos · 8-10 digits)', minLen: 8, maxLen: 10, sample: '2055123456' },
        { code: '+371', label: '+371', full: '+371 (Latvia · 8 digits)', minLen: 8, maxLen: 8, sample: '21234567' },
        { code: '+961', label: '+961', full: '+961 (Lebanon · 7-8 digits)', minLen: 7, maxLen: 8, sample: '71123456' },
        { code: '+370', label: '+370', full: '+370 (Lithuania · 8 digits)', minLen: 8, maxLen: 8, sample: '61234567' },
        { code: '+352', label: '+352', full: '+352 (Luxembourg · 9 digits)', minLen: 9, maxLen: 9, sample: '621123456' },
        { code: '+960', label: '+960', full: '+960 (Maldives · 7 digits)', minLen: 7, maxLen: 7, sample: '7771234' },
        { code: '+356', label: '+356', full: '+356 (Malta · 8 digits)', minLen: 8, maxLen: 8, sample: '79123456' },
        { code: '+230', label: '+230', full: '+230 (Mauritius · 7-8 digits)', minLen: 7, maxLen: 8, sample: '52512345' },
        { code: '+52', label: '+52', full: '+52 (Mexico · 10 digits)', minLen: 10, maxLen: 10, sample: '5512345678' },
        { code: '+212', label: '+212', full: '+212 (Morocco · 9 digits)', minLen: 9, maxLen: 9, sample: '612345678' },
        { code: '+95', label: '+95', full: '+95 (Myanmar · 8-10 digits)', minLen: 8, maxLen: 10, sample: '912345678' },
        { code: '+977', label: '+977', full: '+977 (Nepal · 10 digits)', minLen: 10, maxLen: 10, sample: '9841234567' },
        { code: '+31', label: '+31', full: '+31 (Netherlands · 9 digits)', minLen: 9, maxLen: 9, sample: '612345678' },
        { code: '+64', label: '+64', full: '+64 (New Zealand · 8-9 digits)', minLen: 8, maxLen: 9, sample: '211234567' },
        { code: '+234', label: '+234', full: '+234 (Nigeria · 10 digits)', minLen: 10, maxLen: 10, sample: '8021234567' },
        { code: '+47', label: '+47', full: '+47 (Norway · 8 digits)', minLen: 8, maxLen: 8, sample: '41234567' },
        { code: '+968', label: '+968', full: '+968 (Oman · 8 digits)', minLen: 8, maxLen: 8, sample: '92123456' },
        { code: '+92', label: '+92', full: '+92 (Pakistan · 10 digits)', minLen: 10, maxLen: 10, sample: '3001234567' },
        { code: '+51', label: '+51', full: '+51 (Peru · 9 digits)', minLen: 9, maxLen: 9, sample: '912345678' },
        { code: '+48', label: '+48', full: '+48 (Poland · 9 digits)', minLen: 9, maxLen: 9, sample: '501234567' },
        { code: '+351', label: '+351', full: '+351 (Portugal · 9 digits)', minLen: 9, maxLen: 9, sample: '912345678' },
        { code: '+974', label: '+974', full: '+974 (Qatar · 8 digits)', minLen: 8, maxLen: 8, sample: '55123456' },
        { code: '+40', label: '+40', full: '+40 (Romania · 9 digits)', minLen: 9, maxLen: 9, sample: '712345678' },
        { code: '+421', label: '+421', full: '+421 (Slovakia · 9 digits)', minLen: 9, maxLen: 9, sample: '905123456' },
        { code: '+386', label: '+386', full: '+386 (Slovenia · 8 digits)', minLen: 8, maxLen: 8, sample: '31234567' },
        { code: '+27', label: '+27', full: '+27 (South Africa · 9 digits)', minLen: 9, maxLen: 9, sample: '821234567' },
        { code: '+34', label: '+34', full: '+34 (Spain · 9 digits)', minLen: 9, maxLen: 9, sample: '612345678' },
        { code: '+94', label: '+94', full: '+94 (Sri Lanka · 9 digits)', minLen: 9, maxLen: 9, sample: '712345678' },
        { code: '+46', label: '+46', full: '+46 (Sweden · 9 digits)', minLen: 9, maxLen: 9, sample: '701234567' },
        { code: '+41', label: '+41', full: '+41 (Switzerland · 9 digits)', minLen: 9, maxLen: 9, sample: '791234567' },
        { code: '+886', label: '+886', full: '+886 (Taiwan · 9 digits)', minLen: 9, maxLen: 9, sample: '912345678' },
        { code: '+90', label: '+90', full: '+90 (Turkey · 10 digits)', minLen: 10, maxLen: 10, sample: '5321234567' },
        { code: '+380', label: '+380', full: '+380 (Ukraine · 9 digits)', minLen: 9, maxLen: 9, sample: '501234567' }
    ];

    function getPhoneRule(dialCode) {
        const clean = String(dialCode || '+65').trim();
        return PHONE_CODES.find(p => p.code === clean) || { code: clean || '+65', label: clean || '+65', full: `${clean || '+65'}`, minLen: 7, maxLen: 15, sample: '91234567' };
    }

    function sanitizePhoneDigits(raw, dialCode) {
        const rule = getPhoneRule(dialCode);
        return String(raw || '').replace(/\D/g, '').slice(0, rule.maxLen);
    }

    function isPhoneValidForCountry(recOrNum, dialCode) {
        if (!recOrNum) return false;
        const code = typeof recOrNum === 'object' ? (recOrNum.phoneCountryCode || '+65') : (dialCode || '+65');
        const raw = typeof recOrNum === 'object' ? (recOrNum.phoneNumber || recOrNum.phoneRaw || recOrNum.phone || '') : recOrNum;
        const rule = getPhoneRule(code);
        const digits = String(raw || '').replace(/\D/g, '');
        return digits.length >= rule.minLen && digits.length <= rule.maxLen;
    }

    function getPhoneHint(digits, rule) {
        const reqText = rule.minLen === rule.maxLen ? `${rule.maxLen} digits` : `${rule.minLen}–${rule.maxLen} digits`;
        if (!digits.length) {
            return { text: `${reqText} (${rule.code})`, color: '#94a3b8', borderColor: '', valid: false };
        }
        if (digits.length < rule.minLen) {
            return { text: `${reqText} required (${digits.length}/${rule.maxLen})`, color: '#d97706', borderColor: '#f59e0b', valid: false };
        }
        return { text: `✓ ${digits.length} digits (${rule.code})`, color: '#059669', borderColor: '#10b981', valid: true };
    }

    function renderPhoneInputHtml(pathStr, rec, focusKey, compact = false) {
        const code = (rec && rec.phoneCountryCode) || '+65';
        const rule = getPhoneRule(code);
        const digits = sanitizePhoneDigits(rec && rec.phoneNumber, code);
        const hint = getPhoneHint(digits, rule);
        const selStyle = compact ? 'width:auto;min-width:74px;background:#f8fafc;' : 'width:auto;min-width:86px;background:#f8fafc;';
        return `
            <div style="display:flex;gap:${compact ? '6px' : '8px'};">
                <select class="sc-kyc-select" style="${selStyle}" onchange="kycV2.updatePhoneCountry('${pathStr}', this.value)">
                    ${PHONE_CODES.map(p => `<option value="${p.code}" title="${esc(p.full)}" ${code === p.code ? 'selected' : ''}>${p.label}</option>`).join('')}
                </select>
                <input type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="${rule.maxLen}"
                    class="sc-kyc-input sc-kyc-mono"
                    style="${hint.borderColor ? `border-color:${hint.borderColor};` : ''}"
                    data-kyc-focus="${pathStr}:${focusKey}"
                    value="${esc(digits)}"
                    placeholder="${rule.sample || '0'.repeat(rule.maxLen)}"
                    onkeypress="return event.ctrlKey || event.metaKey || event.charCode === 0 || (event.charCode >= 48 && event.charCode <= 57)"
                    oninput="kycV2.updatePhone('${pathStr}', this, '${focusKey}')">
            </div>
            <div data-phone-hint="${pathStr}:${focusKey}" style="font-size:10px;font-weight:600;color:${hint.color};margin-top:3px;">${esc(hint.text)}</div>
        `;
    }

    const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const FULL_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    // --- Helper Utilities ---
    function esc(v) {
        return String(v == null ? '' : v)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    function fmtIntOrDec(val) {
        const n = Number(val) || 0;
        return Number.isInteger(n)
            ? n.toLocaleString('en-US')
            : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function fmtMoney(val) {
        const n = Number(val) || 0;
        return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }

    function round2(n) {
        return Math.round((Number(n) || 0) * 100) / 100;
    }

    function getEntitySuffix(entityType, jurisdiction) {
        if (jurisdiction === 'United States') {
            if (entityType === 'corporation' || entityType === 'c_corp' || entityType === 's_corp') return 'Inc.';
            return 'LLC';
        }
        switch (entityType) {
            case 'public_limited':
            case 'public_company_limited_by_guarantee':
                return 'Ltd.';
            case 'sole_proprietorship':
            case 'partnership':
                return '';
            case 'llp':
                return 'LLP';
            default:
                return 'Pte. Ltd.';
        }
    }

    function stripCompanySuffix(name) {
        return String(name || '')
            .replace(/\bpte\.?\s*ltd\.?$/i, '')
            .replace(/\bltd\.?$/i, '')
            .replace(/\bllc\.?$/i, '')
            .replace(/\binc\.?$/i, '')
            .trim();
    }

    function formatAddress(rec) {
        if (!rec) return '—';
        if (rec.addr && !rec.addressStreet && !rec.addressPostalCode) return rec.addr.trim() || '—';
        const parts = [];
        if ((rec.addressStreet || '').trim()) parts.push(rec.addressStreet.trim());
        if ((rec.addressUnit || '').trim()) parts.push(rec.addressUnit.trim());
        const tail = [(rec.addressPostalCode || '').trim(), (rec.addressCountry || '').trim()].filter(Boolean).join(' ');
        if (tail) parts.push(tail);
        if (parts.length > 0) return parts.join(', ');
        return (rec.addr || '').trim() || '—';
    }

    function splitAddressFields(rawAddr, explicitCountry) {
        const str = String(rawAddr || '').trim();
        if (!str) return { addressStreet: '', addressUnit: '', addressPostalCode: '', addressCountry: String(explicitCountry || '').trim() };
        const postalMatch = str.match(/\b(\d{5,6})\b/);
        const postal = postalMatch ? postalMatch[1] : '';
        const detectedCountry = String(explicitCountry || '').trim() || (/singapore/i.test(str) ? 'Singapore' : '');
        const unitMatch = str.match(/(#[0-9A-Za-z-]+(?:\s*,\s*[^,]+)?)/);
        const unit = unitMatch ? unitMatch[1].trim() : '';
        let street = str;
        if (unit) street = street.replace(unit, '');
        if (detectedCountry) street = street.replace(new RegExp(detectedCountry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'ig'), '');
        if (postal) street = street.replace(postal, '');
        street = street.replace(/[\s,]+$/g, '').replace(/^[\s,]+/g, '').replace(/,\s*,/g, ',');
        return { addressStreet: street || str, addressUnit: unit, addressPostalCode: postal, addressCountry: detectedCountry };
    }

    function splitPhone(rawPhone) {
        const s = String(rawPhone || '').trim();
        if (!s) return { phoneCountryCode: '+65', phoneNumber: '' };
        if (s.includes(':')) {
            const p = s.split(':');
            const code = p[1] || '+65';
            return { phoneCountryCode: code, phoneNumber: sanitizePhoneDigits(p[2] || '', code) };
        }
        const sortedCodes = [...PHONE_CODES].sort((a, b) => b.code.length - a.code.length);
        const matched = sortedCodes.find(p => s.startsWith(p.code));
        if (matched) {
            const rest = s.slice(matched.code.length);
            return { phoneCountryCode: matched.code, phoneNumber: sanitizePhoneDigits(rest, matched.code) };
        }
        const m = s.match(/^(\+\d{1,4})\s*(.*)$/);
        if (m) return { phoneCountryCode: m[1], phoneNumber: sanitizePhoneDigits(m[2] || '', m[1]) };
        return { phoneCountryCode: '+65', phoneNumber: sanitizePhoneDigits(s, '+65') };
    }

    function slotLabel(rec) {
        if (!rec) return 'Officer';
        switch (rec.slotType) {
            case 'local_director': return `Local Resident ${rec.slotIndex || 1}`;
            case 'foreign_director': return `Foreign Resident ${rec.slotIndex || 1}`;
            case 'individual_shareholder': return `Individual Shareholder ${rec.slotIndex || 1}`;
            case 'corporate_shareholder': return `Corporate Shareholder ${rec.slotIndex || 1}`;
            default: return rec.type === 'corporate' ? `Corporate Shareholder ${rec.slotIndex || 1}` : `Officer ${rec.slotIndex || 1}`;
        }
    }

    function isSamePersonIdentity(a, b) {
        if (!a || !b) return false;
        if (a.id && b.id && a.id === b.id) return true;
        if (a.sameAsDirectorId && b.id && a.sameAsDirectorId === b.id) return true;
        if (b.sameAsDirectorId && a.id && b.sameAsDirectorId === a.id) return true;
        const idA = String(a.idNumber || a.idNum || '').trim().toUpperCase();
        const idB = String(b.idNumber || b.idNum || '').trim().toUpperCase();
        if (idA && idB && idA === idB) return true;
        const nameA = String(a.fullName || a.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
        const nameB = String(b.fullName || b.name || '').trim().toLowerCase().replace(/\s+/g, ' ');
        if (nameA && nameB && nameA === nameB) {
            if (idA && idB && idA !== idB) return false;
            return true;
        }
        return false;
    }

    function buildSameAsOptionsHtml(dirs, reps, currentSameAsId, { includeReps = false, compact = false } = {}) {
        const dirList = Array.isArray(dirs) ? dirs : [];
        const repList = includeReps && Array.isArray(reps) ? reps : [];

        let resolvedSelectedId = currentSameAsId || '';
        if (resolvedSelectedId && repList.length) {
            const selectedRep = repList.find(r => r.id === resolvedSelectedId);
            if (selectedRep) {
                const matchedDir = dirList.find(d => isSamePersonIdentity(selectedRep, d));
                if (matchedDir) resolvedSelectedId = matchedDir.id;
            }
        }

        const dirOpts = [];
        const uniqueDirs = [];
        for (const d of dirList) {
            if (uniqueDirs.some(existing => isSamePersonIdentity(existing, d))) continue;
            uniqueDirs.push(d);
            const label = compact
                ? esc(d.fullName || slotLabel(d))
                : `${esc(slotLabel(d))}${d.fullName ? ' (' + esc(d.fullName) + ')' : ''}`;
            dirOpts.push(`<option value="${esc(d.id)}" ${resolvedSelectedId === d.id ? 'selected' : ''}>${label}</option>`);
        }

        const repOpts = [];
        const uniqueReps = [];
        repList.forEach((r, ri) => {
            if (uniqueDirs.some(d => isSamePersonIdentity(r, d))) return;
            if (uniqueReps.some(existing => isSamePersonIdentity(existing, r))) return;
            uniqueReps.push(r);
            const prefix = compact ? `Auth Rep ${ri + 1}` : `Authorized Rep ${ri + 1}`;
            const label = `${prefix}${r.fullName ? ' (' + esc(r.fullName) + ')' : ''}`;
            repOpts.push(`<option value="${esc(r.id)}" ${resolvedSelectedId === r.id ? 'selected' : ''}>${label}</option>`);
        });

        return dirOpts.join('') + repOpts.join('');
    }

    function makeAuthRep(parentId, index, overrides = {}) {
        return {
            id: `${parentId}_auth_rep_${index}_${Date.now()}`,
            slotType: 'individual_shareholder',
            slotIndex: index,
            idOcrStatus: 'idle',
            addressOcrStatus: 'idle',
            fullName: '',
            idType: 'Passport',
            idNumber: '',
            nationality: '',
            dateOfBirth: '',
            expiryDate: '',
            addressStreet: '',
            addressUnit: '',
            addressPostalCode: '',
            addressCountry: '',
            email: '',
            phoneCountryCode: '+65',
            phoneNumber: '',
            ...overrides
        };
    }

    function makeUbo(parentId, index, overrides = {}) {
        return {
            id: `${parentId}_ubo_${index}_${Date.now()}`,
            slotType: 'individual_shareholder',
            slotIndex: index,
            uboEntityKind: 'individual',
            idOcrStatus: 'idle',
            addressOcrStatus: 'idle',
            fullName: '',
            idType: 'Passport',
            idNumber: '',
            nationality: '',
            dateOfBirth: '',
            expiryDate: '',
            addressStreet: '',
            addressUnit: '',
            addressPostalCode: '',
            addressCountry: '',
            email: '',
            phoneCountryCode: '+65',
            phoneNumber: '',
            sharePercentage: 0,
            isPubliclyListed: false,
            listedExchangeDetails: '',
            ultimateBeneficialOwners: [],
            ...overrides
        };
    }

    function getAuthReps(corpRec) {
        if (Array.isArray(corpRec.authorizedReps) && corpRec.authorizedReps.length > 0) {
            return corpRec.authorizedReps;
        }
        if (corpRec.authorizedRep) {
            return [corpRec.authorizedRep];
        }
        return [makeAuthRep(corpRec.id || 'corp', 1, { phoneCountryCode: corpRec.phoneCountryCode || '+65' })];
    }

    function getUbos(rec) {
        if (Array.isArray(rec.ultimateBeneficialOwners) && rec.ultimateBeneficialOwners.length > 0) {
            return rec.ultimateBeneficialOwners;
        }
        if (Array.isArray(rec.ubos) && rec.ubos.length > 0) {
            return rec.ubos;
        }
        return [makeUbo(rec.id || 'corp', 1, { phoneCountryCode: rec.phoneCountryCode || '+65', sharePercentage: 0 })];
    }

    function isUboValid(u) {
        if (!u) return false;
        const isCorp = u.uboEntityKind === 'corporate_entity';
        const basic = (u.fullName || '').trim().length > 1 &&
            (u.idNumber || '').trim().length > 2 &&
            (u.nationality || '').trim().length > 1 &&
            (u.addressStreet || '').trim().length > 2 &&
            (u.addressPostalCode || '').trim().length > 2 &&
            (u.addressCountry || '').trim().length > 1 &&
            (Number(u.sharePercentage) || 0) > 0;
        if (!basic) return false;
        if (isCorp) {
            if (u.isPubliclyListed) return (u.listedExchangeDetails || '').trim().length > 1;
            const nested = getUbos(u);
            return nested.length > 0 && nested.every(nu =>
                (nu.fullName || '').trim().length > 1 &&
                (nu.idNumber || '').trim().length > 2 &&
                (nu.nationality || '').trim().length > 1 &&
                (nu.addressStreet || '').trim().length > 2 &&
                (nu.addressPostalCode || '').trim().length > 2 &&
                (nu.addressCountry || '').trim().length > 1 &&
                (nu.email || '').includes('@') &&
                isPhoneValidForCountry(nu) &&
                (Number(nu.sharePercentage) || 0) > 0
            );
        }
        return (u.email || '').includes('@') && isPhoneValidForCountry(u);
    }

    function isRecordComplete(rec, isShareholder, shareClassMode = 'Ordinary') {
        if (!rec) return false;
        const nameOk = (rec.fullName || rec.name || '').trim().length > 1;
        const idOk = (rec.idNumber || rec.idNum || '').trim().length > 2;
        const natOk = (rec.nationality || '').trim().length > 1;
        const addrStr = formatAddress(rec);
        const addrOk = addrStr !== '—' && addrStr.length > 3;
        const isCorp = rec.slotType === 'corporate_shareholder' || rec.type === 'corporate';
        const contactOk = isCorp || ((rec.email || '').includes('@') && isPhoneValidForCountry(rec));

        const ordPct = Number(rec.sharePercentage) || 0;
        const prefPct = Number(rec.preferenceSharePercentage) || 0;
        const allocOk = !isShareholder || (
            shareClassMode === 'Preference' ? prefPct > 0 :
            shareClassMode === 'Ordinary & Preference' ? (ordPct > 0 || prefPct > 0) :
            ordPct > 0
        );

        let repsOk = true;
        let ubosOk = true;
        if (isCorp) {
            const reps = getAuthReps(rec);
            repsOk = reps.length > 0 && reps.every(r =>
                (r.fullName || '').trim().length > 1 &&
                (r.idNumber || '').trim().length > 2 &&
                (r.nationality || '').trim().length > 1 &&
                formatAddress(r) !== '—' &&
                (r.email || '').includes('@') &&
                isPhoneValidForCountry(r)
            );
            const ubos = getUbos(rec);
            ubosOk = ubos.length > 0 && ubos.every(isUboValid);
        }

        return nameOk && idOk && natOk && addrOk && contactOk && allocOk && repsOk && ubosOk;
    }

    // --- FYE 18-Month Statutory Calculation ---
    function toDateOnly(d) {
        return new Date(d.getFullYear(), d.getMonth(), d.getDate());
    }

    function parseStartDate(str) {
        const now = toDateOnly(new Date());
        if (!str || !String(str).trim()) return now;
        const m = String(str).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (m) {
            const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
            if (!Number.isNaN(d.getTime())) return toDateOnly(d);
        }
        const parsed = Date.parse(str);
        return Number.isNaN(parsed) ? now : toDateOnly(new Date(parsed));
    }

    function addMonths(date, months) {
        const d = toDateOnly(date);
        const total = d.getMonth() + months;
        const yr = d.getFullYear() + Math.floor(total / 12);
        const mo = ((total % 12) + 12) % 12;
        const maxDay = new Date(yr, mo + 1, 0).getDate();
        return new Date(yr, mo, Math.min(d.getDate(), maxDay));
    }

    function fmtIsoDate(d) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function fmtDisplayDate(d) {
        return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
    }

    function calcDuration(start, end) {
        const a = toDateOnly(start);
        const b = toDateOnly(end);
        if (b < a) return { months: 0, days: 0, text: '0 days' };
        let mos = (b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth());
        let anchor = addMonths(a, mos);
        if (anchor > b) {
            mos--;
            anchor = addMonths(a, mos);
        }
        const days = Math.round((b.getTime() - anchor.getTime()) / 86400000);
        const parts = [];
        if (mos > 0) parts.push(`${mos} ${mos === 1 ? 'mo' : 'mos'}`);
        if (days > 0 || parts.length === 0) parts.push(`${days} ${days === 1 ? 'day' : 'days'}`);
        return { months: mos, days, text: parts.join(' ') };
    }

    function getValidFyeOptions(startDate) {
        const start = toDateOnly(startDate);
        const maxEnd = addMonths(start, 18);
        const opts = [];
        for (let i = 0; i <= 23; i++) {
            const monthEnd = new Date(start.getFullYear(), start.getMonth() + i + 1, 0);
            if (monthEnd < start) continue;
            if (monthEnd > maxEnd) break;
            const mo = monthEnd.getMonth();
            const day = monthEnd.getDate();
            const dur = calcDuration(start, monthEnd);
            const monthsFloat = Number((dur.months + dur.days / 30).toFixed(1));
            opts.push({
                isoDate: fmtIsoDate(monthEnd),
                year: monthEnd.getFullYear(),
                monthIndex: mo,
                dayMonthLabel: `${day} ${SHORT_MONTHS[mo]}`,
                displayLabel: fmtDisplayDate(monthEnd),
                recurringLabel: `${day} ${FULL_MONTHS[mo]}`,
                monthsFloat,
                durationText: dur.text
            });
        }
        return opts;
    }

    function pickDefaultFye(opts) {
        if (!opts.length) return '';
        const dec = opts.find(o => o.isoDate.endsWith('-12-31') && o.monthsFloat >= 6);
        if (dec) return dec.isoDate;
        const mar = opts.find(o => o.isoDate.endsWith('-03-31') && o.monthsFloat >= 6);
        if (mar) return mar.isoDate;
        let best = opts[0];
        let bestDiff = Math.abs(best.monthsFloat - 12);
        for (const o of opts) {
            const diff = Math.abs(o.monthsFloat - 12);
            if (diff < bestDiff) {
                best = o;
                bestDiff = diff;
            }
        }
        return best.isoDate;
    }

    function isValidFyeIso(iso, startDate) {
        if (!iso) return false;
        const m = String(iso).trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
        if (!m) return false;
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        if (Number.isNaN(d.getTime())) return false;
        const start = toDateOnly(startDate);
        const maxEnd = addMonths(start, 18);
        return d >= start && d <= maxEnd;
    }

    // --- Sample Document Canvas Generators (matching AI Studio Client KYC) ---
    function drawCanvasDataUrl(width, height, drawFn) {
        try {
            const c = document.createElement('canvas');
            c.width = width;
            c.height = height;
            const ctx = c.getContext('2d');
            if (!ctx) return '';
            drawFn(ctx);
            return c.toDataURL('image/png');
        } catch (e) {
            return '';
        }
    }

    function generateSampleDoc(slotType, slotIndex, isNric, docKind) {
        const idx = Math.max(1, Number(slotIndex) || 1);
        if (docKind === 'nric_back') {
            const ids = ['S8824192D', 'S9104821G', 'S8512904B'];
            const names = ['TAN WEI MING', 'LIM HUI LING', 'NG JUN JIE'];
            const streets = ['128 TANJONG PAGAR ROAD', '42 ORCHARD BOULEVARD', '15 BUKIT TIMAH ROAD'];
            const units = ['#08-14', '#12-03', '#04-19'];
            const zips = ['088535', '248649', '229843'];
            const k = (idx - 1) % 3;
            return {
                dataUrl: drawCanvasDataUrl(900, 560, ctx => {
                    ctx.fillStyle = '#fdf2f8'; ctx.fillRect(0, 0, 900, 560);
                    ctx.fillStyle = '#9d174d'; ctx.fillRect(0, 0, 900, 76);
                    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px Arial, sans-serif';
                    ctx.fillText('REPUBLIC OF SINGAPORE · NRIC (BACK SIDE)', 36, 48);
                    ctx.fillStyle = '#ffffff'; ctx.fillRect(40, 108, 420, 68);
                    ctx.fillStyle = '#0f172a';
                    for (let x = 56; x < 444; x += 9) ctx.fillRect(x, 118, x % 3 === 0 ? 5 : 2, 46);
                    ctx.fillStyle = '#831843'; ctx.font = 'bold 18px Arial, sans-serif';
                    ctx.fillText(`NRIC NO: ${ids[k]}`, 500, 136);
                    ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                    ctx.fillText('Date of Issue: 2021-05-19', 500, 168);
                    ctx.fillText('Cardholder Name', 40, 224);
                    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 24px Arial, sans-serif';
                    ctx.fillText(names[k], 40, 256);
                    ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                    ctx.fillText('Registered Address', 40, 314);
                    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 28px Arial, sans-serif';
                    ctx.fillText(streets[k], 40, 354);
                    ctx.fillText(units[k], 40, 392);
                    ctx.fillText(`SINGAPORE ${zips[k]}`, 40, 430);
                }),
                fileName: `sample_nric_back_${idx}.png`,
                mimeType: 'image/png',
                extracted: {
                    addressStreet: streets[k],
                    addressUnit: units[k],
                    addressPostalCode: zips[k],
                    addressCountry: 'Singapore',
                    issuerName: 'ICA Singapore (NRIC Back)'
                }
            };
        }

        if (docKind === 'identity') {
            if (slotType === 'corporate_shareholder') {
                const names = ['APEX VENTURE HOLDINGS PTE. LTD.', 'PACIFIC CAPITAL PARTNERS LTD'];
                const uens = ['201934812K', '202109482M'];
                const k = (idx - 1) % 2;
                return {
                    dataUrl: drawCanvasDataUrl(900, 620, ctx => {
                        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 900, 620);
                        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4; ctx.strokeRect(20, 20, 860, 580);
                        ctx.fillStyle = '#1e3a8a'; ctx.fillRect(20, 20, 860, 90);
                        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px Arial, sans-serif';
                        ctx.fillText('CERTIFICATE OF INCORPORATION / BUSINESS PROFILE', 50, 74);
                        ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                        ctx.fillText('Registered Entity Name', 56, 165);
                        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 28px Arial, sans-serif';
                        ctx.fillText(names[k], 56, 202);
                        ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                        ctx.fillText('Registration Number / UEN', 56, 260);
                        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 26px monospace';
                        ctx.fillText(uens[k], 56, 294);
                        ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                        ctx.fillText('Jurisdiction of Incorporation', 460, 260);
                        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 24px Arial, sans-serif';
                        ctx.fillText('Singapore', 460, 294);
                        ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                        ctx.fillText('Registered Office Address', 56, 450);
                        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 20px Arial, sans-serif';
                        ctx.fillText('10 MARINA BOULEVARD, #39-00 MARINA BAY FINANCIAL CENTRE', 56, 484);
                        ctx.fillText('SINGAPORE 018983', 56, 518);
                    }),
                    fileName: `sample_bizfile_corporate_${idx}.png`,
                    mimeType: 'image/png',
                    extracted: {
                        fullName: names[k],
                        idType: 'UEN / Reg No',
                        idNumber: uens[k],
                        nationality: 'Singapore',
                        dateOfBirth: '2019-06-18',
                        addressStreet: '10 Marina Boulevard',
                        addressUnit: '#39-00 Marina Bay Financial Centre',
                        addressPostalCode: '018983',
                        addressCountry: 'Singapore'
                    }
                };
            }
            if (isNric) {
                const names = ['TAN WEI MING', 'LIM HUI LING', 'NG JUN JIE'];
                const ids = ['S8824192D', 'S9104821G', 'S8512904B'];
                const dobs = ['1988-04-14', '1991-11-03', '1985-08-22'];
                const nats = ['Singapore Citizen', 'Singapore PR', 'Singapore Citizen'];
                const k = (idx - 1) % 3;
                return {
                    dataUrl: drawCanvasDataUrl(900, 560, ctx => {
                        ctx.fillStyle = '#fdf2f8'; ctx.fillRect(0, 0, 900, 560);
                        ctx.fillStyle = '#be185d'; ctx.fillRect(0, 0, 900, 82);
                        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 28px Arial, sans-serif';
                        ctx.fillText('REPUBLIC OF SINGAPORE · IDENTITY CARD (FRONT)', 36, 52);
                        ctx.fillStyle = '#e2e8f0'; ctx.fillRect(40, 120, 190, 240);
                        ctx.fillStyle = '#64748b'; ctx.font = 'bold 18px Arial, sans-serif';
                        ctx.fillText('PHOTO', 102, 245);
                        ctx.fillStyle = '#831843'; ctx.font = 'bold 20px Arial, sans-serif';
                        ctx.fillText('IDENTITY CARD NO.', 270, 150);
                        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 34px monospace';
                        ctx.fillText(ids[k], 270, 192);
                        ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                        ctx.fillText('Name', 270, 245);
                        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 26px Arial, sans-serif';
                        ctx.fillText(names[k], 270, 278);
                        ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                        ctx.fillText('Date of Birth', 270, 335);
                        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 22px monospace';
                        ctx.fillText(dobs[k], 270, 368);
                        ctx.fillStyle = '#475569'; ctx.font = '18px Arial, sans-serif';
                        ctx.fillText('Citizenship', 540, 335);
                        ctx.fillStyle = '#0f172a'; ctx.font = 'bold 22px Arial, sans-serif';
                        ctx.fillText(nats[k], 540, 368);
                    }),
                    fileName: `sample_nric_front_${slotType}_${idx}.png`,
                    mimeType: 'image/png',
                    extracted: {
                        fullName: names[k],
                        idType: 'NRIC',
                        idNumber: ids[k],
                        nationality: 'Singaporean',
                        dateOfBirth: dobs[k]
                    }
                };
            }
            const names = ['CHEN ALEXANDER', 'PATEL ANANYA', 'MILLER JONATHAN'];
            const ids = ['P69482014', 'P88120394', 'P51290482'];
            const dobs = ['1990-02-19', '1993-07-11', '1986-12-05'];
            const exps = ['2031-05-24', '2030-09-18', '2029-11-30'];
            const nats = ['United States', 'India', 'United Kingdom'];
            const k = (idx - 1) % 3;
            return {
                dataUrl: drawCanvasDataUrl(900, 580, ctx => {
                    ctx.fillStyle = '#f8fafc'; ctx.fillRect(0, 0, 900, 580);
                    ctx.fillStyle = '#0f172a'; ctx.fillRect(0, 0, 900, 80);
                    ctx.fillStyle = '#f8fafc'; ctx.font = 'bold 26px Arial, sans-serif';
                    ctx.fillText('PASSPORT · BIO-DATA PAGE', 36, 50);
                    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(40, 115, 195, 250);
                    ctx.fillStyle = '#64748b'; ctx.font = 'bold 18px Arial, sans-serif';
                    ctx.fillText('PASSPORT', 92, 232);
                    ctx.fillStyle = '#0f172a'; ctx.font = 'bold 26px Arial, sans-serif';
                    ctx.fillText(names[k], 270, 235);
                    ctx.font = 'bold 22px monospace';
                    ctx.fillText(ids[k], 580, 158);
                    ctx.fillText(dobs[k], 270, 385);
                    ctx.fillText(exps[k], 540, 385);
                }),
                fileName: `sample_passport_${slotType}_${idx}.png`,
                mimeType: 'image/png',
                extracted: {
                    fullName: names[k],
                    idType: 'Passport',
                    idNumber: ids[k],
                    nationality: nats[k],
                    dateOfBirth: dobs[k],
                    expiryDate: exps[k]
                }
            };
        }

        // Address proof utility bill
        const isLocal = slotType === 'local_director' || slotType === 'corporate_shareholder' || isNric;
        const holderName = isLocal ? 'TAN WEI MING' : (idx % 2 === 1 ? 'CHEN ALEXANDER' : 'PATEL ANANYA');
        return {
            dataUrl: drawCanvasDataUrl(900, 620, ctx => {
                ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, 900, 620);
                ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 3; ctx.strokeRect(18, 18, 864, 584);
                ctx.fillStyle = '#0284c7'; ctx.fillRect(18, 18, 864, 86);
                ctx.fillStyle = '#ffffff'; ctx.font = 'bold 26px Arial, sans-serif';
                ctx.fillText(isLocal ? 'SP SERVICES · UTILITY BILL STATEMENT' : 'PACIFIC GAS & ELECTRIC · MONTHLY BILL', 48, 72);
                ctx.fillStyle = '#0f172a'; ctx.font = 'bold 26px Arial, sans-serif';
                ctx.fillText(holderName, 48, 260);
                ctx.font = '24px Arial, sans-serif';
                if (isLocal) {
                    ctx.fillText('128 TANJONG PAGAR ROAD', 48, 305);
                    ctx.fillText('UNIT #08-14', 48, 342);
                    ctx.fillText('SINGAPORE 088535', 48, 379);
                } else {
                    ctx.fillText('742 MARKET STREET', 48, 305);
                    ctx.fillText('APT 14B', 48, 342);
                    ctx.fillText('SAN FRANCISCO, CA 94102', 48, 379);
                }
            }),
            fileName: `sample_utility_bill_${slotType}_${idx}.png`,
            mimeType: 'image/png',
            extracted: isLocal ? {
                addressStreet: '128 Tanjong Pagar Road',
                addressUnit: '#08-14',
                addressPostalCode: '088535',
                addressCountry: 'Singapore',
                issuerName: 'SP Services'
            } : {
                addressStreet: '742 Market Street',
                addressUnit: 'Apt 14B',
                addressPostalCode: '94102',
                addressCountry: 'United States',
                issuerName: 'PG&E'
            }
        };
    }

    // --- Focus & Scroll Preservation for Smooth Typing ---
    let pendingFocusKey = null;
    let pendingSelStart = null;
    let pendingSelEnd = null;
    let pendingScrollX = null;
    let pendingScrollY = null;
    let pendingAncestorScrolls = [];
    let focusLockDepth = 0;

    function captureFocus() {
        focusLockDepth += 1;
        if (focusLockDepth > 1 && pendingFocusKey !== null) return;
        pendingScrollX = window.scrollX || window.pageXOffset || 0;
        pendingScrollY = window.scrollY || window.pageYOffset || 0;
        pendingAncestorScrolls = [];
        const el = document.activeElement;
        let cur = el ? el.parentElement : null;
        while (cur && cur !== document.body && cur !== document.documentElement) {
            if (cur.scrollTop > 0 || cur.scrollLeft > 0) {
                pendingAncestorScrolls.push({ el: cur, top: cur.scrollTop, left: cur.scrollLeft });
            }
            cur = cur.parentElement;
        }
        if (el && el.dataset && el.dataset.kycFocus) {
            pendingFocusKey = el.dataset.kycFocus;
            try {
                pendingSelStart = el.selectionStart;
                pendingSelEnd = el.selectionEnd;
            } catch (e) {
                pendingSelStart = null;
                pendingSelEnd = null;
            }
        } else {
            pendingFocusKey = null;
        }
    }

    function applySavedScroll() {
        if (pendingAncestorScrolls && pendingAncestorScrolls.length) {
            pendingAncestorScrolls.forEach(s => {
                if (s.el && s.el.isConnected) {
                    s.el.scrollTop = s.top;
                    s.el.scrollLeft = s.left;
                }
            });
        }
        if (pendingScrollY !== null || pendingScrollX !== null) {
            window.scrollTo({ top: pendingScrollY || 0, left: pendingScrollX || 0, behavior: 'instant' });
        }
    }

    function restoreFocus() {
        if (focusLockDepth > 0) focusLockDepth -= 1;
        if (focusLockDepth > 0) return;
        const focusKey = pendingFocusKey;
        pendingFocusKey = null;
        if (focusKey) {
            const target = document.querySelector(`[data-kyc-focus="${CSS.escape(focusKey)}"]`);
            if (target) {
                try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
                if (pendingSelStart !== null && pendingSelEnd !== null && typeof target.setSelectionRange === 'function') {
                    try { target.setSelectionRange(pendingSelStart, pendingSelEnd); } catch (e) {}
                }
            }
        }
        applySavedScroll();
        const sx = pendingScrollX, sy = pendingScrollY, anc = pendingAncestorScrolls.slice();
        requestAnimationFrame(() => {
            anc.forEach(s => { if (s.el && s.el.isConnected) { s.el.scrollTop = s.top; s.el.scrollLeft = s.left; } });
            if (sy !== null || sx !== null) window.scrollTo(sx || 0, sy || 0);
        });
    }

    function rerenderWithFocus(w) {
        if (!w || typeof w.render !== 'function') return;
        captureFocus();
        w.render();
        restoreFocus();
    }

    function refreshShareCapitalLiveDom(w) {
        const root = document.querySelector('.sc-kyc-root');
        if (!root || !w || !w.data) return false;
        const cap = getShareCapitalState(w);
        const shs = w.data.shareholders || [];
        const ordTotalPct = round2(shs.reduce((s, sh) => s + (Number(sh.sharePercentage != null ? sh.sharePercentage : sh.sharePercent) || 0), 0));
        const prefTotalPct = round2(shs.reduce((s, sh) => s + (Number(sh.preferenceSharePercentage) || 0), 0));

        const setEl = (sel, text) => {
            const el = root.querySelector(sel);
            if (el) el.textContent = text;
        };
        setEl('[data-cap-live="ordIssuePrice"]', cap.currency + ' ' + (cap.ordIssuePrice > 0 ? cap.ordIssuePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '0.00'));
        setEl('[data-cap-live="prefIssuePrice"]', cap.currency + ' ' + (cap.prefIssuePrice > 0 ? cap.prefIssuePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '0.00'));
        setEl('[data-cap-live="totalShares"]', fmtIntOrDec(cap.totalShares) + ' shares');
        setEl('[data-cap-live="totalAmount"]', cap.currency + ' ' + fmtMoney(cap.totalAmount));

        const ordBadge = root.querySelector('[data-alloc-live="ordBadge"]');
        if (ordBadge) {
            ordBadge.textContent = (cap.prefOn ? 'Ordinary: ' : 'Allocated: ') + ordTotalPct + '% / 100%';
            ordBadge.style.borderColor = ordTotalPct === 100 ? '#a7f3d0' : '#fde68a';
            ordBadge.style.background = ordTotalPct === 100 ? '#ecfdf5' : '#fffbeb';
            ordBadge.style.color = ordTotalPct === 100 ? '#047857' : '#b45309';
        }
        const prefBadge = root.querySelector('[data-alloc-live="prefBadge"]');
        if (prefBadge) {
            prefBadge.textContent = 'Preference: ' + prefTotalPct + '% / 100%';
            prefBadge.style.borderColor = prefTotalPct === 100 ? '#a7f3d0' : '#fde68a';
            prefBadge.style.background = prefTotalPct === 100 ? '#ecfdf5' : '#fffbeb';
            prefBadge.style.color = prefTotalPct === 100 ? '#047857' : '#b45309';
        }

        shs.forEach((sh, i) => {
            const a = calcShareholderAlloc(sh, cap);
            setEl(`[data-alloc-live="sh-ord-shares-${i}"]`, fmtIntOrDec(a.shOrdShares) + ' shares');
            setEl(`[data-alloc-live="sh-ord-amount-${i}"]`, cap.currency + ' ' + fmtMoney(a.shOrdAmount));
            setEl(`[data-alloc-live="sh-pref-shares-${i}"]`, fmtIntOrDec(a.shPrefShares) + ' shares');
            setEl(`[data-alloc-live="sh-pref-amount-${i}"]`, cap.currency + ' ' + fmtMoney(a.shPrefAmount));
        });

        const ordTotPctEl = root.querySelector('[data-alloc-live="ordTotalPct"]');
        if (ordTotPctEl) {
            ordTotPctEl.style.color = ordTotalPct === 100 ? '#047857' : '#b45309';
            ordTotPctEl.innerHTML = ordTotalPct + '% / 100%' + (ordTotalPct < 100 ? `<div style="font-size:10px;font-weight:500;">${round2(100 - ordTotalPct)}% remaining</div>` : '');
        }
        setEl('[data-alloc-live="ordTotalShares"]', fmtIntOrDec((cap.ordShares * ordTotalPct) / 100) + ' shares');
        setEl('[data-alloc-live="ordTotalAmount"]', cap.currency + ' ' + fmtMoney((cap.ordAmount * ordTotalPct) / 100));

        const prefTotPctEl = root.querySelector('[data-alloc-live="prefTotalPct"]');
        if (prefTotPctEl) {
            prefTotPctEl.style.color = prefTotalPct === 100 ? '#047857' : '#b45309';
            prefTotPctEl.innerHTML = prefTotalPct + '% / 100%' + (prefTotalPct < 100 ? `<div style="font-size:10px;font-weight:500;">${round2(100 - prefTotalPct)}% remaining</div>` : '');
        }
        setEl('[data-alloc-live="prefTotalShares"]', fmtIntOrDec((cap.prefShares * prefTotalPct) / 100) + ' shares');
        setEl('[data-alloc-live="prefTotalAmount"]', cap.currency + ' ' + fmtMoney((cap.prefAmount * prefTotalPct) / 100));

        refreshProgressLiveDom(w);
        return !!root.querySelector('[data-cap-live="totalShares"]');
    }

    function calcOnboardingProgress(w) {
        if (!w || !w.data) return 10;
        if (uiState.submittedView) return 100;
        const d = w.data || {};
        const dirs = d.directors || [];
        const shs = d.shareholders || [];
        const cap = getShareCapitalState(w);

        const dirDone = dirs.length > 0 && dirs.every(x => isRecordComplete(x, false));
        const dirStarted = dirs.some(x => x.idDocFileName || x.addressDocFileName || x.fullName || x.idNumber || x.email);

        const capValid = Boolean(cap.currency) && (!cap.ordOn || (cap.ordShares > 0 && cap.ordAmount > 0)) && (!cap.prefOn || (cap.prefShares > 0 && cap.prefAmount > 0));

        const ordTotalPct = round2(shs.reduce((s, x) => s + (Number(x.sharePercentage != null ? x.sharePercentage : x.sharePercent) || 0), 0));
        const prefTotalPct = round2(shs.reduce((s, x) => s + (Number(x.preferenceSharePercentage) || 0), 0));
        const allocOk = (!cap.ordOn || ordTotalPct === 100) && (!cap.prefOn || prefTotalPct === 100);
        const shDone = shs.length > 0 && shs.every(s => isRecordComplete(s, true, cap.shareClass)) && allocOk;
        const shStarted = shs.some(s => s.idDocFileName || s.addressDocFileName || s.fullName || s.idNumber || (Number(s.sharePercentage) || 0) > 0);

        const hasNom = !!d.hasNomineeShareholders;
        const nomEntries = d.nomineeShareholderEntries || [];
        const nomDone = hasNom ? (nomEntries.length > 0 && nomEntries.every(e => isNomineeEntryValid(e, shs))) : ((d.step2SubStepIndex || 0) > 3 || shDone);

        const startDate = parseStartDate(d.submissionDate);
        const fyeOpts = getValidFyeOptions(startDate);
        const fyeDone = !!d.financialYearEnd && fyeOpts.some(o => o.iso === d.financialYearEnd);

        const hasAdd = !!d.hasAdditionalControllers;
        const addCtrls = d.additionalControllers || [];
        const ctrlDone = hasAdd ? (addCtrls.length > 0 && addCtrls.every(c => isAdditionalControllerValid(c, dirs))) : ((d.step2SubStepIndex || 0) >= 5 || shDone);

        const confirmed = !!d.declaration?.confirmed;
        const allOk = dirDone && capValid && shDone && nomDone && fyeDone && ctrlDone;

        let score = 10;
        if (dirDone) score += 20;
        else if (dirStarted) score += 10;
        if (capValid) score += 15;
        if (shDone) score += 25;
        else if (shStarted) score += 10;
        if (nomDone) score += 5;
        if (fyeDone) score += 10;
        if (ctrlDone) score += 5;
        if (confirmed && allOk) score = 100;

        return Math.min(100, Math.max(10, Math.round(score / 5) * 5));
    }

    function refreshProgressLiveDom(w) {
        const pct = calcOnboardingProgress(w);
        const lbl = document.querySelector('[data-ob-progress-label]');
        const fill = document.querySelector('[data-ob-progress-fill]');
        if (lbl) lbl.textContent = pct + '% Completed';
        if (fill) {
            fill.style.width = pct + '%';
            fill.style.background = pct >= 100 ? '#059669' : '#2563eb';
        }
    }

    let _submitPctTimer = null;
    let _submitCurrentPct = 10;

    function updateSubmitLoadingProgress(pct, subText) {
        const clamped = Math.max(0, Math.min(100, Math.round(Number(pct) || 0)));
        _submitCurrentPct = clamped;
        const pctEl = document.getElementById('sc-kyc-submit-pct');
        const barEl = document.getElementById('sc-kyc-submit-bar');
        const subEl = document.getElementById('sc-kyc-submit-sub');
        if (pctEl) pctEl.textContent = `${clamped}%`;
        if (barEl) {
            barEl.style.width = `${clamped}%`;
            if (clamped >= 100) barEl.style.background = 'linear-gradient(90deg,#059669,#10b981)';
        }
        if (subText && subEl) subEl.textContent = subText;
    }

    function stopSubmitProgressTimer() {
        if (_submitPctTimer) {
            clearInterval(_submitPctTimer);
            _submitPctTimer = null;
        }
    }

    function syncSubmitLoadingOverlay(show, initialPct = 10) {
        const existing = document.getElementById('sc-kyc-submit-overlay');
        if (!show) {
            stopSubmitProgressTimer();
            if (existing) existing.remove();
            return;
        }
        if (existing) {
            updateSubmitLoadingProgress(initialPct);
            return;
        }
        _submitCurrentPct = initialPct;
        const el = document.createElement('div');
        el.id = 'sc-kyc-submit-overlay';
        el.setAttribute('role', 'dialog');
        el.setAttribute('aria-modal', 'true');
        el.style.cssText = 'position:fixed;inset:0;z-index:999999;background:rgba(15,23,42,0.58);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;';
        el.innerHTML = `
            <div style="background:#ffffff;border-radius:18px;border:1px solid #e2e8f0;box-shadow:0 24px 60px rgba(15,23,42,0.28);max-width:410px;width:100%;padding:28px 26px;text-align:center;font-family:'Plus Jakarta Sans','Inter',sans-serif;">
                <div style="width:52px;height:52px;margin:0 auto 14px;border-radius:50%;border:4px solid #dbeafe;border-top-color:#2563eb;" class="sc-spin"></div>
                <h3 style="margin:0 0 6px;font-size:16.5px;font-weight:800;color:#0f172a;">Submitting your application...</h3>
                <p id="sc-kyc-submit-sub" style="margin:0 0 16px;font-size:12.5px;color:#64748b;line-height:1.55;">Please wait while we securely save your details and confirm with Smartcosec.</p>
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:12px;margin-bottom:6px;">
                    <span style="font-weight:600;color:#475569;">Submission Progress</span>
                    <strong id="sc-kyc-submit-pct" class="sc-kyc-mono" style="font-size:13.5px;font-weight:800;color:#1d4ed8;">${initialPct}%</strong>
                </div>
                <div style="width:100%;height:10px;background:#e2e8f0;border-radius:9999px;overflow:hidden;">
                    <div id="sc-kyc-submit-bar" style="width:${initialPct}%;height:100%;background:linear-gradient(90deg,#2563eb,#3b82f6);border-radius:9999px;transition:width 0.25s ease;"></div>
                </div>
            </div>
        `;
        document.body.appendChild(el);
    }

    // --- Scoped CSS Injection (Tailwind-independent reliability + Tooltip & Responsive styling) ---
    function ensureStyles() {
        if (document.getElementById('sc-kyc-v2-styles')) return;
        const st = document.createElement('style');
        st.id = 'sc-kyc-v2-styles';
        st.textContent = `
            .sc-kyc-root { font-family: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; color: #0f172a; max-width: 1180px; margin: 0 auto; }
            .sc-kyc-root * { box-sizing: border-box; }
            .sc-kyc-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 24px; box-shadow: 0 1px 3px rgba(15,23,42,0.03); }
            .sc-kyc-input, .sc-kyc-select { width: 100%; padding: 9px 12px; font-size: 13px; border: 1px solid #cbd5e1; border-radius: 9px; background: #ffffff; color: #0f172a; outline: none; transition: border-color 0.15s, box-shadow 0.15s; font-family: inherit; }
            .sc-kyc-input:focus, .sc-kyc-select:focus { border-color: #2563eb; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12); }
            .sc-kyc-label { display: block; font-size: 11px; font-weight: 700; color: #475569; margin-bottom: 5px; }
            .sc-kyc-mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-variant-numeric: tabular-nums; }
            .sc-kyc-tip-wrap { position: relative; display: inline-flex; align-items: center; }
            .sc-kyc-tip-box { visibility: hidden; opacity: 0; pointer-events: none; position: absolute; z-index: 60; width: 240px; padding: 8px 11px; border-radius: 8px; background: #0f172a; color: #f1f5f9; font-size: 11px; line-height: 1.45; box-shadow: 0 10px 25px rgba(15,23,42,0.28); border: 1px solid rgba(255,255,255,0.1); transition: opacity 0.15s ease; text-transform: none; font-weight: 400; letter-spacing: normal; }
            .sc-kyc-tip-wrap:hover .sc-kyc-tip-box, .sc-kyc-tip-wrap:focus-within .sc-kyc-tip-box { visibility: visible; opacity: 1; }
            .sc-kyc-tip-top { bottom: calc(100% + 6px); }
            .sc-kyc-tip-bottom { top: calc(100% + 6px); }
            .sc-kyc-tip-left { left: 0; }
            .sc-kyc-tip-right { right: 0; }
            .sc-kyc-cta { display: inline-flex; align-items: center; gap: 8px; padding: 12px 32px; background: #facc15; color: #090d16; border: none; border-radius: 9999px; font-size: 14.5px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 12px rgba(250, 204, 21, 0.35); transition: background 0.15s, transform 0.1s; font-family: inherit; white-space: nowrap; }
            .sc-kyc-cta:hover { background: #eab308; }
            .sc-kyc-cta:active { transform: scale(0.98); }
            .sc-kyc-table { width: 100%; border-collapse: collapse; text-align: left; font-size: 12px; }
            .sc-kyc-table th { padding: 10px 10px; font-size: 10.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #64748b; border-bottom: 1px solid #e2e8f0; }
            .sc-kyc-table td { padding: 16px 10px; border-bottom: 1px solid #f1f5f9; vertical-align: top; }
            .sc-kyc-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
            .sc-kyc-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
            .sc-kyc-grid-4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
            @media (max-width: 900px) {
                .sc-kyc-grid-4 { grid-template-columns: 1fr 1fr; }
                .sc-kyc-grid-3 { grid-template-columns: 1fr; }
            }
            @media (max-width: 640px) {
                .sc-kyc-grid-2, .sc-kyc-grid-4 { grid-template-columns: 1fr; }
                .sc-kyc-card { padding: 16px; }
            }
            @keyframes scSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
            .sc-spin { animation: scSpin 1s linear infinite; }
        `;
        document.head.appendChild(st);
    }

    // --- SVG Icons ---
    const SVG = {
        check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
        checkCircle: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>`,
        warn: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#d97706" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
        upload: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>`,
        trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
        help: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
        doc: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>`,
        spin: `<svg class="sc-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>`,
        building: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="2" width="16" height="20" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/></svg>`,
        users: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        shield: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>`,
        userCheck: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m16 11 2 2 4-4"/><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>`,
        calendar: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
        copy: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>`,
        plus: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
        chevronRight: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`,
        printer: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>`
    };

    function renderDocHeaderWithTooltip(label, acceptedText, align = 'left') {
        return `
            <div class="sc-kyc-tip-wrap" style="margin-bottom:5px;">
                <span style="display:inline-flex;align-items:center;gap:4px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;cursor:help;">
                    <span>${esc(label)}</span>
                    ${SVG.help}
                </span>
                <div class="sc-kyc-tip-box sc-kyc-tip-bottom ${align === 'right' ? 'sc-kyc-tip-right' : 'sc-kyc-tip-left'}">
                    <span style="display:block;font-size:9.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#cbd5e1;margin-bottom:2px;">Documents to upload</span>
                    <span>${esc(acceptedText)}</span>
                </div>
            </div>
        `;
    }

    // --- Derived Counts & Calculations ---
    function getCounts(w) {
        const d = w.data || {};
        const dirs = d.directors || [];
        const shs = d.shareholders || [];
        const localDirs = dirs.filter(x => x.slotType === 'local_director' || x.idType === 'NRIC' || x.idType === 'local').length;
        const foreignDirs = Math.max(0, dirs.length - localDirs);
        const indShs = shs.filter(x => x.slotType !== 'corporate_shareholder' && x.type !== 'corporate').length;
        const corpShs = shs.filter(x => x.slotType === 'corporate_shareholder' || x.type === 'corporate').length;
        return { dirs, shs, localDirs, foreignDirs, indShs, corpShs };
    }

    function getShareCapitalState(w) {
        const d = w.data || {};
        const cap = d.capital || {};
        const sc = d.shareCapital || {};
        const currency = sc.currency || cap.currency || (d.jurisdiction === 'United States' ? 'USD' : 'SGD');
        const shareClass = sc.shareClass || cap.shareClass || (cap.shareClassMode === 'both' ? 'Ordinary & Preference' : (cap.shareClassMode === 'preference' ? 'Preference' : 'Ordinary'));
        const ordOn = shareClass === 'Ordinary' || shareClass === 'Ordinary & Preference';
        const prefOn = shareClass === 'Preference' || shareClass === 'Ordinary & Preference';

        const c0 = Array.isArray(d.capitalCurrencies) && d.capitalCurrencies[0] ? d.capitalCurrencies[0] : null;
        const ordShares = ordOn ? Number(sc.totalShares ?? c0?.ordinary?.shares ?? cap.shares ?? 0) || 0 : 0;
        const ordAmount = ordOn ? Number(sc.totalAmount ?? c0?.ordinary?.amount ?? cap.amount ?? 0) || 0 : 0;
        const prefShares = prefOn ? Number(sc.preferenceShares ?? c0?.preference?.shares ?? 0) || 0 : 0;
        const prefAmount = prefOn ? Number(sc.preferenceAmount ?? c0?.preference?.amount ?? 0) || 0 : 0;
        const totalShares = ordShares + prefShares;
        const totalAmount = ordAmount + prefAmount;

        return {
            currency,
            shareClass,
            ordOn,
            prefOn,
            ordShares,
            ordAmount,
            prefShares,
            prefAmount,
            totalShares,
            totalAmount,
            ordIssuePrice: ordShares > 0 ? ordAmount / ordShares : 0,
            prefIssuePrice: prefShares > 0 ? prefAmount / prefShares : 0
        };
    }

    function calcShareholderAlloc(sh, capState) {
        const ordPct = capState.ordOn ? (Number(sh.sharePercentage != null ? sh.sharePercentage : sh.sharePercent) || 0) : 0;
        const prefPct = capState.prefOn ? (Number(sh.preferenceSharePercentage) || 0) : 0;
        const shOrdShares = (capState.ordShares * ordPct) / 100;
        const shOrdAmount = (capState.ordAmount * ordPct) / 100;
        const shPrefShares = (capState.prefShares * prefPct) / 100;
        const shPrefAmount = (capState.prefAmount * prefPct) / 100;
        const shTotalShares = shOrdShares + shPrefShares;
        const shTotalAmount = shOrdAmount + shPrefAmount;
        return {
            ordPct,
            prefPct,
            shOrdShares,
            shOrdAmount,
            shPrefShares,
            shPrefAmount,
            shTotalShares,
            shTotalAmount,
            combinedPct: capState.totalShares > 0 ? (shTotalShares / capState.totalShares) * 100 : 0
        };
    }

    function formatShareholderAllocLabel(sh, capState) {
        const a = calcShareholderAlloc(sh, capState);
        if (capState.shareClass === 'Ordinary & Preference') {
            const parts = [];
            if (a.ordPct > 0) parts.push(`${a.ordPct}% Ordinary`);
            if (a.prefPct > 0) parts.push(`${a.prefPct}% Preference`);
            return parts.length ? parts.join(' · ') : '0% Shareholding';
        }
        return capState.shareClass === 'Preference' ? `${a.prefPct}% Preference` : `${a.ordPct}% Ordinary`;
    }

    function getQualifyingAutoControllers(w) {
        const capState = getShareCapitalState(w);
        return (w.data.shareholders || []).filter(sh => {
            const a = calcShareholderAlloc(sh, capState);
            return (capState.ordOn && a.ordPct >= 25) || (capState.prefOn && a.prefPct >= 25) || a.combinedPct >= 25;
        });
    }

    function getControlBasisLabel(basis) {
        switch (basis) {
            case 'indirect_ownership': return 'Holds ≥ 25% indirect shares or voting rights';
            case 'appoint_remove_directors': return 'Right to appoint or remove majority of directors';
            case 'senior_managing_official': return 'Senior Managing Official / Executive Director';
            default: return 'Exercises significant influence or control';
        }
    }

    function isAdditionalControllerValid(ctrl, dirs) {
        if (!ctrl || !ctrl.sourceType) return false;
        if (ctrl.sourceType === 'existing_director') {
            const dir = (dirs || []).find(d => d.id === ctrl.directorId);
            return !!(dir && isRecordComplete(dir, false));
        }
        return isRecordComplete(ctrl.personRecord, false);
    }

    function isNomineeEntryValid(entry, shs) {
        if (!entry || !entry.nomineeShareholderId) return false;
        const found = (shs || []).some(s => s.id === entry.nomineeShareholderId);
        return found && isRecordComplete(entry.nominatorRecord, false);
    }

    // --- Path-based Record Updater (supports directors, shareholders, auth_rep, ubo, nested ubo, nominee, additional_controller) ---
    function resolveTarget(w, pathStr) {
        const parts = pathStr.split(':');
        const root = parts[0];
        if (root === 'dir') {
            const idx = Number(parts[1]);
            return { get: () => w.data.directors[idx], set: (v) => { w.data.directors[idx] = v; } };
        }
        if (root === 'sh') {
            const idx = Number(parts[1]);
            return { get: () => w.data.shareholders[idx], set: (v) => { w.data.shareholders[idx] = v; } };
        }
        if (root === 'rep') {
            const shIdx = Number(parts[1]);
            const repIdx = Number(parts[2]);
            return {
                get: () => getAuthReps(w.data.shareholders[shIdx])[repIdx],
                set: (v) => {
                    const sh = w.data.shareholders[shIdx];
                    const reps = getAuthReps(sh).map((r, i) => i === repIdx ? v : r);
                    sh.authorizedReps = reps;
                    sh.authorizedRep = reps[0];
                }
            };
        }
        if (root === 'ubo') {
            const shIdx = Number(parts[1]);
            const uboIdx = Number(parts[2]);
            return {
                get: () => getUbos(w.data.shareholders[shIdx])[uboIdx],
                set: (v) => {
                    const sh = w.data.shareholders[shIdx];
                    sh.ultimateBeneficialOwners = getUbos(sh).map((u, i) => i === uboIdx ? v : u);
                }
            };
        }
        if (root === 'nubo') {
            const shIdx = Number(parts[1]);
            const uboIdx = Number(parts[2]);
            const subIdx = Number(parts[3]);
            return {
                get: () => {
                    const parent = getUbos(w.data.shareholders[shIdx])[uboIdx];
                    return getUbos(parent)[subIdx];
                },
                set: (v) => {
                    const sh = w.data.shareholders[shIdx];
                    const ubos = getUbos(sh).map((u, i) => {
                        if (i !== uboIdx) return u;
                        const nested = getUbos(u).map((nu, j) => j === subIdx ? v : nu);
                        return { ...u, ultimateBeneficialOwners: nested };
                    });
                    sh.ultimateBeneficialOwners = ubos;
                }
            };
        }
        if (root === 'nom') {
            const nomIdx = Number(parts[1]);
            return {
                get: () => (w.data.nomineeShareholderEntries || [])[nomIdx]?.nominatorRecord,
                set: (v) => {
                    const entries = w.data.nomineeShareholderEntries || [];
                    if (entries[nomIdx]) entries[nomIdx].nominatorRecord = v;
                }
            };
        }
        if (root === 'ctrl') {
            const ctrlIdx = Number(parts[1]);
            return {
                get: () => (w.data.additionalControllers || [])[ctrlIdx]?.personRecord,
                set: (v) => {
                    const ctrls = w.data.additionalControllers || [];
                    if (ctrls[ctrlIdx]) ctrls[ctrlIdx].personRecord = v;
                }
            };
        }
        return null;
    }

    function syncFormattedAddrAndPhone(rec) {
        rec.addr = formatAddress(rec) === '—' ? '' : formatAddress(rec);
        rec.name = rec.fullName !== undefined ? rec.fullName : (rec.name || '');
        rec.idNum = rec.idNumber !== undefined ? rec.idNumber : (rec.idNum || '');
        rec.dob = rec.dateOfBirth !== undefined ? rec.dateOfBirth : (rec.dob || '');
        rec.nation = rec.nationality !== undefined ? rec.nationality : (rec.nation || '');
        if (rec.sharePercentage !== undefined) {
            rec.sharePercent = rec.sharePercentage;
        } else if (rec.sharePercent !== undefined) {
            rec.sharePercentage = rec.sharePercent;
        }
        const cc = rec.phoneCountryCode || '+65';
        const pn = sanitizePhoneDigits(rec.phoneNumber, cc);
        rec.phoneNumber = pn;
        rec.phoneRaw = pn ? `${cc} ${pn}` : '';
        rec.phone = rec.phoneRaw;
        return rec;
    }

    // --- Global Event Handlers Attached to window.kycV2 ---
    window.kycV2 = {
        updateField(pathStr, field, val, shouldRender = false) {
            const w = window.wizard;
            if (!w) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const rec = { ...target.get(), [field]: val };
            if (field === 'nationality') rec._countryEdited = true;
            syncFormattedAddrAndPhone(rec);

            // Handle director isController auto-link with Step 6 Controllers
            if (pathStr.startsWith('dir:') && field === 'isController') {
                if (!Array.isArray(w.data.additionalControllers)) w.data.additionalControllers = [];
                if (val) {
                    const already = w.data.additionalControllers.some(c => c.sourceType === 'existing_director' && c.directorId === rec.id);
                    if (!already) {
                        w.data.additionalControllers.push({
                            id: `add_ctrl_${Date.now()}_${w.data.additionalControllers.length + 1}`,
                            selection: rec.id,
                            sourceType: 'existing_director',
                            directorId: rec.id,
                            controlBasis: 'significant_influence',
                            personRecord: makeAuthRep('ctrl', w.data.additionalControllers.length + 1)
                        });
                        w.data.hasAdditionalControllers = true;
                    }
                } else {
                    w.data.additionalControllers = w.data.additionalControllers.filter(c => !(c.sourceType === 'existing_director' && c.directorId === rec.id));
                    if (w.data.additionalControllers.length === 0) w.data.hasAdditionalControllers = false;
                }
            }

            target.set(rec);
            w.save();
            refreshProgressLiveDom(w);
            if (field === 'addressPostalCode') {
                this.lookupAddressByPostal(pathStr, val);
            }
            if (shouldRender) rerenderWithFocus(w);
        },

        async lookupAddressByPostal(pathStr, postalRaw) {
            const w = window.wizard;
            if (!w) return;
            const postal = String(postalRaw || '').replace(/\s+/g, '').trim();
            if (!/^\d{6}$/.test(postal) && !/^\d{5}$/.test(postal)) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const cur = target.get();
            const ctry = String(cur.addressCountry || '').trim();
            if (/^\d{5}$/.test(postal) && !/united states|^us$|^usa$/i.test(ctry)) return;
            if (/^\d{6}$/.test(postal) && ctry && !/singapore|^sg$/i.test(ctry)) return;

            let result = null;
            if (/^\d{6}$/.test(postal)) {
                try {
                    const reqRes = await fetch(`/api/requirements/public/postal-lookup?postalCode=${encodeURIComponent(postal)}`);
                    if (reqRes.ok) {
                        const d = await reqRes.json();
                        if (d && d.found && d.street) result = { found: true, street: d.street, country: d.country || 'Singapore' };
                    }
                } catch (_) {}
            }
            if (!result) {
                try {
                    const res = await fetch(`/api/utils/postal-lookup?postal=${encodeURIComponent(postal)}&country=${encodeURIComponent(ctry)}`);
                    if (res.ok) {
                        const data = await res.json();
                        if (data && data.found && data.street) result = data;
                    }
                } catch (_) {}
            }

            if (!result && /^\d{6}$/.test(postal)) {
                try {
                    const om = await fetch(`https://www.onemap.gov.sg/api/common/elastic/search?searchVal=${encodeURIComponent(postal)}&returnGeom=N&getAddrDetails=Y`);
                    if (om.ok) {
                        const d = await om.json();
                        const hit = d?.results?.[0];
                        if (hit) {
                            const bld = hit.BUILDING && hit.BUILDING !== 'NIL' ? hit.BUILDING : '';
                            const line = [hit.BLK_NO, hit.ROAD_NAME].filter(Boolean).join(' ') + (bld ? ' ' + bld : '');
                            if (line || hit.ADDRESS) {
                                result = { found: true, street: line || hit.ADDRESS, country: 'Singapore' };
                            }
                        }
                    }
                } catch (_) {}
            }

            if (!result || !result.street) return;
            const latestTarget = resolveTarget(w, pathStr);
            if (!latestTarget || !latestTarget.get()) return;
            const latestRec = { ...latestTarget.get() };
            if (String(latestRec.addressPostalCode || '').replace(/\s+/g, '').trim() !== postal) return;
            latestRec.addressStreet = result.street;
            if (result.country) latestRec.addressCountry = result.country;
            syncFormattedAddrAndPhone(latestRec);
            latestTarget.set(latestRec);
            w.save();

            const escFocus = (k) => (typeof CSS !== 'undefined' && CSS.escape) ? CSS.escape(k) : k.replace(/"/g, '\\"');
            const stEl = document.querySelector(`[data-kyc-focus="${escFocus(pathStr + ':addressStreet')}"]`);
            if (stEl) stEl.value = latestRec.addressStreet;
            const ctEl = document.querySelector(`[data-kyc-focus="${escFocus(pathStr + ':addressCountry')}"]`);
            if (ctEl && result.country) ctEl.value = latestRec.addressCountry;
        },

        updatePhone(pathStr, inputEl, focusKey) {
            const w = window.wizard;
            if (!w || !inputEl) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const existing = target.get();
            const code = existing.phoneCountryCode || '+65';
            const rule = getPhoneRule(code);
            const sanitized = sanitizePhoneDigits(inputEl.value, code);
            if (inputEl.value !== sanitized) {
                inputEl.value = sanitized;
            }
            const rec = { ...existing, phoneNumber: sanitized };
            syncFormattedAddrAndPhone(rec);
            target.set(rec);
            w.save();

            const hint = getPhoneHint(sanitized, rule);
            inputEl.style.borderColor = hint.borderColor || '';
            const hintKey = `${pathStr}:${focusKey}`;
            const escapedHintKey = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(hintKey) : hintKey.replace(/"/g, '\\"');
            const hintEl = document.querySelector(`[data-phone-hint="${escapedHintKey}"]`);
            if (hintEl) {
                hintEl.textContent = hint.text;
                hintEl.style.color = hint.color;
            }
        },

        updatePhoneCountry(pathStr, code) {
            const w = window.wizard;
            if (!w) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const existing = target.get();
            const newCode = code || '+65';
            const trimmed = sanitizePhoneDigits(existing.phoneNumber, newCode);
            const rec = { ...existing, phoneCountryCode: newCode, phoneNumber: trimmed };
            syncFormattedAddrAndPhone(rec);
            target.set(rec);
            w.save();
            rerenderWithFocus(w);
        },

        updateSharePct(pathStr, classField, rawVal, maxAllowedHint, isBlur = false, inputEl = null) {
            const w = window.wizard;
            if (!w) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const shs = w.data.shareholders || [];
            const idxMatch = String(pathStr || '').match(/^sh:(\d+)$/);
            const rowIdx = idxMatch ? Number(idxMatch[1]) : -1;
            const otherSum = rowIdx >= 0
                ? shs.reduce((s, x, k) => k === rowIdx ? s : s + (Number(classField === 'sharePercentage' ? (x.sharePercentage != null ? x.sharePercentage : x.sharePercent) : x.preferenceSharePercentage) || 0), 0)
                : 0;
            const maxAllowed = rowIdx >= 0 ? Math.max(0, round2(100 - otherSum)) : (Number(maxAllowedHint) || 100);

            let raw = String(rawVal ?? '').replace(/[^0-9.]/g, '').replace(/^0+(?=\d)/, '');
            const pts = raw.split('.');
            if (pts.length > 2) raw = pts[0] + '.' + pts.slice(1).join('');
            const num = raw === '' ? 0 : Number(raw);
            const clamped = round2(Math.max(0, Math.min(maxAllowed, Number.isFinite(num) ? num : 0)));
            const rawField = classField + 'Raw';
            const nextRaw = isBlur
                ? undefined
                : (Number.isFinite(num) && num > maxAllowed ? String(clamped) : raw);
            const rec = { ...target.get(), [classField]: clamped, [rawField]: nextRaw };
            if (classField === 'sharePercentage') rec.sharePercent = clamped;
            target.set(rec);
            w.save();
            if (inputEl && !isBlur && inputEl.value !== (nextRaw !== undefined ? nextRaw : '')) {
                inputEl.value = nextRaw;
            }
            if (isBlur && inputEl && nextRaw === undefined) {
                inputEl.value = String(clamped);
            }
            if (refreshShareCapitalLiveDom(w)) return;
            if (isBlur && raw === String(clamped)) return;
            rerenderWithFocus(w);
        },

        copyFromPerson(pathStr, sourceId) {
            const w = window.wizard;
            if (!w) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const rec = target.get();
            if (!sourceId) {
                target.set({ ...rec, sameAsDirectorId: undefined, sameAsSourceName: undefined });
                w.save();
                w.render();
                return;
            }
            const dirs = w.data.directors || [];
            let canonicalId = sourceId;
            let src = dirs.find(d => d.id === sourceId);
            if (!src) {
                for (const sh of (w.data.shareholders || [])) {
                    const rep = getAuthReps(sh).find(r => r.id === sourceId);
                    if (rep) {
                        const matchingDir = dirs.find(d => isSamePersonIdentity(rep, d));
                        if (matchingDir) {
                            src = matchingDir;
                            canonicalId = matchingDir.id;
                        } else {
                            src = rep;
                        }
                        break;
                    }
                }
            }
            if (!src) return;
            const updated = {
                ...rec,
                sameAsDirectorId: canonicalId,
                sameAsSourceName: src.fullName || src.name || slotLabel(src),
                idDocFileName: src.idDocFileName,
                idDocMimeType: src.idDocMimeType,
                idDocPreviewUrl: src.idDocPreviewUrl,
                idDocumentUrl: src.idDocumentUrl,
                idDocDataUrl: undefined,
                idOcrStatus: src.idOcrStatus || 'idle',
                addressDocFileName: src.addressDocFileName,
                addressDocMimeType: src.addressDocMimeType,
                addressDocPreviewUrl: src.addressDocPreviewUrl,
                addressProofUrl: src.addressProofUrl,
                addressDocDataUrl: undefined,
                addressOcrStatus: src.addressOcrStatus || 'idle',
                addressDocumentDate: src.addressDocumentDate,
                addressIssuerName: src.addressIssuerName,
                fullName: src.fullName || src.name || '',
                idType: src.idType || 'NRIC',
                idNumber: src.idNumber || src.idNum || '',
                nationality: src.nationality || '',
                dateOfBirth: src.dateOfBirth || src.dob || '',
                expiryDate: src.expiryDate || '',
                addressStreet: src.addressStreet || '',
                addressUnit: src.addressUnit || '',
                addressPostalCode: src.addressPostalCode || '',
                addressCountry: src.addressCountry || '',
                email: src.email || '',
                phoneCountryCode: src.phoneCountryCode || '+65',
                phoneNumber: src.phoneNumber || ''
            };
            syncFormattedAddrAndPhone(updated);
            target.set(updated);
            w.save();
            w.render();
        },

        toggleExpand(kind, id) {
            const map = kind === 'dir' ? uiState.expandedDirectors :
                kind === 'sh' ? uiState.expandedShareholders :
                kind === 'autoCtrl' ? uiState.expandedAutoControllers :
                uiState.expandedAddControllers;
            map[id] = !map[id];
            if (window.wizard) window.wizard.render();
        },

        editDirectorFromReview(idx) {
            uiState.expandedDirectors[idx] = true;
            if (window.wizard && typeof window.wizard.goToStep2SubStep === 'function') {
                window.wizard.goToStep2SubStep(0);
            }
        },

        editShareholderFromReview(idx) {
            uiState.expandedShareholders[idx] = true;
            if (window.wizard && typeof window.wizard.goToStep2SubStep === 'function') {
                window.wizard.goToStep2SubStep(2);
            }
        },

        toggleStructureEditor() {
            uiState.showStructureEditor = !uiState.showStructureEditor;
            if (window.wizard) window.wizard.render();
        },

        closeContactDetails() {
            uiState.showContactDetailsModal = false;
            if (window.wizard) window.wizard.render();
        },

        async saveContactDetails(event) {
            if (event) event.preventDefault();
            const w = window.wizard;
            if (!w || !w.data) return;
            const titleEl = document.getElementById('kyc-contact-title');
            const firstEl = document.getElementById('kyc-contact-first');
            const lastEl = document.getElementById('kyc-contact-last');
            const emailEl = document.getElementById('kyc-contact-email');
            const phoneEl = document.getElementById('kyc-contact-phone');

            const updatedContact = {
                title: titleEl ? titleEl.value.trim() : (w.data.contact?.title || ''),
                firstName: firstEl ? firstEl.value.trim() : (w.data.contact?.firstName || ''),
                lastName: lastEl ? lastEl.value.trim() : (w.data.contact?.lastName || ''),
                email: emailEl ? emailEl.value.trim() : (w.data.contact?.email || ''),
                phone: phoneEl ? phoneEl.value.trim() : (w.data.contact?.phone || '')
            };
            w.data.contact = updatedContact;
            if (w._portalState) {
                w._portalState.requirements = { ...(w._portalState.requirements || {}), contact: updatedContact };
                try {
                    const token = localStorage.getItem('token');
                    if (token) {
                        await fetch('/api/requirements', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
                            body: JSON.stringify(w._portalState.requirements)
                        });
                    }
                } catch (e) {}
                const fullName = [updatedContact.firstName, updatedContact.lastName].filter(Boolean).join(' ').trim();
                if (fullName && w._portalState.user) {
                    w._portalState.user.name = fullName;
                    if (typeof window.updateClientHeaderUI === 'function') window.updateClientHeaderUI();
                }
            }
            w.save();
            uiState.showContactDetailsModal = false;
            w.render();
        },

        adjustStructure(action) {
            const w = window.wizard;
            if (!w) return;
            const d = w.data;
            if (action === 'add_local_dir') {
                const count = d.directors.filter(x => x.slotType === 'local_director').length + 1;
                d.directors.push({ id: `local_director_${count}`, slotType: 'local_director', slotIndex: count, idType: 'NRIC', idOcrStatus: 'idle', addressOcrStatus: 'idle', fullName: '', idNumber: '', nationality: 'Singaporean', dateOfBirth: '', expiryDate: '', addressStreet: '', addressUnit: '', addressPostalCode: '', addressCountry: 'Singapore', email: '', phoneCountryCode: '+65', phoneNumber: '', isController: false });
            } else if (action === 'rem_local_dir') {
                const idx = [...d.directors].reverse().findIndex(x => x.slotType === 'local_director');
                if (idx >= 0) d.directors.splice(d.directors.length - 1 - idx, 1);
            } else if (action === 'add_foreign_dir') {
                const count = d.directors.filter(x => x.slotType === 'foreign_director').length + 1;
                d.directors.push({ id: `foreign_director_${count}`, slotType: 'foreign_director', slotIndex: count, idType: 'Passport', idOcrStatus: 'idle', addressOcrStatus: 'idle', fullName: '', idNumber: '', nationality: '', dateOfBirth: '', expiryDate: '', addressStreet: '', addressUnit: '', addressPostalCode: '', addressCountry: '', email: '', phoneCountryCode: '+65', phoneNumber: '', isController: false });
            } else if (action === 'rem_foreign_dir') {
                const idx = [...d.directors].reverse().findIndex(x => x.slotType === 'foreign_director');
                if (idx >= 0) d.directors.splice(d.directors.length - 1 - idx, 1);
            } else if (action === 'add_ind_sh') {
                const count = d.shareholders.filter(x => x.slotType !== 'corporate_shareholder').length + 1;
                const shId = `individual_shareholder_${count}`;
                d.shareholders.push({ id: shId, slotType: 'individual_shareholder', type: 'individual', slotIndex: count, idType: 'Passport', idOcrStatus: 'idle', addressOcrStatus: 'idle', fullName: '', idNumber: '', nationality: '', dateOfBirth: '', expiryDate: '', addressStreet: '', addressUnit: '', addressPostalCode: '', addressCountry: '', email: '', phoneCountryCode: '+65', phoneNumber: '', sharePercentage: 0, preferenceSharePercentage: 0 });
            } else if (action === 'rem_ind_sh') {
                if (d.shareholders.length > 1) {
                    const idx = [...d.shareholders].reverse().findIndex(x => x.slotType !== 'corporate_shareholder');
                    if (idx >= 0) d.shareholders.splice(d.shareholders.length - 1 - idx, 1);
                }
            } else if (action === 'add_corp_sh') {
                const count = d.shareholders.filter(x => x.slotType === 'corporate_shareholder').length + 1;
                const shId = `corporate_shareholder_${count}`;
                const rep = makeAuthRep(shId, 1);
                const ubo = makeUbo(shId, 1);
                d.shareholders.push({ id: shId, slotType: 'corporate_shareholder', type: 'corporate', slotIndex: count, idType: 'UEN / Reg No', idOcrStatus: 'idle', addressOcrStatus: 'idle', fullName: '', idNumber: '', nationality: '', dateOfBirth: '', addressStreet: '', addressUnit: '', addressPostalCode: '', addressCountry: '', email: '', phoneCountryCode: '+65', phoneNumber: '', sharePercentage: 0, preferenceSharePercentage: 0, authorizedRep: rep, authorizedReps: [rep], ultimateBeneficialOwners: [ubo] });
            } else if (action === 'rem_corp_sh') {
                if (d.shareholders.length > 1) {
                    const idx = [...d.shareholders].reverse().findIndex(x => x.slotType === 'corporate_shareholder');
                    if (idx >= 0) d.shareholders.splice(d.shareholders.length - 1 - idx, 1);
                }
            } else if (action === 'toggle_nominee_dir') {
                d.needNomineeDirector = !d.needNomineeDirector;
            }
            d._structureEditedInPortal = true;
            const counts = getCounts(w);
            d.localDirectors = counts.localDirs;
            d.foreignDirectors = counts.foreignDirs;
            d.individualShareholders = counts.indShs;
            d.corporateShareholders = counts.corpShs;
            w.save(true);
            w.render();
        },
        handleDocFile(event, pathStr, docKind) {
            const file = event.target.files && event.target.files[0];
            event.target.value = '';
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                this.processDocUpload(pathStr, reader.result, file.type || 'image/png', file.name, docKind, null);
            };
            reader.readAsDataURL(file);
        },

        handleExtraCorpDoc(event, pathStr, docField) {
            const file = event.target.files && event.target.files[0];
            event.target.value = '';
            if (!file) return;
            const mime = file.type || 'application/pdf';
            const reader = new FileReader();
            reader.onload = () => {
                const w = window.wizard;
                const target = resolveTarget(w, pathStr);
                if (!target || !target.get()) return;
                const rec = { ...target.get() };
                const preview = mime.startsWith('image/') ? reader.result : undefined;
                if (docField === 'ma') {
                    rec.maDocFileName = file.name;
                    rec.maDocMimeType = mime;
                    rec.maDocPreviewUrl = preview;
                    rec.maDataUrl = reader.result;
                } else {
                    rec.ownershipChartFileName = file.name;
                    rec.ownershipChartMimeType = mime;
                    rec.ownershipChartPreviewUrl = preview;
                    rec.ownershipChartDataUrl = reader.result;
                }
                target.set(rec);
                w.save();
                w.render();
            };
            reader.readAsDataURL(file);
        },

        useSampleDoc(pathStr, docKind) {
            const w = window.wizard;
            if (!w) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const rec = target.get();
            const isCorp = (rec.slotType === 'corporate_shareholder' || rec.uboEntityKind === 'corporate_entity') && !pathStr.startsWith('rep:') && !pathStr.startsWith('nubo:');
            const isNric = !isCorp && (rec.slotType === 'local_director' || rec.idType === 'NRIC');
            const slotTypeForSample = isCorp ? 'corporate_shareholder' : (rec.slotType || 'local_director');
            const sample = generateSampleDoc(slotTypeForSample, rec.slotIndex || 1, isNric, docKind);
            const targetDocKind = docKind === 'nric_back' ? 'address' : docKind;
            this.processDocUpload(pathStr, sample.dataUrl, sample.mimeType, sample.fileName, targetDocKind, sample.extracted);
        },

        async processDocUpload(pathStr, dataUrl, mimeType, fileName, docKind, sampleExtracted) {
            const w = window.wizard;
            if (!w) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const rec = { ...target.get() };
            const previewUrl = mimeType.startsWith('image/') ? dataUrl : undefined;

            if (docKind === 'identity') {
                rec.idDocFileName = fileName;
                rec.idDocMimeType = mimeType;
                rec.idDocPreviewUrl = previewUrl;
                rec.idDocDataUrl = dataUrl;
                rec.idOcrStatus = 'scanning';
                rec.idOcrError = undefined;
            } else {
                rec.addressDocFileName = fileName;
                rec.addressDocMimeType = mimeType;
                rec.addressDocPreviewUrl = previewUrl;
                rec.addressDocDataUrl = dataUrl;
                rec.addressOcrStatus = 'scanning';
                rec.addressOcrError = undefined;
            }
            target.set(rec);
            w.render();

            let extracted = null;
            let errMsg = '';
            try {
                const isCorp = rec.slotType === 'corporate_shareholder' || rec.uboEntityKind === 'corporate_entity';
                const ocrType = docKind === 'identity'
                    ? (isCorp ? 'bizfile' : (rec.idType === 'NRIC' ? 'nric' : 'passport'))
                    : 'address_proof';
                const base64Only = String(dataUrl).includes(',') ? String(dataUrl).split(',')[1] : dataUrl;
                const res = await fetch('/api/onboarding/ocr-extract', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type: ocrType, fileName, fileData: base64Only, mimeType })
                });
                if (res.ok) {
                    const data = await res.json();
                    if (data && data.ocrAvailable) {
                        const splitAddr = splitAddressFields(data.residentialAddress || data.registeredAddress || '', data.addressCountry || '');
                        if (data.addressStreet) splitAddr.addressStreet = data.addressStreet;
                        if (data.addressUnit) splitAddr.addressUnit = data.addressUnit;
                        if (data.addressPostalCode) splitAddr.addressPostalCode = data.addressPostalCode;
                        if (data.addressCountry) splitAddr.addressCountry = data.addressCountry;
                        extracted = {
                            fullName: data.fullName || data.companyName || '',
                            idType: isCorp ? 'UEN / Reg No' : (ocrType === 'nric' ? 'NRIC' : 'Passport'),
                            idNumber: data.idNumber || data.uen || '',
                            nationality: data.nationality || data.countryOfIncorporation || '',
                            dateOfBirth: data.dateOfBirth || data.dateOfIncorporation || '',
                            expiryDate: data.passportExpiry || '',
                            issuerName: data.issuerName || '',
                            ...splitAddr
                        };
                    } else if (sampleExtracted) {
                        extracted = sampleExtracted;
                    } else {
                        errMsg = data.ocrMessage || 'Enter manually';
                    }
                } else if (sampleExtracted) {
                    extracted = sampleExtracted;
                } else {
                    errMsg = 'OCR unavailable — fill manually';
                }
            } catch (e) {
                if (sampleExtracted) extracted = sampleExtracted;
                else errMsg = 'OCR unavailable — fill manually';
            }

            const targetAfter = resolveTarget(w, pathStr);
            if (!targetAfter || !targetAfter.get()) return;
            const latest = { ...targetAfter.get() };

            if (extracted) {
                if (docKind === 'identity') {
                    latest.idOcrStatus = 'extracted';
                    latest.fullName = extracted.fullName || latest.fullName;
                    if (extracted.idType) latest.idType = extracted.idType;
                    latest.idNumber = extracted.idNumber || latest.idNumber;
                    latest.nationality = extracted.nationality || latest.nationality;
                    latest.dateOfBirth = extracted.dateOfBirth || latest.dateOfBirth;
                    latest.expiryDate = extracted.expiryDate || latest.expiryDate;
                    const isPassportUpload = (extracted.idType || latest.idType) === 'Passport';
                    if (!isPassportUpload && !latest.addressDocFileName) {
                        latest.addressStreet = extracted.addressStreet || latest.addressStreet;
                        latest.addressUnit = extracted.addressUnit || latest.addressUnit;
                        latest.addressPostalCode = extracted.addressPostalCode || latest.addressPostalCode;
                        latest.addressCountry = extracted.addressCountry || latest.addressCountry;
                    }
                } else {
                    latest.addressOcrStatus = 'extracted';
                    if (extracted.addressStreet) {
                        latest.addressStreet = extracted.addressStreet;
                        latest.addressUnit = extracted.addressUnit || '';
                        latest.addressPostalCode = extracted.addressPostalCode || '';
                        latest.addressCountry = extracted.addressCountry || '';
                    }
                    latest.addressIssuerName = extracted.issuerName || latest.addressIssuerName;
                }
            } else {
                if (docKind === 'identity') {
                    latest.idOcrStatus = 'error';
                    latest.idOcrError = errMsg;
                } else {
                    latest.addressOcrStatus = 'error';
                    latest.addressOcrError = errMsg;
                }
            }
            syncFormattedAddrAndPhone(latest);
            targetAfter.set(latest);
            w.save();
            w.render();
        },

        removeDoc(pathStr, docField) {
            const w = window.wizard;
            if (!w) return;
            const target = resolveTarget(w, pathStr);
            if (!target || !target.get()) return;
            const rec = { ...target.get() };
            if (docField === 'identity') {
                rec.idDocFileName = undefined; rec.idDocMimeType = undefined; rec.idDocPreviewUrl = undefined; rec.idDocDataUrl = undefined; rec.idOcrStatus = 'idle'; rec.idOcrError = undefined;
            } else if (docField === 'address') {
                rec.addressDocFileName = undefined; rec.addressDocMimeType = undefined; rec.addressDocPreviewUrl = undefined; rec.addressDocDataUrl = undefined; rec.addressOcrStatus = 'idle'; rec.addressOcrError = undefined;
            } else if (docField === 'ma') {
                rec.maDocFileName = undefined; rec.maDocMimeType = undefined; rec.maDocPreviewUrl = undefined; rec.maDataUrl = undefined;
            } else {
                rec.ownershipChartFileName = undefined; rec.ownershipChartMimeType = undefined; rec.ownershipChartPreviewUrl = undefined; rec.ownershipChartDataUrl = undefined;
            }
            target.set(rec);
            w.save();
            w.render();
        },

        // Corporate Shareholder Sub-entities
        addAuthRep(shIdx) {
            const w = window.wizard;
            const sh = w.data.shareholders[shIdx];
            if (!sh) return;
            const reps = getAuthReps(sh);
            reps.push(makeAuthRep(sh.id, reps.length + 1));
            sh.authorizedReps = reps;
            sh.authorizedRep = reps[0];
            w.save();
            w.render();
        },

        removeAuthRep(shIdx, repIdx) {
            const w = window.wizard;
            const sh = w.data.shareholders[shIdx];
            if (!sh) return;
            const reps = getAuthReps(sh);
            if (reps.length <= 1) return;
            const next = reps.filter((_, i) => i !== repIdx).map((r, i) => ({ ...r, slotIndex: i + 1 }));
            sh.authorizedReps = next;
            sh.authorizedRep = next[0];
            w.save();
            w.render();
        },

        addUbo(shIdx, parentUboIdx = null) {
            const w = window.wizard;
            const sh = w.data.shareholders[shIdx];
            if (!sh) return;
            if (parentUboIdx === null) {
                const ubos = getUbos(sh);
                const sum = ubos.reduce((acc, u) => acc + (Number(u.sharePercentage) || 0), 0);
                const rem = Math.max(0, round2(100 - sum));
                ubos.push(makeUbo(sh.id, ubos.length + 1, { sharePercentage: rem }));
                sh.ultimateBeneficialOwners = ubos;
            } else {
                const ubos = getUbos(sh);
                const parent = ubos[parentUboIdx];
                if (!parent) return;
                const nested = getUbos(parent);
                const sum = nested.reduce((acc, u) => acc + (Number(u.sharePercentage) || 0), 0);
                const rem = Math.max(0, round2(100 - sum));
                nested.push(makeUbo(parent.id, nested.length + 1, { sharePercentage: rem }));
                parent.ultimateBeneficialOwners = nested;
                sh.ultimateBeneficialOwners = ubos;
            }
            w.save();
            w.render();
        },

        removeUbo(shIdx, uboIdx, subUboIdx = null) {
            const w = window.wizard;
            const sh = w.data.shareholders[shIdx];
            if (!sh) return;
            if (subUboIdx === null) {
                const ubos = getUbos(sh);
                if (ubos.length <= 1) return;
                sh.ultimateBeneficialOwners = ubos.filter((_, i) => i !== uboIdx).map((u, i) => ({ ...u, slotIndex: i + 1 }));
            } else {
                const ubos = getUbos(sh);
                const parent = ubos[uboIdx];
                if (!parent) return;
                const nested = getUbos(parent);
                if (nested.length <= 1) return;
                parent.ultimateBeneficialOwners = nested.filter((_, i) => i !== subUboIdx).map((u, i) => ({ ...u, slotIndex: i + 1 }));
                sh.ultimateBeneficialOwners = ubos;
            }
            w.save();
            w.render();
        },

        setUboKind(shIdx, uboIdx, kind) {
            const w = window.wizard;
            const sh = w.data.shareholders[shIdx];
            if (!sh) return;
            const ubos = getUbos(sh);
            const u = ubos[uboIdx];
            if (!u) return;
            if (kind === 'corporate_entity') {
                u.uboEntityKind = 'corporate_entity';
                u.idType = 'UEN / Reg No';
                if (!Array.isArray(u.ultimateBeneficialOwners) || u.ultimateBeneficialOwners.length === 0) {
                    u.ultimateBeneficialOwners = [makeUbo(u.id, 1, { sharePercentage: 100 })];
                }
            } else {
                u.uboEntityKind = 'individual';
                if (u.idType === 'UEN / Reg No') u.idType = 'Passport';
            }
            sh.ultimateBeneficialOwners = ubos;
            w.save();
            w.render();
        },

        // Share Capital
        updateCapital(field, val, isBlur = false) {
            const w = window.wizard;
            if (!w) return;
            const d = w.data;
            if (!d.shareCapital) d.shareCapital = {};
            if (!d.capital) d.capital = {};

            if (field === 'currency') {
                d.shareCapital.currency = val;
                d.capital.currency = val;
            } else if (field === 'shareClass') {
                d.shareCapital.shareClass = val;
                d.capital.shareClass = val;
                d.capital.shareClassMode = val === 'Ordinary & Preference' ? 'both' : (val === 'Preference' ? 'preference' : 'ordinary');
                if (val === 'Preference') {
                    d.shareCapital.totalShares = 0; d.shareCapital.totalAmount = 0;
                } else if (val === 'Ordinary') {
                    d.shareCapital.preferenceShares = 0; d.shareCapital.preferenceAmount = 0;
                }
                if (val === 'Preference' || val === 'Ordinary & Preference') {
                    const shs = d.shareholders || [];
                    shs.forEach(s => {
                        if (s.preferenceSharePercentage == null) s.preferenceSharePercentage = 0;
                    });
                }
            } else if (field === 'totalShares') {
                const raw = String(val ?? '').replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '');
                d.shareCapital.totalSharesRaw = raw === '' && isBlur ? undefined : raw;
                d.shareCapital.totalShares = raw ? Math.max(0, Number(raw)) : 0;
            } else if (field === 'totalAmount') {
                let raw = String(val ?? '').replace(/[^0-9.]/g, '').replace(/^0+(?=\d)/, '');
                const pts = raw.split('.');
                if (pts.length > 2) raw = pts[0] + '.' + pts.slice(1).join('');
                d.shareCapital.totalAmountRaw = raw === '' && isBlur ? undefined : raw;
                d.shareCapital.totalAmount = raw ? Math.max(0, Number(raw)) : 0;
            } else if (field === 'preferenceShares') {
                const raw = String(val ?? '').replace(/[^0-9]/g, '').replace(/^0+(?=\d)/, '');
                d.shareCapital.preferenceSharesRaw = raw === '' && isBlur ? undefined : raw;
                d.shareCapital.preferenceShares = raw ? Math.max(0, Number(raw)) : 0;
            } else if (field === 'preferenceAmount') {
                let raw = String(val ?? '').replace(/[^0-9.]/g, '').replace(/^0+(?=\d)/, '');
                const pts = raw.split('.');
                if (pts.length > 2) raw = pts[0] + '.' + pts.slice(1).join('');
                d.shareCapital.preferenceAmountRaw = raw === '' && isBlur ? undefined : raw;
                d.shareCapital.preferenceAmount = raw ? Math.max(0, Number(raw)) : 0;
            }

            const capState = getShareCapitalState(w);
            d.capital.shares = capState.totalShares;
            d.capital.amount = capState.totalAmount;
            d.capital.isConfirmed = true;
            w.save();
            const isNumField = ['totalShares', 'totalAmount', 'preferenceShares', 'preferenceAmount'].includes(field);
            if (isNumField && refreshShareCapitalLiveDom(w)) return;
            if (isBlur && isNumField) return;
            rerenderWithFocus(w);
        },

        // Nominee Shareholder Entries
        toggleHasNominees(checked) {
            const w = window.wizard;
            if (!w) return;
            w.data.hasNomineeShareholders = !!checked;
            if (checked && (!Array.isArray(w.data.nomineeShareholderEntries) || w.data.nomineeShareholderEntries.length === 0)) {
                w.data.nomineeShareholderEntries = [this._newNomineeEntry(1)];
            }
            w.save();
            w.render();
        },

        _newNomineeEntry(idx) {
            return {
                id: `nominee_entry_${Date.now()}_${idx}`,
                nomineeShareholderId: '',
                nominatorType: 'individual',
                nominatorRecord: makeAuthRep(`nominator_${idx}`, idx, { idType: 'Passport' })
            };
        },

        addNomineeEntry() {
            const w = window.wizard;
            if (!w) return;
            if (!Array.isArray(w.data.nomineeShareholderEntries)) w.data.nomineeShareholderEntries = [];
            w.data.nomineeShareholderEntries.push(this._newNomineeEntry(w.data.nomineeShareholderEntries.length + 1));
            w.data.hasNomineeShareholders = true;
            w.save();
            w.render();
        },

        removeNomineeEntry(idx) {
            const w = window.wizard;
            if (!w) return;
            const list = (w.data.nomineeShareholderEntries || []).filter((_, i) => i !== idx);
            w.data.nomineeShareholderEntries = list;
            if (list.length === 0) w.data.hasNomineeShareholders = false;
            w.save();
            w.render();
        },

        updateNomineeEntry(idx, field, val) {
            const w = window.wizard;
            if (!w) return;
            const entries = w.data.nomineeShareholderEntries || [];
            if (!entries[idx]) return;
            const entry = entries[idx];
            entry[field] = val;
            if (field === 'nominatorType') {
                entry.nominatorRecord = {
                    ...entry.nominatorRecord,
                    slotType: val === 'corporate' ? 'corporate_shareholder' : 'individual_shareholder',
                    idType: val === 'corporate' ? 'UEN / Reg No' : (entry.nominatorRecord.idType === 'UEN / Reg No' ? 'Passport' : entry.nominatorRecord.idType)
                };
            }
            w.save();
            w.render();
        },

        // FYE
        updateFyeIso(iso) {
            const w = window.wizard;
            if (!w) return;
            w.data.financialYearEnd = iso;
            w.data.fyeDate = iso;
            w.save();
            w.render();
        },

        updateFyeYear(yearStr) {
            const w = window.wizard;
            if (!w) return;
            const start = parseStartDate(w.data.submissionDate);
            const opts = getValidFyeOptions(start);
            const cur = opts.find(o => o.isoDate === w.data.financialYearEnd) || opts[0];
            const yrNum = Number(yearStr);
            const inYr = opts.filter(o => o.year === yrNum);
            const match = inYr.find(o => cur && o.monthIndex === cur.monthIndex) || inYr[inYr.length - 1] || opts[0];
            if (match) {
                w.data.financialYearEnd = match.isoDate;
                w.data.fyeDate = match.isoDate;
                w.save();
                w.render();
            }
        },

        // Additional Controllers
        toggleHasAdditionalControllers(yes) {
            const w = window.wizard;
            if (!w) return;
            w.data.hasAdditionalControllers = !!yes;
            if (yes && (!Array.isArray(w.data.additionalControllers) || w.data.additionalControllers.length === 0)) {
                w.data.additionalControllers = [this._newAddCtrl(1)];
            }
            w.save();
            w.render();
        },

        _newAddCtrl(idx) {
            return {
                id: `additional_controller_${Date.now()}_${idx}`,
                selection: '',
                sourceType: '',
                directorId: undefined,
                controlBasis: 'significant_influence',
                personRecord: makeAuthRep(`ctrl_person_${idx}`, idx, { idType: 'Passport' })
            };
        },

        addControllerEntry() {
            const w = window.wizard;
            if (!w) return;
            if (!Array.isArray(w.data.additionalControllers)) w.data.additionalControllers = [];
            w.data.additionalControllers.push(this._newAddCtrl(w.data.additionalControllers.length + 1));
            w.data.hasAdditionalControllers = true;
            w.save();
            w.render();
        },

        removeControllerEntry(idx) {
            const w = window.wizard;
            if (!w) return;
            const list = (w.data.additionalControllers || []).filter((_, i) => i !== idx);
            w.data.additionalControllers = list;
            if (list.length === 0) w.data.hasAdditionalControllers = false;
            w.save();
            w.render();
        },

        updateControllerEntry(idx, field, val) {
            const w = window.wizard;
            if (!w) return;
            const list = w.data.additionalControllers || [];
            if (!list[idx]) return;
            const item = list[idx];
            if (field === 'selection') {
                item.selection = val;
                if (!val) {
                    item.sourceType = '';
                    item.directorId = undefined;
                } else if (val === 'new_person') {
                    item.sourceType = 'new_person';
                    item.directorId = undefined;
                } else {
                    item.sourceType = 'existing_director';
                    item.directorId = val;
                }
            } else {
                item[field] = val;
            }
            w.save();
            w.render();
        },

        jumpToDirector(dirId) {
            const w = window.wizard;
            if (!w) return;
            const idx = (w.data.directors || []).findIndex(d => d.id === dirId);
            if (idx >= 0) uiState.expandedDirectors[idx] = true;
            w.goToStep2SubStep(0);
        },

        // Backup Company Names & Consent
        updateTopField(field, val, shouldRender = false) {
            const w = window.wizard;
            if (!w) return;
            w.data[field] = val;
            w.save();
            if (shouldRender) rerenderWithFocus(w);
        },

        toggleDeclarationConfirm(checked) {
            const w = window.wizard;
            if (!w) return;
            if (!w.data.declaration) w.data.declaration = {};
            w.data.declaration.confirmed = !!checked;
            w.save();
            w.render();
        },

        submitFinalKyc() {
            const w = window.wizard;
            if (!w) return;
            if (typeof w.submitKycOnboarding === 'function') {
                w.submitKycOnboarding();
            } else {
                w.nextStep2SubStep();
            }
        },

        editSubmittedKyc() {
            uiState.submittedView = false;
            if (window.wizard) {
                window.wizard.data.step2SubStepIndex = 6;
                window.wizard.render();
            }
        }
    };

    // --- Sub-steps Metadata ---
    window.getStep2SubStepsV2 = function (w) {
        const { dirs, shs } = getCounts(w);
        const nomEntries = w.data.nomineeShareholderEntries || [];
        const hasNom = !!w.data.hasNomineeShareholders;
        const shIds = new Set(shs.map(s => s.id));
        const activeNoms = hasNom ? Array.from(new Set(nomEntries.map(e => e.nomineeShareholderId).filter(id => id && shIds.has(id)))) : [];
        const autoCtrls = getQualifyingAutoControllers(w);
        const addCtrls = w.data.hasAdditionalControllers ? (w.data.additionalControllers || []) : [];
        const ctrlCount = autoCtrls.length + addCtrls.length;

        return [
            { key: 'director_details', label: `Directors (${dirs.length})`, title: 'Directors Identity & Contact Details' },
            { key: 'share_capital', label: 'Share Capital', title: 'Share Capital Configuration' },
            { key: 'ind_shareholder', label: `Shareholders (${shs.length})`, title: 'Shareholder Identity, Share Allocation & Contact Details' },
            { key: 'rons', label: hasNom && activeNoms.length ? `Nominee (${activeNoms.length})` : 'Nominee', title: 'Nominee Shareholder Declaration' },
            { key: 'fye', label: 'FYE', title: 'Financial Year End (FYE)' },
            { key: 'ubo', label: `Controllers (${ctrlCount})`, title: 'Register of Registrable Controllers' },
            { key: 'final_declaration', label: 'Review', title: 'Review Your Details' }
        ];
    };

    // --- EXACT SCREENSHOT BAR LINE & TOP HEADER ---
    function renderStepperBar(w, substeps, curIdx) {
        const companyName = (w.data.names && w.data.names[0]) ? w.data.names[0] : (w.data.companyName || '—');
        const backLabels = [
            'Back to Contact Details',
            'Back to Directors',
            'Back to Share Capital',
            'Back to Shareholders',
            'Back to Nominee Shareholder',
            'Back to FYE',
            'Back to Controllers'
        ];
        const backText = backLabels[curIdx] || 'Back';

        return `
            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;">
                <button type="button" onclick="wizard.prevStep2SubStep()" style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#64748b;background:none;border:none;padding:4px 8px;border-radius:6px;cursor:pointer;font-family:inherit;" onmouseover="this.style.background='#f1f5f9';this.style.color='#0f172a';" onmouseout="this.style.background='none';this.style.color='#64748b';">
                    <span>←</span>
                    <span>${esc(backText)}</span>
                </button>
                <span style="font-size:12px;font-weight:500;color:#64748b;">
                    Client KYC &amp; Onboarding · <strong style="color:#0f172a;font-weight:700;" class="sc-kyc-mono">${esc(companyName)}</strong>
                </span>
            </div>

            <!-- Screenshot Horizontal Bar Line -->
            <div style="width:100%;max-width:960px;margin:0 auto;padding:10px 8px 16px;overflow-x:auto;">
                <div style="position:relative;display:flex;align-items:flex-start;justify-content:space-between;min-width:640px;">
                    <div style="position:absolute;top:17px;left:5%;right:5%;height:2.5px;background:#2563eb;z-index:0;"></div>
                    ${substeps.map((s, idx) => {
                        const isPast = idx < curIdx;
                        const isActive = idx === curIdx;
                        const circleStyle = isPast
                            ? 'width:34px;height:34px;border-radius:50%;background:#2563eb;border:2px solid #2563eb;color:#ffffff;box-shadow:0 1px 3px rgba(37,99,235,0.25);'
                            : isActive
                            ? 'width:34px;height:34px;border-radius:50%;background:#ffffff;border:2.5px solid #2563eb;box-shadow:0 0 0 6px rgba(219,234,254,0.85);'
                            : 'width:34px;height:34px;border-radius:50%;background:#ffffff;border:1.5px solid #3b82f6;';

                        const innerDot = isPast
                            ? `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`
                            : isActive
                            ? `<span style="width:14px;height:14px;border-radius:50%;background:#2563eb;display:block;"></span>`
                            : `<span style="width:7px;height:7px;border-radius:50%;background:#2563eb;display:block;"></span>`;

                        const labelColor = isActive ? '#2563eb' : (isPast ? '#1e293b' : '#475569');
                        const labelWeight = isActive ? '700' : '500';

                        return `
                            <div style="position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;flex:1;">
                                <button type="button" onclick="wizard.goToStep2SubStep(${idx})" title="Go to ${esc(s.label)}" style="${circleStyle}display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;transition:all 0.15s ease;">
                                    ${innerDot}
                                </button>
                                <span style="margin-top:9px;font-size:12.5px;font-weight:${labelWeight};color:${labelColor};white-space:nowrap;letter-spacing:-0.01em;">${esc(s.label)}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>
        `;
    }

    function renderContactDetailsModal(w) {
        const d = w.data || {};
        const c = d.contact || {};
        const companyName = (d.names && d.names[0]) ? d.names[0] : (d.companyName || '—');
        const primarySsic = [d.primaryActivityCode ? `SSIC ${d.primaryActivityCode}` : '', d.primaryActivity || ''].filter(Boolean).join(' · ') || '—';
        const secondarySsic = [d.secondaryActivityCode ? `SSIC ${d.secondaryActivityCode}` : '', d.secondaryActivity || ''].filter(Boolean).join(' · ');
        return `
            <div style="position:fixed;inset:0;z-index:2200;background:rgba(15,23,42,0.5);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;" onclick="if(event.target===this) kycV2.closeContactDetails();">
                <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;max-width:640px;width:100%;max-height:88vh;overflow-y:auto;box-shadow:0 24px 64px rgba(15,23,42,0.2);">
                    <div style="padding:18px 22px;border-bottom:1px solid #f1f5f9;display:flex;align-items:center;justify-content:space-between;">
                        <div>
                            <h3 style="margin:0;font-size:16px;font-weight:800;color:#0f172a;">Incorporation &amp; Contact Details</h3>
                            <p style="margin:3px 0 0;font-size:12px;color:#64748b;">Review your incorporation summary or update your contact details below.</p>
                        </div>
                        <button type="button" onclick="kycV2.closeContactDetails()" style="width:30px;height:30px;border-radius:8px;border:1px solid #e2e8f0;background:#fff;color:#64748b;font-size:16px;font-weight:700;cursor:pointer;">×</button>
                    </div>
                    <form onsubmit="kycV2.saveContactDetails(event)" style="padding:20px 22px;display:flex;flex-direction:column;gap:16px;">
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px;font-size:12px;">
                            <div>
                                <div style="color:#64748b;font-size:11px;font-weight:600;">Proposed Company Name</div>
                                <div style="color:#0f172a;font-weight:700;margin-top:2px;">${esc(companyName)}</div>
                            </div>
                            <div>
                                <div style="color:#64748b;font-size:11px;font-weight:600;">Entity &amp; Jurisdiction</div>
                                <div style="color:#0f172a;font-weight:700;margin-top:2px;">${esc(d.entityType || 'private_limited')} · ${esc(d.jurisdiction || 'Singapore')}</div>
                            </div>
                            <div>
                                <div style="color:#64748b;font-size:11px;font-weight:600;">Primary Activity</div>
                                <div style="color:#0f172a;font-weight:600;margin-top:2px;">${esc(primarySsic)}</div>
                                ${secondarySsic ? `<div style="color:#64748b;font-size:11px;margin-top:3px;">Secondary: ${esc(secondarySsic)}</div>` : ''}
                            </div>
                            <div>
                                <div style="color:#64748b;font-size:11px;font-weight:600;">Registered Office Address</div>
                                <div style="color:#0f172a;font-weight:600;margin-top:2px;">${esc(d.registeredOfficeAddress || '10 Anson Road, #16-04, International Plaza, Singapore 079903')}</div>
                            </div>
                        </div>

                        <div>
                            <div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:10px;">Applicant / Contact Person</div>
                            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
                                <div>
                                    <label class="sc-kyc-field-label">Title</label>
                                    <select id="kyc-contact-title" class="sc-kyc-input">
                                        ${['Mr', 'Ms', 'Mrs', 'Dr'].map(t => `<option value="${t}" ${c.title === t ? 'selected' : ''}>${t}</option>`).join('')}
                                    </select>
                                </div>
                                <div>
                                    <label class="sc-kyc-field-label">First Name</label>
                                    <input id="kyc-contact-first" type="text" class="sc-kyc-input" value="${esc(c.firstName || '')}" placeholder="First name" required>
                                </div>
                                <div>
                                    <label class="sc-kyc-field-label">Last Name</label>
                                    <input id="kyc-contact-last" type="text" class="sc-kyc-input" value="${esc(c.lastName || '')}" placeholder="Last name">
                                </div>
                                <div>
                                    <label class="sc-kyc-field-label">Email Address</label>
                                    <input id="kyc-contact-email" type="email" class="sc-kyc-input" value="${esc(c.email || '')}" placeholder="name@company.com" required>
                                </div>
                                <div>
                                    <label class="sc-kyc-field-label">Contact Number</label>
                                    <input id="kyc-contact-phone" type="text" class="sc-kyc-input sc-kyc-mono" value="${esc(c.phone || '')}" placeholder="+65 91234567" required>
                                </div>
                            </div>
                        </div>

                        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-top:8px;border-top:1px solid #f1f5f9;">
                            <a href="/incorporate.html" style="font-size:12px;font-weight:700;color:#2563eb;text-decoration:none;">Open Full Incorporation Form →</a>
                            <div style="display:flex;align-items:center;gap:8px;">
                                <button type="button" onclick="kycV2.closeContactDetails()" style="padding:8px 14px;border-radius:8px;border:1px solid #cbd5e1;background:#fff;color:#475569;font-size:12px;font-weight:700;cursor:pointer;">Cancel</button>
                                <button type="submit" style="padding:8px 16px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Save Contact Details</button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        `;
    }

    function renderStructurePill(w) {
        const { localDirs, foreignDirs, indShs, corpShs } = getCounts(w);
        const needNom = !!w.data.needNomineeDirector || localDirs === 0;
        const structParts = [];
        if (localDirs > 0) structParts.push(`<span><strong style="color:#0f172a;">${localDirs}</strong> Local Resident${localDirs === 1 ? '' : 's'}</span>`);
        if (foreignDirs > 0) structParts.push(`<span><strong style="color:#0f172a;">${foreignDirs}</strong> Foreign Resident${foreignDirs === 1 ? '' : 's'}</span>`);
        if (indShs > 0) structParts.push(`<span><strong style="color:#0f172a;">${indShs}</strong> Individual Shareholder${indShs === 1 ? '' : 's'}</span>`);
        if (corpShs > 0) structParts.push(`<span><strong style="color:#0f172a;">${corpShs}</strong> Corporate Shareholder${corpShs === 1 ? '' : 's'}</span>`);
        return `
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:11px 16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;font-size:12px;color:#475569;">
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
                    <strong style="color:#0f172a;font-weight:700;">Selected Company Structure:</strong>
                    ${structParts.join('<span style="color:#cbd5e1;">·</span>')}
                </div>
                <button type="button" onclick="kycV2.toggleStructureEditor()" style="background:none;border:none;color:#2563eb;font-weight:700;font-size:12px;cursor:pointer;font-family:inherit;">
                    ${uiState.showStructureEditor ? 'Done Editing Structure' : 'Edit Structure'}
                </button>
            </div>
            ${uiState.showStructureEditor ? `
                <div class="sc-kyc-card" style="padding:16px;margin-top:8px;background:#ffffff;">
                    <div style="display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;">
                        <div style="display:flex;flex-wrap:wrap;gap:14px;align-items:center;font-size:12px;">
                            <div style="display:flex;align-items:center;gap:6px;">
                                <span style="font-weight:600;">Local Residents:</span>
                                <button type="button" onclick="kycV2.adjustStructure('rem_local_dir')" style="width:24px;height:24px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:700;">-</button>
                                <strong class="sc-kyc-mono">${localDirs}</strong>
                                <button type="button" onclick="kycV2.adjustStructure('add_local_dir')" style="width:24px;height:24px;border-radius:6px;border:1px solid #bfdbfe;background:#eff6ff;color:#2563eb;cursor:pointer;font-weight:700;">+</button>
                            </div>
                            <div style="display:flex;align-items:center;gap:6px;">
                                <span style="font-weight:600;">Foreign Residents:</span>
                                <button type="button" onclick="kycV2.adjustStructure('rem_foreign_dir')" style="width:24px;height:24px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:700;">-</button>
                                <strong class="sc-kyc-mono">${foreignDirs}</strong>
                                <button type="button" onclick="kycV2.adjustStructure('add_foreign_dir')" style="width:24px;height:24px;border-radius:6px;border:1px solid #bfdbfe;background:#eff6ff;color:#2563eb;cursor:pointer;font-weight:700;">+</button>
                            </div>
                            <div style="display:flex;align-items:center;gap:6px;">
                                <span style="font-weight:600;">Ind. Shareholder:</span>
                                <button type="button" onclick="kycV2.adjustStructure('rem_ind_sh')" style="width:24px;height:24px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:700;">-</button>
                                <strong class="sc-kyc-mono">${indShs}</strong>
                                <button type="button" onclick="kycV2.adjustStructure('add_ind_sh')" style="width:24px;height:24px;border-radius:6px;border:1px solid #bfdbfe;background:#eff6ff;color:#2563eb;cursor:pointer;font-weight:700;">+</button>
                            </div>
                            <div style="display:flex;align-items:center;gap:6px;">
                                <span style="font-weight:600;">Corp. Shareholder:</span>
                                <button type="button" onclick="kycV2.adjustStructure('rem_corp_sh')" style="width:24px;height:24px;border-radius:6px;border:1px solid #cbd5e1;background:#fff;cursor:pointer;font-weight:700;">-</button>
                                <strong class="sc-kyc-mono">${corpShs}</strong>
                                <button type="button" onclick="kycV2.adjustStructure('add_corp_sh')" style="width:24px;height:24px;border-radius:6px;border:1px solid #bfdbfe;background:#eff6ff;color:#2563eb;cursor:pointer;font-weight:700;">+</button>
                            </div>
                        </div>
                        ${!w.isPortalAdapter ? `
                        <label style="display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:#334155;cursor:pointer;">
                            <input type="checkbox" ${needNom ? 'checked' : ''} onchange="kycV2.adjustStructure('toggle_nominee_dir')" style="accent-color:#2563eb;">
                            <span>Include Nominee Resident Director</span>
                        </label>
                        ` : ''}
                    </div>
                </div>
            ` : ''}
        `;
    }

    // --- Reusable Inline Document Upload Cell (for table cells) ---
    function renderCompactDocUploader(pathStr, rec, isCorp, isNric) {
        const idTip = isCorp
            ? 'Certificate of Incorporation (COI), ACRA BizFile, or business profile.'
            : isNric
            ? 'Front side of Singapore NRIC (PNG, JPG, or PDF).'
            : 'Valid passport bio-data page or national ID (PNG, JPG, or PDF).';
        const addrTip = isCorp
            ? 'Utility bill, bank statement, or official registered office proof (dated within 3 months).'
            : isNric
            ? 'NRIC back side, or utility bill, bank statement, or mobile bill (dated within 3 months).'
            : 'Utility bill, bank statement, or mobile bill dated within the last 3 months.';

        const safePathId = pathStr.replace(/[^a-zA-Z0-9_-]/g, '_');

        if (!isCorp && rec.sameAsDirectorId) {
            const linkedDocs = [rec.idDocFileName, rec.addressDocFileName].filter(Boolean);
            return `
                <div style="border:1px solid #bbf7d0;background:#f0fdf4;border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:6px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
                        <span style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;color:#166534;">${SVG.checkCircle}<span>Same As: ${esc(rec.sameAsSourceName || 'Linked Director')}</span></span>
                        <button type="button" onclick="kycV2.copyFromPerson('${pathStr}', '')" style="background:none;border:none;color:#2563eb;font-size:11px;font-weight:600;cursor:pointer;padding:0;font-family:inherit;">Unlink</button>
                    </div>
                    <div style="font-size:11px;color:#15803d;line-height:1.4;">
                        Reusing existing uploaded documents${linkedDocs.length ? ` (${esc(linkedDocs.join(', '))})` : ''} — no duplicate upload required.
                    </div>
                </div>
            `;
        }

        const idBox = !rec.idDocFileName && rec.idOcrStatus !== 'scanning' ? `
            <div>
                <input type="file" id="f_id_${safePathId}" accept="image/*,application/pdf" style="display:none;" onchange="kycV2.handleDocFile(event, '${pathStr}', 'identity')">
                <button type="button" onclick="document.getElementById('f_id_${safePathId}').click()" style="width:100%;padding:9px 10px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;display:flex;align-items:center;gap:7px;cursor:pointer;font-size:12px;font-weight:600;color:#1e293b;font-family:inherit;text-align:left;" onmouseover="this.style.borderColor='#3b82f6';this.style.background='#eff6ff';" onmouseout="this.style.borderColor='#cbd5e1';this.style.background='#f8fafc';">
                    ${SVG.upload}
                    <span style="white-space:normal;line-height:1.3;">${isCorp ? 'Upload COI / BizFile' : (isNric ? 'Upload NRIC Front' : 'Upload Passport')}</span>
                </button>
            </div>
        ` : `
            <div style="border:1px solid #e2e8f0;border-radius:8px;background:#ffffff;padding:8px 10px;">
                <input type="file" id="f_id_rep_${safePathId}" accept="image/*,application/pdf" style="display:none;" onchange="kycV2.handleDocFile(event, '${pathStr}', 'identity')">
                <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                    ${rec.idDocPreviewUrl
                        ? `<img src="${esc(rec.idDocPreviewUrl)}" alt="ID" style="width:32px;height:24px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;flex-shrink:0;">`
                        : `<div style="width:32px;height:24px;border-radius:4px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:center;color:#64748b;flex-shrink:0;">${SVG.doc}</div>`}
                    <div style="min-width:0;flex:1;">
                        <div style="font-size:11px;font-weight:600;color:#0f172a;white-space:normal;overflow-wrap:anywhere;word-break:break-word;line-height:1.35;" title="${esc(rec.idDocFileName)}">${esc(rec.idDocFileName || (isCorp ? 'COI / BizFile' : (isNric ? 'ID Document' : 'Passport')))}</div>
                        ${rec.idOcrStatus === 'scanning' ? `<div style="font-size:10px;color:#2563eb;font-weight:600;display:flex;align-items:center;gap:4px;margin-top:2px;">${SVG.spin}<span>Scanning OCR...</span></div>` : ''}
                        ${rec.idOcrStatus === 'extracted' ? `<div style="font-size:10px;color:#047857;font-weight:600;display:flex;align-items:center;gap:4px;margin-top:2px;">${SVG.checkCircle}<span>OCR captured</span></div>` : ''}
                        ${rec.idOcrStatus === 'error' ? `<div style="font-size:10px;color:#b45309;font-weight:600;display:flex;align-items:center;gap:4px;margin-top:2px;" title="${esc(rec.idOcrError)}">${SVG.warn}<span>Fill manually</span></div>` : ''}
                    </div>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;padding-top:5px;border-top:1px solid #f1f5f9;">
                    <button type="button" onclick="document.getElementById('f_id_rep_${safePathId}').click()" style="background:none;border:none;color:#2563eb;font-size:11px;font-weight:600;cursor:pointer;padding:0;font-family:inherit;">Replace</button>
                    <button type="button" onclick="kycV2.removeDoc('${pathStr}', 'identity')" style="background:none;border:none;color:#94a3b8;font-size:11px;font-weight:500;cursor:pointer;padding:0;display:inline-flex;align-items:center;gap:3px;font-family:inherit;" onmouseover="this.style.color='#e11d48'" onmouseout="this.style.color='#94a3b8'">${SVG.trash}<span>Remove</span></button>
                </div>
            </div>
        `;

        const addrBox = !rec.addressDocFileName && rec.addressOcrStatus !== 'scanning' ? `
            <div>
                <input type="file" id="f_addr_${safePathId}" accept="image/*,application/pdf" style="display:none;" onchange="kycV2.handleDocFile(event, '${pathStr}', 'address')">
                <button type="button" onclick="document.getElementById('f_addr_${safePathId}').click()" style="width:100%;padding:9px 10px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;display:flex;align-items:center;gap:7px;cursor:pointer;font-size:12px;font-weight:600;color:#1e293b;font-family:inherit;text-align:left;" onmouseover="this.style.borderColor='#3b82f6';this.style.background='#eff6ff';" onmouseout="this.style.borderColor='#cbd5e1';this.style.background='#f8fafc';">
                    ${SVG.upload}
                    <span style="white-space:normal;line-height:1.3;">${isCorp ? 'Upload Address Proof' : (isNric ? 'Upload NRIC Back / Bill' : 'Upload Address Proof')}</span>
                </button>
            </div>
        ` : `
            <div style="border:1px solid #e2e8f0;border-radius:8px;background:#ffffff;padding:8px 10px;">
                <input type="file" id="f_addr_rep_${safePathId}" accept="image/*,application/pdf" style="display:none;" onchange="kycV2.handleDocFile(event, '${pathStr}', 'address')">
                <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                    ${rec.addressDocPreviewUrl
                        ? `<img src="${esc(rec.addressDocPreviewUrl)}" alt="Address" style="width:32px;height:24px;object-fit:cover;border-radius:4px;border:1px solid #e2e8f0;flex-shrink:0;">`
                        : `<div style="width:32px;height:24px;border-radius:4px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:center;color:#64748b;flex-shrink:0;">${SVG.doc}</div>`}
                    <div style="min-width:0;flex:1;">
                        <div style="font-size:11px;font-weight:600;color:#0f172a;white-space:normal;overflow-wrap:anywhere;word-break:break-word;line-height:1.35;" title="${esc(rec.addressDocFileName)}">${esc(rec.addressDocFileName || 'Address Proof')}</div>
                        ${rec.addressOcrStatus === 'scanning' ? `<div style="font-size:10px;color:#2563eb;font-weight:600;display:flex;align-items:center;gap:4px;margin-top:2px;">${SVG.spin}<span>Extracting...</span></div>` : ''}
                        ${rec.addressOcrStatus === 'extracted' ? `<div style="font-size:10px;color:#047857;font-weight:600;display:flex;align-items:center;gap:4px;margin-top:2px;">${SVG.checkCircle}<span>OCR captured</span></div>` : ''}
                        ${rec.addressOcrStatus === 'error' ? `<div style="font-size:10px;color:#b45309;font-weight:600;display:flex;align-items:center;gap:4px;margin-top:2px;" title="${esc(rec.addressOcrError)}">${SVG.warn}<span>Enter manually</span></div>` : ''}
                    </div>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;margin-top:6px;padding-top:5px;border-top:1px solid #f1f5f9;">
                    <button type="button" onclick="document.getElementById('f_addr_rep_${safePathId}').click()" style="background:none;border:none;color:#2563eb;font-size:11px;font-weight:600;cursor:pointer;padding:0;font-family:inherit;">Replace</button>
                    <button type="button" onclick="kycV2.removeDoc('${pathStr}', 'address')" style="background:none;border:none;color:#94a3b8;font-size:11px;font-weight:500;cursor:pointer;padding:0;display:inline-flex;align-items:center;gap:3px;font-family:inherit;" onmouseover="this.style.color='#e11d48'" onmouseout="this.style.color='#94a3b8'">${SVG.trash}<span>Remove</span></button>
                </div>
            </div>
        `;

        const corpExtra = isCorp ? `
            <div style="min-width:0;">
                ${renderDocHeaderWithTooltip('M&A / Constitution', 'Memorandum & Articles of Association (M&A) or Company Constitution.', 'left')}
                <input type="file" id="f_ma_${safePathId}" accept="image/*,application/pdf,.doc,.docx" style="display:none;" onchange="kycV2.handleExtraCorpDoc(event, '${pathStr}', 'ma')">
                ${!rec.maDocFileName ? `
                    <button type="button" onclick="document.getElementById('f_ma_${safePathId}').click()" style="width:100%;padding:8px 10px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;display:flex;align-items:center;gap:7px;cursor:pointer;font-size:12px;font-weight:600;color:#334155;font-family:inherit;" onmouseover="this.style.borderColor='#3b82f6';this.style.background='#eff6ff';" onmouseout="this.style.borderColor='#cbd5e1';this.style.background='#f8fafc';">
                        ${SVG.upload}<span>Upload M&amp;A</span>
                    </button>
                ` : `
                    <div style="border:1px solid #e2e8f0;border-radius:8px;background:#fff;padding:7px 9px;">
                        <div style="display:flex;align-items:center;gap:6px;min-width:0;">${SVG.checkCircle}<span style="font-size:11px;font-weight:600;color:#0f172a;white-space:normal;overflow-wrap:anywhere;word-break:break-word;line-height:1.35;">${esc(rec.maDocFileName)}</span></div>
                        <div style="display:flex;justify-content:space-between;margin-top:5px;padding-top:4px;border-top:1px solid #f1f5f9;">
                            <button type="button" onclick="document.getElementById('f_ma_${safePathId}').click()" style="background:none;border:none;color:#2563eb;font-size:11px;font-weight:600;cursor:pointer;padding:0;font-family:inherit;">Replace</button>
                            <button type="button" onclick="kycV2.removeDoc('${pathStr}', 'ma')" style="background:none;border:none;color:#94a3b8;font-size:11px;cursor:pointer;padding:0;font-family:inherit;">Remove</button>
                        </div>
                    </div>
                `}
            </div>
            <div style="min-width:0;">
                ${renderDocHeaderWithTooltip('Ownership Chart', 'Group ownership chart showing natural person UBOs.', 'right')}
                <input type="file" id="f_chart_${safePathId}" accept="image/*,application/pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx" style="display:none;" onchange="kycV2.handleExtraCorpDoc(event, '${pathStr}', 'ownership_chart')">
                ${!rec.ownershipChartFileName ? `
                    <button type="button" onclick="document.getElementById('f_chart_${safePathId}').click()" style="width:100%;padding:8px 10px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:8px;display:flex;align-items:center;gap:7px;cursor:pointer;font-size:12px;font-weight:600;color:#334155;font-family:inherit;" onmouseover="this.style.borderColor='#3b82f6';this.style.background='#eff6ff';" onmouseout="this.style.borderColor='#cbd5e1';this.style.background='#f8fafc';">
                        ${SVG.upload}<span>Upload Chart</span>
                    </button>
                ` : `
                    <div style="border:1px solid #e2e8f0;border-radius:8px;background:#fff;padding:7px 9px;">
                        <div style="display:flex;align-items:center;gap:6px;min-width:0;">${SVG.checkCircle}<span style="font-size:11px;font-weight:600;color:#0f172a;white-space:normal;overflow-wrap:anywhere;word-break:break-word;line-height:1.35;">${esc(rec.ownershipChartFileName)}</span></div>
                        <div style="display:flex;justify-content:space-between;margin-top:5px;padding-top:4px;border-top:1px solid #f1f5f9;">
                            <button type="button" onclick="document.getElementById('f_chart_${safePathId}').click()" style="background:none;border:none;color:#2563eb;font-size:11px;font-weight:600;cursor:pointer;padding:0;font-family:inherit;">Replace</button>
                            <button type="button" onclick="kycV2.removeDoc('${pathStr}', 'ownership_chart')" style="background:none;border:none;color:#94a3b8;font-size:11px;cursor:pointer;padding:0;font-family:inherit;">Remove</button>
                        </div>
                    </div>
                `}
            </div>
        ` : '';

        return `
            <div class="sc-kyc-grid-2" style="gap:10px;">
                <div style="min-width:0;">
                    ${renderDocHeaderWithTooltip(isCorp ? 'COI / BizFile' : (isNric ? 'NRIC / ID Document' : 'Passport'), idTip, 'left')}
                    ${idBox}
                </div>
                <div style="min-width:0;">
                    ${renderDocHeaderWithTooltip(isCorp ? 'Registered Address' : 'Address Proof', addrTip, 'right')}
                    ${addrBox}
                </div>
                ${corpExtra}
            </div>
        `;
    }

    // --- Full Inline KYC Editor Component (matches Ht in AI Studio Client KYC) ---
    function renderFullRecordEditor(w, pathStr, rec, opts = {}) {
        const {
            isShareholder = false,
            isCorporateShareholder = false,
            isCorporateEntityUbo = false,
            isAuthorizedRep = false,
            isUbo = false,
            uboDepth = 0,
            hideDocumentUploads = false,
            shareClassMode = 'Ordinary',
            maxOrdinaryPct = 100,
            maxPreferencePct = 100,
            showDirectorControllerToggle = false,
            shIdx = null,
            uboIdx = null
        } = opts;

        const isCorp = isCorporateShareholder || isCorporateEntityUbo;
        const isLocal = !isCorp && (rec.slotType === 'local_director' || rec.idType === 'NRIC');
        const dirs = w.data.directors || [];

        let docsSectionHtml = '';
        if (!hideDocumentUploads) {
            docsSectionHtml = `
                <div style="padding-bottom:18px;margin-bottom:18px;border-bottom:1px solid #f1f5f9;">
                    ${renderCompactDocUploader(pathStr, rec, isCorp, isLocal)}
                </div>
            `;
        }

        // 1. Identity / Corporate Entity Details
        const identityHtml = `
            <div style="padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid #f1f5f9;">
                <h4 style="margin:0 0 4px;font-size:13.5px;font-weight:700;color:#0f172a;">${isCorp ? '1. Corporate Entity Details' : '1. Identity Details'}</h4>
                <p style="margin:0 0 14px;font-size:12px;color:#64748b;">${isCorp ? 'Review OCR-extracted corporate entity details from the uploaded COI / BizFile or enter them manually below.' : 'Review OCR-extracted identity details from the uploaded ID document or enter them manually below.'}</p>
                <div class="sc-kyc-grid-2">
                    <div style="grid-column:1 / -1;">
                        <label class="sc-kyc-label">${isCorp ? 'Registered Legal Entity Name' : 'Full Legal Name (as on ID / Passport)'}</label>
                        <input type="text" class="sc-kyc-input" data-kyc-focus="${pathStr}:fullName" value="${esc(rec.fullName || '')}" placeholder="${isCorp ? 'e.g. Apex Venture Holdings Pte. Ltd.' : 'e.g. Tan Wei Ming'}" oninput="kycV2.updateField('${pathStr}', 'fullName', this.value, false)">
                    </div>
                    <div>
                        <label class="sc-kyc-label">${isCorp ? 'Registration Type & Number / UEN' : 'ID Type & Number'}</label>
                        <div style="display:flex;gap:8px;align-items:stretch;">
                            ${isCorp ? `<span style="padding:9px 12px;font-size:12px;font-weight:600;border:1px solid #cbd5e1;border-radius:9px;background:#f8fafc;color:#334155;white-space:nowrap;flex-shrink:0;">UEN / Reg</span>` : `
                                <select class="sc-kyc-select" style="width:max-content;min-width:128px;flex-shrink:0;padding:9px 12px;background:#f8fafc;font-weight:600;" onchange="kycV2.updateField('${pathStr}', 'idType', this.value, true)">
                                    <option value="NRIC" ${rec.idType === 'NRIC' ? 'selected' : ''}>NRIC</option>
                                    <option value="FIN" ${rec.idType === 'FIN' ? 'selected' : ''}>FIN</option>
                                    <option value="Passport" ${(!rec.idType || rec.idType === 'Passport') ? 'selected' : ''}>Passport</option>
                                </select>
                            `}
                            <input type="text" class="sc-kyc-input sc-kyc-mono" style="flex:1;min-width:0;" data-kyc-focus="${pathStr}:idNumber" value="${esc(rec.idNumber || '')}" placeholder="${isCorp ? '201934812K' : (isLocal ? 'S8824192D' : 'P69482014')}" oninput="kycV2.updateField('${pathStr}', 'idNumber', this.value.toUpperCase(), false)">
                        </div>
                    </div>
                    <div>
                        <label class="sc-kyc-label">${isCorp ? 'Country / Jurisdiction of Incorporation' : 'Nationality'}</label>
                        <input type="text" class="sc-kyc-input" data-kyc-focus="${pathStr}:nationality" value="${esc(rec.nationality || '')}" placeholder="${isLocal ? 'Singaporean' : (isCorp ? 'e.g. Singapore / United States' : 'United States')}" oninput="kycV2.updateField('${pathStr}', 'nationality', this.value, false)">
                    </div>
                    <div>
                        <label class="sc-kyc-label">${isCorp ? 'Date of Incorporation' : 'Date of Birth'}</label>
                        <input type="date" class="sc-kyc-input sc-kyc-mono" value="${esc(rec.dateOfBirth || '')}" onchange="kycV2.updateField('${pathStr}', 'dateOfBirth', this.value, false)">
                    </div>
                    ${!isCorp ? `
                        <div>
                            <label class="sc-kyc-label">Passport / ID Expiry Date ${isLocal ? '<span style="font-weight:400;color:#94a3b8;">(optional for NRIC)</span>' : ''}</label>
                            <input type="date" class="sc-kyc-input sc-kyc-mono" value="${esc(rec.expiryDate || '')}" onchange="kycV2.updateField('${pathStr}', 'expiryDate', this.value, false)">
                        </div>
                    ` : ''}
                </div>
            </div>
        `;

        // 2. Structured 4-Field Address
        const addressHtml = `
            <div style="padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid #f1f5f9;">
                <h4 style="margin:0 0 12px;font-size:13.5px;font-weight:700;color:#0f172a;">${isCorp ? '2. Registered Office Address' : '2. Residential Address'}</h4>
                <div class="sc-kyc-grid-2">
                    <div style="grid-column:1 / -1;">
                        <label class="sc-kyc-label">Address line 1</label>
                        <input type="text" class="sc-kyc-input" data-kyc-focus="${pathStr}:addressStreet" value="${esc(rec.addressStreet || '')}" placeholder="${isLocal || isCorp ? '128 Tanjong Pagar Road' : '742 Market Street'}" oninput="kycV2.updateField('${pathStr}', 'addressStreet', this.value, false)">
                    </div>
                    <div style="grid-column:1 / -1;">
                        <label class="sc-kyc-label">Address line 2</label>
                        <input type="text" class="sc-kyc-input" data-kyc-focus="${pathStr}:addressUnit" value="${esc(rec.addressUnit || '')}" placeholder="#08-14, Apartment / Suite / Building" oninput="kycV2.updateField('${pathStr}', 'addressUnit', this.value, false)">
                    </div>
                    <div>
                        <label class="sc-kyc-label">Postal / Zip code</label>
                        <input type="text" class="sc-kyc-input sc-kyc-mono" data-kyc-focus="${pathStr}:addressPostalCode" value="${esc(rec.addressPostalCode || '')}" placeholder="${isLocal || isCorp ? '088535' : '94102'}" oninput="kycV2.updateField('${pathStr}', 'addressPostalCode', this.value, false)">
                        <div style="font-size:10.5px;color:#64748b;margin-top:3px;">Enter postal code to auto-fill address (editable)</div>
                    </div>
                    <div>
                        <label class="sc-kyc-label">Country</label>
                        <input type="text" class="sc-kyc-input" data-kyc-focus="${pathStr}:addressCountry" value="${esc(rec.addressCountry || '')}" placeholder="${isLocal ? 'Singapore' : (isCorp ? 'e.g. Singapore / United States' : 'United States')}" oninput="kycV2.updateField('${pathStr}', 'addressCountry', this.value, false)">
                    </div>
                </div>
            </div>
        `;

        // 3. Authorized Reps (for Corporate Shareholder) OR Email & Contact (for Individuals)
        let section3Html = '';
        if (!isCorporateEntityUbo) {
            if (isCorporateShareholder && shIdx !== null) {
                const reps = getAuthReps(rec);
                section3Html = `
                    <div style="padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid #f1f5f9;">
                        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
                            <div>
                                <h4 style="margin:0;font-size:13.5px;font-weight:700;color:#0f172a;">3. Authorized Representative${reps.length > 1 ? 's' : ''} Contact &amp; KYC Details</h4>
                                <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Provide identity document, proof of residential address (with OCR), and contact details for each authorized representative.</p>
                            </div>
                            <button type="button" onclick="kycV2.addAuthRep(${shIdx})" style="display:inline-flex;align-items:center;gap:5px;padding:7px 12px;font-size:12px;font-weight:600;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;cursor:pointer;font-family:inherit;">
                                ${SVG.plus}<span>Add Authorized Representative</span>
                            </button>
                        </div>
                        <div style="display:flex;flex-direction:column;gap:14px;">
                            ${reps.map((rep, rIdx) => {
                                const repComplete = isRecordComplete(rep, false);
                                const repPath = `rep:${shIdx}:${rIdx}`;
                                return `
                                    <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:16px;">
                                        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid #e2e8f0;">
                                            <div style="display:flex;align-items:center;gap:8px;">
                                                <span style="width:24px;height:24px;border-radius:50%;background:#dbeafe;color:#1d4ed8;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;">${rIdx + 1}</span>
                                                <span style="font-size:13px;font-weight:700;color:#0f172a;">Authorized Representative ${rIdx + 1}${rep.fullName ? ' — ' + esc(rep.fullName) : ''}</span>
                                                ${repComplete ? SVG.checkCircle : ''}
                                            </div>
                                            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                                                ${dirs.length ? `
                                                    <select class="sc-kyc-select" style="width:auto;font-size:11.5px;padding:6px 10px;" onchange="kycV2.copyFromPerson('${repPath}', this.value)">
                                                        <option value="">Same As (Select Director)...</option>
                                                        ${buildSameAsOptionsHtml(dirs, [], rep.sameAsDirectorId, { includeReps: false, compact: false })}
                                                    </select>
                                                ` : ''}
                                                ${reps.length > 1 ? `<button type="button" onclick="kycV2.removeAuthRep(${shIdx}, ${rIdx})" style="display:inline-flex;align-items:center;gap:4px;padding:5px 10px;font-size:11.5px;font-weight:600;color:#e11d48;background:#fff1f2;border:1px solid #fecdd3;border-radius:7px;cursor:pointer;font-family:inherit;">${SVG.trash}<span>Remove</span></button>` : ''}
                                            </div>
                                        </div>
                                        ${renderFullRecordEditor(w, repPath, rep, { isAuthorizedRep: true, hideDocumentUploads: false })}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    </div>
                `;
            } else {
                section3Html = `
                    <div style="${(isShareholder || isUbo) ? 'padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid #f1f5f9;' : ''}">
                        <h4 style="margin:0 0 4px;font-size:13.5px;font-weight:700;color:#0f172a;">3. Email &amp; Contact Information</h4>
                        <p style="margin:0 0 12px;font-size:12px;color:#64748b;">Required by ACRA BizFile+ for digital officer consent endorsement and statutory notices.</p>
                        <div class="sc-kyc-grid-2">
                            <div>
                                <label class="sc-kyc-label">Email address</label>
                                <input type="email" class="sc-kyc-input" data-kyc-focus="${pathStr}:email" value="${esc(rec.email || '')}" placeholder="name@company.com" oninput="kycV2.updateField('${pathStr}', 'email', this.value, false)">
                            </div>
                            <div>
                                <label class="sc-kyc-label">Contact number</label>
                                ${renderPhoneInputHtml(pathStr, rec, 'phoneNumber', false)}
                            </div>
                        </div>
                    </div>
                `;
            }
        }

        // 4. UBOs section (for Corporate Shareholder or Corporate Holding UBO)
        let uboSectionHtml = '';
        if ((isCorporateShareholder || isCorporateEntityUbo) && shIdx !== null) {
            const ubos = getUbos(rec);
            const totalUboPct = round2(ubos.reduce((s, u) => s + (Number(u.sharePercentage) || 0), 0));
            const reps = isCorporateShareholder ? getAuthReps(rec) : [];
            const isListed = isCorporateEntityUbo && !!rec.isPubliclyListed;

            uboSectionHtml = `
                <div style="padding-bottom:20px;margin-bottom:20px;border-bottom:1px solid #f1f5f9;">
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;">
                        <div>
                            <h4 style="margin:0;font-size:13.5px;font-weight:700;color:#0f172a;">
                                ${isCorporateEntityUbo ? `3. Ultimate Natural Person${ubos.length > 1 ? 's' : ''} Behind This Corporate Entity` : `4. Ultimate Beneficial Owner${ubos.length > 1 ? 's' : ''} (UBO) &amp; Ownership Control %`}
                            </h4>
                            <p style="margin:2px 0 0;font-size:12px;color:#64748b;line-height:1.45;">
                                ${isCorporateEntityUbo
                                    ? 'Trace through this corporate holding entity to the ultimate natural person(s) owning/controlling 25% or more (unless publicly listed).'
                                    : 'Identify every Ultimate Beneficial Owner holding 25% or more ownership/voting rights or exercising ultimate effective control.'}
                            </p>
                        </div>
                        ${!isListed ? `
                            <div style="display:flex;align-items:center;gap:10px;">
                                <span style="font-size:12px;font-weight:700;color:${totalUboPct > 0 && totalUboPct <= 100 ? '#047857' : '#b45309'};" class="sc-kyc-mono">Total UBO Control: ${totalUboPct}% / 100%</span>
                                <button type="button" onclick="kycV2.addUbo(${shIdx}, ${isCorporateEntityUbo ? uboIdx : 'null'})" style="display:inline-flex;align-items:center;gap:5px;padding:7px 12px;font-size:12px;font-weight:600;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;cursor:pointer;font-family:inherit;">
                                    ${SVG.plus}<span>${isCorporateEntityUbo ? 'Add Natural Person UBO' : 'Add Ultimate Beneficial Owner'}</span>
                                </button>
                            </div>
                        ` : ''}
                    </div>

                    ${isCorporateEntityUbo ? `
                        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:14px;margin-bottom:14px;">
                            <label style="display:flex;align-items:flex-start;gap:10px;cursor:pointer;">
                                <input type="checkbox" ${rec.isPubliclyListed ? 'checked' : ''} onchange="kycV2.updateField('${pathStr}', 'isPubliclyListed', this.checked, true)" style="margin-top:2px;accent-color:#2563eb;">
                                <span style="font-size:12px;color:#1e293b;line-height:1.5;">
                                    <strong style="color:#0f172a;">Publicly Listed / Government-Owned Entity Exemption:</strong>
                                    Check this if this corporate holding entity is listed on a recognised stock exchange (e.g. SGX, NYSE, NASDAQ, LSE) or wholly government-owned, so look-through to individual natural persons is not required.
                                </span>
                            </label>
                            ${rec.isPubliclyListed ? `
                                <div style="margin-top:10px;">
                                    <label class="sc-kyc-label">Stock Exchange &amp; Ticker / Exempt Authority Details</label>
                                    <input type="text" class="sc-kyc-input" data-kyc-focus="${pathStr}:listedExchangeDetails" value="${esc(rec.listedExchangeDetails || '')}" placeholder="e.g. SGX: D05 · Publicly Listed Company" oninput="kycV2.updateField('${pathStr}', 'listedExchangeDetails', this.value, false)">
                                </div>
                            ` : ''}
                        </div>
                    ` : ''}

                    ${!isListed ? `
                        <div style="display:flex;flex-direction:column;gap:14px;">
                            ${ubos.map((u, uIdx2) => {
                                const otherSum = ubos.reduce((s, item, k) => k === uIdx2 ? s : s + (Number(item.sharePercentage) || 0), 0);
                                const maxAllowed = Math.max(0, round2(100 - otherSum));
                                const uOk = isUboValid(u);
                                const uIsCorp = u.uboEntityKind === 'corporate_entity';
                                const uPath = isCorporateEntityUbo ? `nubo:${shIdx}:${uboIdx}:${uIdx2}` : `ubo:${shIdx}:${uIdx2}`;
                                return `
                                    <div style="background:${uboDepth >= 1 ? '#ffffff' : '#fffbeb'};border:1px solid #fde68a;border-radius:12px;padding:16px;">
                                        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;margin-bottom:14px;border-bottom:1px solid #fde68a;">
                                            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                                                <span style="width:24px;height:24px;border-radius:50%;background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;">${uIdx2 + 1}</span>
                                                <span style="font-size:13px;font-weight:700;color:#0f172a;">${uboDepth >= 1 ? `Natural Person UBO ${uIdx2 + 1}` : `Ultimate Beneficial Owner ${uIdx2 + 1}`}${u.fullName ? ' — ' + esc(u.fullName) : ''}</span>
                                                <span style="padding:2px 8px;border-radius:999px;background:#ffffff;border:1px solid #fde68a;font-size:11px;font-weight:700;color:#92400e;" class="sc-kyc-mono">${Number(u.sharePercentage) || 0}% Ownership / Control</span>
                                                ${uOk ? SVG.checkCircle : ''}
                                            </div>
                                            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                                                ${uboDepth === 0 ? `
                                                    <div style="display:inline-flex;padding:2px;background:#ffffff;border:1px solid #e2e8f0;border-radius:8px;">
                                                        <button type="button" onclick="kycV2.setUboKind(${shIdx}, ${uIdx2}, 'individual')" style="padding:4px 10px;font-size:11px;font-weight:600;border:none;border-radius:6px;cursor:pointer;font-family:inherit;background:${!uIsCorp ? '#fef3c7' : 'transparent'};color:${!uIsCorp ? '#78350f' : '#475569'};">Individual</button>
                                                        <button type="button" onclick="kycV2.setUboKind(${shIdx}, ${uIdx2}, 'corporate_entity')" style="padding:4px 10px;font-size:11px;font-weight:600;border:none;border-radius:6px;cursor:pointer;font-family:inherit;background:${uIsCorp ? '#fef3c7' : 'transparent'};color:${uIsCorp ? '#78350f' : '#475569'};">Corporate Entity</button>
                                                    </div>
                                                ` : ''}
                                                ${!uIsCorp && (dirs.length > 0 || reps.length > 0) ? `
                                                    <select class="sc-kyc-select" style="width:auto;font-size:11.5px;padding:6px 10px;" onchange="kycV2.copyFromPerson('${uPath}', this.value)">
                                                        <option value="">Same As (Director or Auth Rep)...</option>
                                                        ${buildSameAsOptionsHtml(dirs, reps, u.sameAsDirectorId, { includeReps: true, compact: false })}
                                                    </select>
                                                ` : ''}
                                                ${ubos.length > 1 ? `<button type="button" onclick="kycV2.removeUbo(${shIdx}, ${isCorporateEntityUbo ? uboIdx : uIdx2}, ${isCorporateEntityUbo ? uIdx2 : 'null'})" style="display:inline-flex;align-items:center;gap:4px;padding:5px 10px;font-size:11.5px;font-weight:600;color:#e11d48;background:#fff1f2;border:1px solid #fecdd3;border-radius:7px;cursor:pointer;font-family:inherit;">${SVG.trash}<span>Remove</span></button>` : ''}
                                            </div>
                                        </div>
                                        ${uIsCorp ? `
                                            <div style="margin-bottom:14px;padding:10px 12px;border-radius:8px;background:#eff6ff;border:1px solid #bfdbfe;font-size:12px;color:#1e3a8a;">
                                                <strong>Multi-tier corporate ownership:</strong> Upload this parent corporate entity's COI / BizFile, M&amp;A, and Ownership Chart below, then identify the <strong>ultimate natural person(s)</strong> behind it (or select the Publicly Listed exemption).
                                            </div>
                                        ` : ''}
                                        ${renderFullRecordEditor(w, uPath, u, {
                                            isShareholder: false,
                                            isCorporateEntityUbo: uIsCorp,
                                            isUbo: true,
                                            uboDepth: uboDepth + 1,
                                            hideDocumentUploads: false,
                                            maxOrdinaryPct: maxAllowed,
                                            shIdx,
                                            uboIdx: isCorporateEntityUbo ? uboIdx : uIdx2
                                        })}
                                    </div>
                                `;
                            }).join('')}
                        </div>
                    ` : ''}
                </div>
            `;
        }

        // 5. Share Capital Allocation % (for Shareholders & UBOs)
        let allocSectionHtml = '';
        if (isShareholder || isUbo) {
            const stepTitle = isUbo ? '4. Ownership / Control %' : (isCorporateShareholder ? '5. Share Capital Allocation' : '4. Share Capital Allocation');
            const stepDesc = isUbo
                ? 'Percentage of ultimate ownership or effective voting control held in the corporate shareholder.'
                : shareClassMode === 'Ordinary & Preference'
                ? 'Allocate percentage held across Ordinary Shares and Preference Shares (total cannot exceed 100% per class).'
                : shareClassMode === 'Preference'
                ? 'Percentage of preference share capital held in the company (all shareholders must total 100%).'
                : 'Percentage of ordinary share capital held in the company (all shareholders must total 100%).';

            if (!isUbo && shareClassMode === 'Ordinary & Preference') {
                allocSectionHtml = `
                    <div style="padding-top:4px;">
                        <h4 style="margin:0 0 4px;font-size:13.5px;font-weight:700;color:#0f172a;">${stepTitle}</h4>
                        <p style="margin:0 0 12px;font-size:12px;color:#64748b;">${stepDesc}</p>
                        <div class="sc-kyc-grid-2">
                            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
                                <div>
                                    <div style="font-size:12px;font-weight:700;color:#0f172a;">Ordinary Shares %</div>
                                    <div style="font-size:11px;color:#64748b;">${maxOrdinaryPct < 100 ? `Max available: ${maxOrdinaryPct}%` : 'Voting ordinary equity'}</div>
                                </div>
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <input type="text" inputmode="decimal" data-kyc-focus="${pathStr}:sharePctOrd" class="sc-kyc-input sc-kyc-mono" style="width:80px;text-align:right;font-weight:700;" value="${esc(rec.sharePercentageRaw !== undefined ? rec.sharePercentageRaw : String(rec.sharePercentage ?? 0))}" placeholder="0" oninput="kycV2.updateSharePct('${pathStr}', 'sharePercentage', this.value, ${maxOrdinaryPct})" onblur="kycV2.updateSharePct('${pathStr}', 'sharePercentage', this.value, ${maxOrdinaryPct}, true)">
                                    <span style="font-size:12px;font-weight:700;">%</span>
                                </div>
                            </div>
                            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 14px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
                                <div>
                                    <div style="font-size:12px;font-weight:700;color:#0f172a;">Preference Shares %</div>
                                    <div style="font-size:11px;color:#64748b;">${maxPreferencePct < 100 ? `Max available: ${maxPreferencePct}%` : 'Preference share class'}</div>
                                </div>
                                <div style="display:flex;align-items:center;gap:6px;">
                                    <input type="text" inputmode="decimal" data-kyc-focus="${pathStr}:sharePctPref" class="sc-kyc-input sc-kyc-mono" style="width:80px;text-align:right;font-weight:700;" value="${esc(rec.preferenceSharePercentageRaw !== undefined ? rec.preferenceSharePercentageRaw : String(rec.preferenceSharePercentage ?? 0))}" placeholder="0" oninput="kycV2.updateSharePct('${pathStr}', 'preferenceSharePercentage', this.value, ${maxPreferencePct})" onblur="kycV2.updateSharePct('${pathStr}', 'preferenceSharePercentage', this.value, ${maxPreferencePct}, true)">
                                    <span style="font-size:12px;font-weight:700;">%</span>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            } else {
                const isPrefOnly = !isUbo && shareClassMode === 'Preference';
                const fieldName = isPrefOnly ? 'preferenceSharePercentage' : 'sharePercentage';
                const rawFieldName = fieldName + 'Raw';
                const maxVal = isPrefOnly ? maxPreferencePct : maxOrdinaryPct;
                const curVal = rec[rawFieldName] !== undefined ? rec[rawFieldName] : String((isPrefOnly ? rec.preferenceSharePercentage : rec.sharePercentage) ?? 0);
                allocSectionHtml = `
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding-top:4px;">
                        <div>
                            <h4 style="margin:0 0 4px;font-size:13.5px;font-weight:700;color:#0f172a;">${stepTitle}</h4>
                            <p style="margin:0;font-size:12px;color:#64748b;">${stepDesc}</p>
                        </div>
                        <div style="text-align:right;">
                            <div style="display:inline-flex;align-items:center;gap:6px;">
                                <input type="text" inputmode="decimal" data-kyc-focus="${pathStr}:sharePctSingle" class="sc-kyc-input sc-kyc-mono" style="width:92px;text-align:right;font-weight:700;font-size:15px;" value="${esc(curVal)}" placeholder="0" oninput="kycV2.updateSharePct('${pathStr}', '${fieldName}', this.value, ${maxVal})" onblur="kycV2.updateSharePct('${pathStr}', '${fieldName}', this.value, ${maxVal}, true)">
                                <span style="font-size:14px;font-weight:700;">%</span>
                            </div>
                            ${maxVal < 100 ? `<div style="font-size:11px;color:#64748b;margin-top:3px;">Max available: ${maxVal}%</div>` : ''}
                        </div>
                    </div>
                `;
            }
        }

        // Director Controller Checkbox
        const dirControllerHtml = showDirectorControllerToggle ? `
            <div style="margin-top:20px;padding-top:20px;border-top:1px solid #f1f5f9;">
                <label style="display:flex;align-items:flex-start;gap:12px;padding:14px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;cursor:pointer;">
                    <input type="checkbox" ${rec.isController ? 'checked' : ''} onchange="kycV2.updateField('${pathStr}', 'isController', this.checked, true)" style="margin-top:2px;width:16px;height:16px;accent-color:#2563eb;cursor:pointer;">
                    <div>
                        <div style="font-size:13px;font-weight:700;color:#0f172a;">This director will also be a Registrable Controller</div>
                        <div style="font-size:12px;color:#64748b;margin-top:2px;line-height:1.45;">Check this box if the Director is also a Controller of the company (i.e. owns more than 25% of the shares and/or exercises significant control over the company).</div>
                    </div>
                </label>
            </div>
        ` : '';

        return docsSectionHtml + identityHtml + addressHtml + section3Html + uboSectionHtml + allocSectionHtml + dirControllerHtml;
    }

    // --- STEP 1: DIRECTORS ---
    function renderDirectorsStep(w) {
        const dirs = w.data.directors || [];
        const localCount = dirs.filter(d => d.slotType === 'local_director' || d.idType === 'NRIC').length;
        const needNominee = !!w.data.needNomineeDirector || localCount === 0;
        const readyCount = dirs.filter(d => isRecordComplete(d, false)).length;
        const allReady = dirs.length > 0 && readyCount === dirs.length;

        return `
            <div style="text-align:center;max-width:680px;margin:8px auto 12px;">
                <h2 style="margin:0 0 6px;font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">Directors Identity &amp; Contact Details</h2>
                <p style="margin:0;font-size:13.5px;color:#64748b;line-height:1.5;">Upload ID and proof of residential address documents directly in the table below for OCR auto-fill, then review or add contact details for each director.</p>
            </div>

            ${(needNominee && !w.isPortalAdapter) ? `
                <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:13px 16px;display:flex;align-items:flex-start;gap:10px;font-size:12px;color:#064e3b;">
                    <span style="color:#059669;flex-shrink:0;margin-top:1px;">${SVG.shield}</span>
                    <div>
                        <strong style="display:block;font-weight:700;">Statutory Nominee Resident Director Included</strong>
                        <span>Our registered filing agent provides 1 vetted Singapore Citizen / PR resident director automatically. Please complete KYC below for your own ${dirs.length} director${dirs.length === 1 ? '' : 's'}.</span>
                    </div>
                </div>
            ` : ''}

            ${dirs.length > 0 ? `
                <div class="sc-kyc-card">
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
                        <div>
                            <h3 style="margin:0;font-size:15.5px;font-weight:700;color:#0f172a;">Directors List (${dirs.length}${(needNominee && !w.isPortalAdapter) ? ' + 1 Nominee' : ''})</h3>
                            <p style="margin:3px 0 0;font-size:12px;color:#64748b;">Upload each director's ID and address proof (hover over ? to view accepted documents) and enter their email &amp; contact number directly in the table. Click Open to review extracted identity or address fields.</p>
                        </div>
                        <span style="font-size:12px;font-weight:600;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:6px 12px;white-space:nowrap;" class="sc-kyc-mono">
                            ${readyCount} of ${dirs.length} director${dirs.length === 1 ? '' : 's'} completed
                        </span>
                    </div>

                    <div style="overflow-x:auto;padding-top:4px;">
                        <table class="sc-kyc-table" style="min-width:860px;">
                            <thead>
                                <tr>
                                    <th style="width:22%;">Director</th>
                                    <th style="width:42%;">Documents (OCR)</th>
                                    <th style="width:27%;">Email &amp; Contact</th>
                                    <th style="width:9%;text-align:right;">Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${dirs.map((dir, idx) => {
                                    const isExpanded = !!uiState.expandedDirectors[idx];
                                    const isReady = isRecordComplete(dir, false);
                                    const isLocal = dir.slotType === 'local_director' || dir.idType === 'NRIC';
                                    const addrStr = formatAddress(dir);
                                    const pathStr = `dir:${idx}`;

                                    return `
                                        <tr style="background:${isExpanded ? '#eff6ff' : '#ffffff'};">
                                            <td>
                                                <div style="display:flex;align-items:flex-start;gap:5px;">
                                                    <span style="font-size:13.5px;font-weight:700;color:#0f172a;">${esc(dir.fullName || 'Pending name')}</span>
                                                    ${isReady ? SVG.checkCircle : ''}
                                                </div>
                                                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:3px;">
                                                    <span style="font-size:12px;color:#64748b;">${isLocal ? `Local Resident ${dir.slotIndex || idx + 1}` : `Foreign Resident ${dir.slotIndex || idx + 1}`}</span>
                                                    ${dir.isController ? `<span style="padding:1px 6px;border-radius:5px;font-size:10px;font-weight:700;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;">Controller</span>` : ''}
                                                </div>
                                                ${dir.idNumber ? `<div class="sc-kyc-mono" style="margin-top:6px;font-size:11px;color:#475569;">${esc(dir.idType || 'NRIC')}: ${esc(dir.idNumber)}</div>` : ''}
                                                <div style="margin-top:5px;font-size:11px;color:${addrStr === '—' ? '#94a3b8' : '#64748b'};line-height:1.4;max-width:210px;">
                                                    ${addrStr === '—' ? 'Address pending' : esc(addrStr)}
                                                </div>
                                            </td>
                                            <td>${renderCompactDocUploader(pathStr, dir, false, isLocal)}</td>
                                            <td>
                                                <div style="margin-bottom:8px;">
                                                    <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#94a3b8;margin-bottom:4px;">Email</span>
                                                    <input type="email" class="sc-kyc-input" data-kyc-focus="${pathStr}:tblEmail" value="${esc(dir.email || '')}" placeholder="name@company.com" oninput="kycV2.updateField('${pathStr}', 'email', this.value, false)">
                                                </div>
                                                <div>
                                                    <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#94a3b8;margin-bottom:4px;">Contact Number</span>
                                                    ${renderPhoneInputHtml(pathStr, dir, 'tblPhone', true)}
                                                </div>
                                            </td>
                                            <td style="text-align:right;white-space:nowrap;">
                                                <button type="button" onclick="kycV2.toggleExpand('dir', ${idx})" style="padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;border:1px solid ${isExpanded ? '#0f172a' : (isReady ? '#bbf7d0' : '#e2e8f0')};background:${isExpanded ? '#0f172a' : (isReady ? '#ecfdf5' : '#ffffff')};color:${isExpanded ? '#ffffff' : (isReady ? '#047857' : '#2563eb')};">
                                                    ${isExpanded ? 'Hide ⌃' : 'Open ⌄'}
                                                </button>
                                            </td>
                                        </tr>
                ${isExpanded ? `
                                            <tr style="background:#f8fafc;">
                                                <td colspan="4" style="padding:16px 14px;">
                                                    <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
                                                        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:14px;margin-bottom:18px;border-bottom:1px solid #f1f5f9;">
                                                            <div>
                                                                <h4 style="margin:0;font-size:14px;font-weight:700;color:#0f172a;">${esc(slotLabel(dir))}${dir.fullName ? ' — ' + esc(dir.fullName) : ''}</h4>
                                                                <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Review OCR-extracted details, update email &amp; contact number, or mark as Registrable Controller.</p>
                                                            </div>
                                                            <button type="button" onclick="kycV2.toggleExpand('dir', ${idx})" style="padding:6px 14px;font-size:12px;font-weight:600;color:#334155;background:#f1f5f9;border:none;border-radius:8px;cursor:pointer;font-family:inherit;">Hide</button>
                                                        </div>
                                                        ${renderFullRecordEditor(w, pathStr, dir, { hideDocumentUploads: true, showDirectorControllerToggle: true })}
                                                    </div>
                                                </td>
                                            </tr>
                                        ` : ''}
                                    `;
                                }).join('')}

                                ${(needNominee && !w.isPortalAdapter) ? `
                                    <tr style="background:#f8fafc;">
                                        <td>
                                            <div style="font-size:13.5px;font-weight:700;color:#0f172a;">Nominee Resident Director</div>
                                            <div style="font-size:12px;color:#64748b;margin-top:2px;">Corporate Secretary Pool · SG Citizen / PR</div>
                                            <div class="sc-kyc-mono" style="font-size:11px;color:#64748b;margin-top:6px;">NRIC: On file</div>
                                            <div style="font-size:11px;color:#64748b;margin-top:2px;">Singapore Registered Agent</div>
                                        </td>
                                        <td>
                                            <div class="sc-kyc-grid-2" style="gap:10px;">
                                                <div style="border-radius:8px;border:1px solid #a7f3d0;background:#ecfdf5;padding:9px 12px;">
                                                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#047857;">ID Document</div>
                                                    <div style="font-size:12px;font-weight:600;color:#047857;margin-top:2px;">✓ Verified on file</div>
                                                </div>
                                                <div style="border-radius:8px;border:1px solid #a7f3d0;background:#ecfdf5;padding:9px 12px;">
                                                    <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:#047857;">Address Proof</div>
                                                    <div style="font-size:12px;font-weight:600;color:#047857;margin-top:2px;">✓ Verified on file</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>
                                            <div style="font-size:12px;font-weight:600;color:#1e293b;">filing@sgregister.com</div>
                                            <div class="sc-kyc-mono" style="font-size:12px;color:#64748b;margin-top:4px;">+65 6812 9400</div>
                                        </td>
                                        <td style="text-align:right;font-weight:700;color:#047857;white-space:nowrap;">✓ Provided</td>
                                    </tr>
                                ` : ''}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : `
                <div class="sc-kyc-card" style="text-align:center;padding:36px;">
                    <p style="margin:0 0 16px;font-size:13.5px;color:#475569;">No client directors configured yet. Use Edit Structure above to add directors.</p>
                </div>
            `}

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-top:8px;">
                <span style="font-size:12px;font-weight:500;color:${allReady ? '#047857' : '#64748b'};">
                    ${allReady ? 'All directors verified and ready for Share Capital.' : `${readyCount} of ${dirs.length} director${dirs.length === 1 ? '' : 's'} completed — you can proceed now and complete details later.`}
                </span>
                <button type="button" class="sc-kyc-cta" onclick="wizard.nextStep2SubStep()">
                    <span>Continue to Share Capital</span>
                    ${SVG.chevronRight}
                </button>
            </div>
        `;
    }

    // --- STEP 2: SHARE CAPITAL ---
    function renderShareCapitalStep(w) {
        const cap = getShareCapitalState(w);
        const shs = w.data.shareholders || [];
        const ordTotalPct = round2(shs.reduce((s, x) => s + (Number(x.sharePercentage != null ? x.sharePercentage : x.sharePercent) || 0), 0));
        const prefTotalPct = round2(shs.reduce((s, x) => s + (Number(x.preferenceSharePercentage) || 0), 0));
        const capValid = !!cap.currency && (!cap.ordOn || (cap.ordShares > 0 && cap.ordAmount > 0)) && (!cap.prefOn || (cap.prefShares > 0 && cap.prefAmount > 0)) && cap.totalShares > 0 && cap.totalAmount > 0;

        return `
            <div style="text-align:center;max-width:680px;margin:8px auto 12px;">
                <h2 style="margin:0 0 6px;font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">Share Capital Configuration</h2>
                <p style="margin:0;font-size:13.5px;color:#64748b;line-height:1.5;">Select the applicable share classes (ordinary and/or preference shares), share currency, total number of shares, and share capital amount before proceeding to shareholder allocation.</p>
            </div>

            <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:20px;">
                <div style="display:flex;align-items:center;gap:12px;padding-bottom:16px;border-bottom:1px solid #f1f5f9;">
                    <div style="width:38px;height:38px;border-radius:10px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;">$</div>
                    <div>
                        <h3 style="margin:0;font-size:16px;font-weight:700;color:#0f172a;">Share Capital Configuration</h3>
                        <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Ordinary &amp; Preference share classes · Issued &amp; paid-up capital for ACRA incorporation filing</p>
                    </div>
                </div>

                <div class="sc-kyc-grid-2">
                    <div>
                        <label class="sc-kyc-label">Share Capital Currency</label>
                        <select class="sc-kyc-select" style="font-weight:600;" onchange="kycV2.updateCapital('currency', this.value)">
                            ${CURRENCIES.map(c => `<option value="${c.code}" ${cap.currency === c.code ? 'selected' : ''}>${esc(c.label)}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="sc-kyc-label">Share Class(es) to Issue</label>
                        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;padding:4px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;">
                            ${[
                                { val: 'Ordinary', label: 'Ordinary Only' },
                                { val: 'Preference', label: 'Preference Only' },
                                { val: 'Ordinary & Preference', label: 'Both Classes' }
                            ].map(opt => {
                                const active = cap.shareClass === opt.val;
                                return `<button type="button" onclick="kycV2.updateCapital('shareClass', '${opt.val}')" style="padding:7px 8px;border:none;border-radius:7px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;background:${active ? '#ffffff' : 'transparent'};color:${active ? '#0f172a' : '#64748b'};box-shadow:${active ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'};">${opt.label}</button>`;
                            }).join('')}
                        </div>
                    </div>
                </div>

                ${cap.ordOn ? `
                    <div style="padding-top:16px;border-top:1px solid #f1f5f9;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                            <span style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#334155;">Ordinary Shares</span>
                            <span style="font-size:12px;color:#64748b;" class="sc-kyc-mono">Issue Price: <strong data-cap-live="ordIssuePrice" style="color:#0f172a;">${esc(cap.currency)} ${cap.ordIssuePrice > 0 ? cap.ordIssuePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '0.00'}</strong> / share</span>
                        </div>
                        <div class="sc-kyc-grid-2">
                            <div>
                                <label class="sc-kyc-label">Number of Ordinary Shares</label>
                                <div style="position:relative;">
                                    <input type="text" inputmode="numeric" class="sc-kyc-input sc-kyc-mono" style="padding-right:64px;font-weight:700;" data-kyc-focus="cap:ordShares" value="${esc(w.data.shareCapital?.totalSharesRaw !== undefined ? w.data.shareCapital.totalSharesRaw : String(cap.ordShares ?? 0))}" placeholder="0" onfocus="if(this.value==='0')this.select()" oninput="kycV2.updateCapital('totalShares', this.value)" onblur="kycV2.updateCapital('totalShares', this.value, true)">
                                    <span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:12px;color:#94a3b8;pointer-events:none;">shares</span>
                                </div>
                            </div>
                            <div>
                                <label class="sc-kyc-label">Ordinary Share Capital Amount</label>
                                <div style="position:relative;">
                                    <span class="sc-kyc-mono" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:12px;font-weight:700;color:#64748b;pointer-events:none;">${esc(cap.currency)}</span>
                                    <input type="text" inputmode="decimal" class="sc-kyc-input sc-kyc-mono" style="padding-left:52px;font-weight:700;" data-kyc-focus="cap:ordAmount" value="${esc(w.data.shareCapital?.totalAmountRaw !== undefined ? w.data.shareCapital.totalAmountRaw : String(cap.ordAmount ?? 0))}" placeholder="0" onfocus="if(this.value==='0')this.select()" oninput="kycV2.updateCapital('totalAmount', this.value)" onblur="kycV2.updateCapital('totalAmount', this.value, true)">
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}

                ${cap.prefOn ? `
                    <div style="padding-top:16px;border-top:1px solid #f1f5f9;">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                            <span style="font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#334155;">Preference Shares</span>
                            <span style="font-size:12px;color:#64748b;" class="sc-kyc-mono">Issue Price: <strong data-cap-live="prefIssuePrice" style="color:#0f172a;">${esc(cap.currency)} ${cap.prefIssuePrice > 0 ? cap.prefIssuePrice.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) : '0.00'}</strong> / share</span>
                        </div>
                        <div class="sc-kyc-grid-2">
                            <div>
                                <label class="sc-kyc-label">Number of Preference Shares</label>
                                <div style="position:relative;">
                                    <input type="text" inputmode="numeric" class="sc-kyc-input sc-kyc-mono" style="padding-right:64px;font-weight:700;" data-kyc-focus="cap:prefShares" value="${esc(w.data.shareCapital?.preferenceSharesRaw !== undefined ? w.data.shareCapital.preferenceSharesRaw : String(cap.prefShares ?? 0))}" placeholder="0" onfocus="if(this.value==='0')this.select()" oninput="kycV2.updateCapital('preferenceShares', this.value)" onblur="kycV2.updateCapital('preferenceShares', this.value, true)">
                                    <span style="position:absolute;right:12px;top:50%;transform:translateY(-50%);font-size:12px;color:#94a3b8;pointer-events:none;">shares</span>
                                </div>
                            </div>
                            <div>
                                <label class="sc-kyc-label">Preference Share Capital Amount</label>
                                <div style="position:relative;">
                                    <span class="sc-kyc-mono" style="position:absolute;left:12px;top:50%;transform:translateY(-50%);font-size:12px;font-weight:700;color:#64748b;pointer-events:none;">${esc(cap.currency)}</span>
                                    <input type="text" inputmode="decimal" class="sc-kyc-input sc-kyc-mono" style="padding-left:52px;font-weight:700;" data-kyc-focus="cap:prefAmount" value="${esc(w.data.shareCapital?.preferenceAmountRaw !== undefined ? w.data.shareCapital.preferenceAmountRaw : String(cap.prefAmount ?? 0))}" placeholder="0" onfocus="if(this.value==='0')this.select()" oninput="kycV2.updateCapital('preferenceAmount', this.value)" onblur="kycV2.updateCapital('preferenceAmount', this.value, true)">
                                </div>
                            </div>
                        </div>
                    </div>
                ` : ''}

                <div class="sc-kyc-grid-3" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px;">
                    <div>
                        <span style="font-size:11.5px;color:#64748b;display:block;">Active Share Class(es)</span>
                        <strong style="font-size:14px;color:#0f172a;margin-top:2px;display:block;">${cap.shareClass === 'Ordinary & Preference' ? 'Ordinary & Preference' : `${cap.shareClass} Shares`}</strong>
                    </div>
                    <div>
                        <span style="font-size:11.5px;color:#64748b;display:block;">Total Issued Shares</span>
                        <strong data-cap-live="totalShares" class="sc-kyc-mono" style="font-size:14px;color:#0f172a;margin-top:2px;display:block;">${fmtIntOrDec(cap.totalShares)} shares</strong>
                    </div>
                    <div>
                        <span style="font-size:11.5px;color:#64748b;display:block;">Combined Share Capital</span>
                        <strong data-cap-live="totalAmount" class="sc-kyc-mono" style="font-size:14px;color:#0f172a;margin-top:2px;display:block;">${esc(cap.currency)} ${fmtMoney(cap.totalAmount)}</strong>
                    </div>
                </div>
            </div>

            <!-- Shareholder Share Allocation Table -->
            <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:16px;">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
                    <div style="display:flex;align-items:center;gap:10px;">
                        <div style="width:36px;height:36px;border-radius:10px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;">${SVG.users}</div>
                        <div>
                            <h3 style="margin:0;font-size:15.5px;font-weight:700;color:#0f172a;">Shareholder Share Allocation (${shs.length})</h3>
                            <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Allot share percentages across your individual and corporate shareholders (capped at 100% per share class).</p>
                        </div>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
                        ${cap.ordOn ? `<span data-alloc-live="ordBadge" class="sc-kyc-mono" style="font-size:12px;font-weight:700;padding:4px 10px;border-radius:8px;border:1px solid ${ordTotalPct === 100 ? '#a7f3d0' : '#fde68a'};background:${ordTotalPct === 100 ? '#ecfdf5' : '#fffbeb'};color:${ordTotalPct === 100 ? '#047857' : '#b45309'};">${cap.prefOn ? 'Ordinary: ' : 'Allocated: '}${ordTotalPct}% / 100%</span>` : ''}
                        ${cap.prefOn ? `<span data-alloc-live="prefBadge" class="sc-kyc-mono" style="font-size:12px;font-weight:700;padding:4px 10px;border-radius:8px;border:1px solid ${prefTotalPct === 100 ? '#a7f3d0' : '#fde68a'};background:${prefTotalPct === 100 ? '#ecfdf5' : '#fffbeb'};color:${prefTotalPct === 100 ? '#047857' : '#b45309'};">Preference: ${prefTotalPct}% / 100%</span>` : ''}
                    </div>
                </div>

                <div style="overflow-x:auto;">
                    <table class="sc-kyc-table">
                        <thead>
                            <tr>
                                <th>Shareholder</th>
                                <th>Type</th>
                                ${cap.ordOn ? `<th>${cap.prefOn ? 'Ordinary (%)' : 'Share Allocation (%)'}</th><th style="text-align:right;">${cap.prefOn ? 'Ordinary Shares &amp; Value' : 'Shares &amp; Paid-Up Value'}</th>` : ''}
                                ${cap.prefOn ? `<th>Preference (%)</th><th style="text-align:right;">Preference Shares &amp; Value</th>` : ''}
                            </tr>
                        </thead>
                        <tbody>
                            ${shs.map((sh, i) => {
                                const isCorp = sh.slotType === 'corporate_shareholder' || sh.type === 'corporate';
                                const a = calcShareholderAlloc(sh, cap);
                                const otherOrd = shs.reduce((s, x, k) => k === i ? s : s + (Number(x.sharePercentage != null ? x.sharePercentage : x.sharePercent) || 0), 0);
                                const otherPref = shs.reduce((s, x, k) => k === i ? s : s + (Number(x.preferenceSharePercentage) || 0), 0);
                                const maxOrd = Math.max(0, round2(100 - otherOrd));
                                const maxPref = Math.max(0, round2(100 - otherPref));
                                return `
                                    <tr>
                                        <td>
                                            <div style="font-weight:700;color:#0f172a;">${esc(sh.fullName || sh.name || slotLabel(sh))}</div>
                                            ${(sh.fullName || sh.name) ? `<div style="font-size:11px;color:#64748b;">${esc(slotLabel(sh))}</div>` : ''}
                                        </td>
                                        <td>
                                            <span style="display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:7px;font-size:11px;font-weight:600;border:1px solid ${isCorp ? '#c7d2fe' : '#bfdbfe'};background:${isCorp ? '#eef2ff' : '#eff6ff'};color:${isCorp ? '#4338ca' : '#1d4ed8'};">
                                                ${isCorp ? 'Corporate' : 'Individual'}
                                            </span>
                                        </td>
                                        ${cap.ordOn ? `
                                            <td>
                                                <div style="position:relative;width:115px;">
                                                    <input type="text" inputmode="decimal" data-kyc-focus="sh:${i}:allocOrd" class="sc-kyc-input sc-kyc-mono" style="padding-right:24px;font-weight:700;" value="${esc(sh.sharePercentageRaw !== undefined ? sh.sharePercentageRaw : String(a.ordPct ?? 0))}" placeholder="0" onfocus="if(this.value==='0')this.select()" oninput="kycV2.updateSharePct('sh:${i}', 'sharePercentage', this.value, ${maxOrd}, false, this)" onblur="kycV2.updateSharePct('sh:${i}', 'sharePercentage', this.value, ${maxOrd}, true, this)">
                                                    <span style="position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:700;color:#94a3b8;">%</span>
                                                </div>
                                            </td>
                                            <td style="text-align:right;" class="sc-kyc-mono">
                                                <div data-alloc-live="sh-ord-shares-${i}" style="font-weight:700;color:#0f172a;">${fmtIntOrDec(a.shOrdShares)} shares</div>
                                                <div data-alloc-live="sh-ord-amount-${i}" style="font-size:11px;color:#64748b;">${esc(cap.currency)} ${fmtMoney(a.shOrdAmount)}</div>
                                            </td>
                                        ` : ''}
                                        ${cap.prefOn ? `
                                            <td>
                                                <div style="position:relative;width:115px;">
                                                    <input type="text" inputmode="decimal" data-kyc-focus="sh:${i}:allocPref" class="sc-kyc-input sc-kyc-mono" style="padding-right:24px;font-weight:700;" value="${esc(sh.preferenceSharePercentageRaw !== undefined ? sh.preferenceSharePercentageRaw : String(a.prefPct ?? 0))}" placeholder="0" onfocus="if(this.value==='0')this.select()" oninput="kycV2.updateSharePct('sh:${i}', 'preferenceSharePercentage', this.value, ${maxPref}, false, this)" onblur="kycV2.updateSharePct('sh:${i}', 'preferenceSharePercentage', this.value, ${maxPref}, true, this)">
                                                    <span style="position:absolute;right:10px;top:50%;transform:translateY(-50%);font-size:11px;font-weight:700;color:#94a3b8;">%</span>
                                                </div>
                                            </td>
                                            <td style="text-align:right;" class="sc-kyc-mono">
                                                <div data-alloc-live="sh-pref-shares-${i}" style="font-weight:700;color:#0f172a;">${fmtIntOrDec(a.shPrefShares)} shares</div>
                                                <div data-alloc-live="sh-pref-amount-${i}" style="font-size:11px;color:#64748b;">${esc(cap.currency)} ${fmtMoney(a.shPrefAmount)}</div>
                                            </td>
                                        ` : ''}
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                        <tfoot>
                            <tr style="background:#f8fafc;border-top:2px solid #e2e8f0;font-weight:700;color:#0f172a;">
                                <td colspan="2" style="padding:12px 10px;">Total Allocated</td>
                                ${cap.ordOn ? `
                                    <td data-alloc-live="ordTotalPct" class="sc-kyc-mono" style="padding:12px 10px;color:${ordTotalPct === 100 ? '#047857' : '#b45309'};">
                                        ${ordTotalPct}% / 100%
                                        ${ordTotalPct < 100 ? `<div style="font-size:10px;font-weight:500;">${round2(100 - ordTotalPct)}% remaining</div>` : ''}
                                    </td>
                                    <td class="sc-kyc-mono" style="padding:12px 10px;text-align:right;">
                                        <div data-alloc-live="ordTotalShares">${fmtIntOrDec((cap.ordShares * ordTotalPct) / 100)} shares</div>
                                        <div data-alloc-live="ordTotalAmount" style="font-size:11px;font-weight:500;color:#64748b;">${esc(cap.currency)} ${fmtMoney((cap.ordAmount * ordTotalPct) / 100)}</div>
                                    </td>
                                ` : ''}
                                ${cap.prefOn ? `
                                    <td data-alloc-live="prefTotalPct" class="sc-kyc-mono" style="padding:12px 10px;color:${prefTotalPct === 100 ? '#047857' : '#b45309'};">
                                        ${prefTotalPct}% / 100%
                                        ${prefTotalPct < 100 ? `<div style="font-size:10px;font-weight:500;">${round2(100 - prefTotalPct)}% remaining</div>` : ''}
                                    </td>
                                    <td class="sc-kyc-mono" style="padding:12px 10px;text-align:right;">
                                        <div data-alloc-live="prefTotalShares">${fmtIntOrDec((cap.prefShares * prefTotalPct) / 100)} shares</div>
                                        <div data-alloc-live="prefTotalAmount" style="font-size:11px;font-weight:500;color:#64748b;">${esc(cap.currency)} ${fmtMoney((cap.prefAmount * prefTotalPct) / 100)}</div>
                                    </td>
                                ` : ''}
                            </tr>
                        </tfoot>
                    </table>
                </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-top:8px;">
                <span style="font-size:12px;color:#64748b;">${!capValid ? 'Enter valid share count and share capital amount for each selected share class.' : ''}</span>
                <button type="button" class="sc-kyc-cta" onclick="wizard.nextStep2SubStep()">
                    <span>Continue to Shareholders</span>
                    ${SVG.chevronRight}
                </button>
            </div>
        `;
    }

    // --- STEP 3: SHAREHOLDERS (Individual + Corporate with inline Auth Reps & UBOs) ---
    function renderShareholdersStep(w) {
        const shs = w.data.shareholders || [];
        const dirs = w.data.directors || [];
        const cap = getShareCapitalState(w);
        const ordTotalPct = round2(shs.reduce((s, x) => s + (Number(x.sharePercentage != null ? x.sharePercentage : x.sharePercent) || 0), 0));
        const prefTotalPct = round2(shs.reduce((s, x) => s + (Number(x.preferenceSharePercentage) || 0), 0));
        const allAllocOk = (!cap.ordOn || ordTotalPct === 100) && (!cap.prefOn || prefTotalPct === 100);

        const nomIds = w.data.hasNomineeShareholders ? (w.data.nomineeShareholderEntries || []).map(e => e.nomineeShareholderId) : [];

        const indEntries = shs.map((sh, idx) => ({ sh, idx })).filter(({ sh }) => sh.slotType !== 'corporate_shareholder' && sh.type !== 'corporate');
        const corpEntries = shs.map((sh, idx) => ({ sh, idx })).filter(({ sh }) => sh.slotType === 'corporate_shareholder' || sh.type === 'corporate');

        const indDone = indEntries.filter(({ sh }) => isRecordComplete(sh, true, cap.shareClass)).length;
        const corpDone = corpEntries.filter(({ sh }) => isRecordComplete(sh, true, cap.shareClass)).length;
        const totalDone = indDone + corpDone;

        const renderShRow = (sh, idx) => {
            const isCorp = sh.slotType === 'corporate_shareholder' || sh.type === 'corporate';
            const isLocal = !isCorp && sh.idType === 'NRIC';
            const isExpanded = !!uiState.expandedShareholders[idx];
            const isReady = isRecordComplete(sh, true, cap.shareClass);
            const isNominee = nomIds.includes(sh.id);
            const addrStr = formatAddress(sh);
            const pathStr = `sh:${idx}`;
            const a = calcShareholderAlloc(sh, cap);
            const reps = isCorp ? getAuthReps(sh) : [];
            const ubos = isCorp ? getUbos(sh) : [];

            const otherOrd = shs.reduce((s, x, k) => k === idx ? s : s + (Number(x.sharePercentage != null ? x.sharePercentage : x.sharePercent) || 0), 0);
            const otherPref = shs.reduce((s, x, k) => k === idx ? s : s + (Number(x.preferenceSharePercentage) || 0), 0);
            const maxOrd = Math.max(0, round2(100 - otherOrd));
            const maxPref = Math.max(0, round2(100 - otherPref));

            return `
                <tr style="background:${isExpanded ? '#eff6ff' : '#ffffff'};">
                    <td>
                        <div style="display:flex;align-items:flex-start;gap:5px;">
                            <span style="font-size:13.5px;font-weight:700;color:#0f172a;">${esc(sh.fullName || sh.name || 'Pending name')}</span>
                            ${isReady ? SVG.checkCircle : ''}
                        </div>
                        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:3px;">
                            <span style="font-size:12px;color:#64748b;">${isCorp ? `Corporate Shareholder ${sh.slotIndex || 1}` : `Individual Shareholder ${sh.slotIndex || 1}`}</span>
                            ${isNominee ? `<span style="padding:1px 6px;border-radius:5px;font-size:10px;font-weight:700;background:#fffbeb;color:#92400e;border:1px solid #fde68a;">Nominee</span>` : ''}
                        </div>
                        ${sh.idNumber ? `<div class="sc-kyc-mono" style="margin-top:6px;font-size:11px;color:#475569;">${sh.idType === 'UEN / Reg No' ? 'UEN' : esc(sh.idType)}: ${esc(sh.idNumber)}</div>` : ''}
                        ${addrStr !== '—' ? `<div style="margin-top:4px;font-size:11px;color:#64748b;line-height:1.4;max-width:210px;">${esc(addrStr)}</div>` : ''}
                        ${!isCorp && dirs.length > 0 ? `
                            <div style="margin-top:10px;padding-top:8px;border-top:1px solid #f1f5f9;">
                                <div style="display:flex;align-items:center;gap:4px;font-size:10px;font-weight:700;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;">${SVG.copy}<span>Same As</span></div>
                                <select class="sc-kyc-select" style="font-size:11.5px;padding:5px 8px;background:#f8fafc;" onchange="kycV2.copyFromPerson('${pathStr}', this.value)">
                                    <option value="">Same As (Select Director)...</option>
                                    ${buildSameAsOptionsHtml(dirs, [], sh.sameAsDirectorId, { includeReps: false, compact: true })}
                                </select>
                            </div>
                        ` : ''}
                    </td>
                    <td>${renderCompactDocUploader(pathStr, sh, isCorp, isLocal)}</td>
                    <td>
                        ${isCorp ? `
                            <div style="border-radius:8px;border:1px solid #e2e8f0;background:#f8fafc;padding:10px;font-size:11.5px;color:#475569;line-height:1.45;">
                                <strong style="display:block;font-size:10px;text-transform:uppercase;color:#64748b;margin-bottom:3px;">Company Signatory &amp; UBOs</strong>
                                Add Authorised Rep(s) &amp; Ultimate Beneficial Owner(s) in the dedicated rows below or click Open.
                            </div>
                        ` : `
                            <div style="margin-bottom:8px;">
                                <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#94a3b8;margin-bottom:4px;">Email</span>
                                <input type="email" class="sc-kyc-input" data-kyc-focus="${pathStr}:tblEmail" value="${esc(sh.email || '')}" placeholder="name@company.com" oninput="kycV2.updateField('${pathStr}', 'email', this.value, false)">
                            </div>
                            <div>
                                <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#94a3b8;margin-bottom:4px;">Contact Number</span>
                                ${renderPhoneInputHtml(pathStr, sh, 'tblPhone', true)}
                            </div>
                        `}
                    </td>
                    <td style="text-align:right;" class="sc-kyc-mono">
                        ${cap.shareClass === 'Ordinary & Preference' ? `
                            <div style="font-weight:700;color:#0f172a;">${a.ordPct}% <span style="font-size:10px;color:#64748b;">Ord</span></div>
                            <div style="font-size:11px;color:#64748b;">${fmtIntOrDec(a.shOrdShares)} sh · ${esc(cap.currency)} ${fmtMoney(a.shOrdAmount)}</div>
                            <div style="font-weight:700;color:#0f172a;margin-top:4px;">${a.prefPct}% <span style="font-size:10px;color:#64748b;">Pref</span></div>
                            <div style="font-size:11px;color:#64748b;">${fmtIntOrDec(a.shPrefShares)} sh · ${esc(cap.currency)} ${fmtMoney(a.shPrefAmount)}</div>
                        ` : `
                            <div style="font-size:15px;font-weight:800;color:#0f172a;">${cap.prefOn ? a.prefPct : a.ordPct}%</div>
                            <div style="font-size:11px;color:#64748b;margin-top:2px;">${fmtIntOrDec(a.shTotalShares)} shares</div>
                            <div style="font-size:11px;color:#64748b;">${esc(cap.currency)} ${fmtMoney(a.shTotalAmount)}</div>
                        `}
                    </td>
                    <td style="text-align:right;white-space:nowrap;">
                        <button type="button" onclick="kycV2.toggleExpand('sh', ${idx})" style="padding:6px 12px;border-radius:8px;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;border:1px solid ${isExpanded ? '#0f172a' : (isReady ? '#bbf7d0' : '#e2e8f0')};background:${isExpanded ? '#0f172a' : (isReady ? '#ecfdf5' : '#ffffff')};color:${isExpanded ? '#ffffff' : (isReady ? '#047857' : '#2563eb')};">
                            ${isExpanded ? 'Hide ⌃' : 'Open ⌄'}
                        </button>
                    </td>
                </tr>

                ${isCorp ? reps.map((rep, rIdx) => {
                    const repPath = `rep:${idx}:${rIdx}`;
                    const repOk = isRecordComplete(rep, false);
                    const repLocal = rep.idType === 'NRIC';
                    const repAddr = formatAddress(rep);
                    return `
                        <tr style="background:#f8fafc;">
                            <td style="border-left:3px solid #3b82f6;padding-left:14px;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#1d4ed8;">Authorised Rep ${rIdx + 1}</span>
                                    ${repOk ? SVG.checkCircle : ''}
                                </div>
                                <div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-top:2px;">${esc(rep.fullName || 'Pending name')}</div>
                                <div style="font-size:11px;color:#64748b;margin-top:2px;">For ${esc(sh.fullName || `Corporate Shareholder ${sh.slotIndex || 1}`)}</div>
                                ${rep.idNumber ? `<div class="sc-kyc-mono" style="font-size:11px;color:#475569;margin-top:4px;">${esc(rep.idType)}: ${esc(rep.idNumber)}</div>` : ''}
                                ${repAddr !== '—' ? `<div style="font-size:11px;color:#64748b;margin-top:2px;">${esc(repAddr)}</div>` : ''}
                                ${dirs.length > 0 ? `
                                    <div style="margin-top:8px;padding-top:6px;border-top:1px solid #e2e8f0;">
                                        <select class="sc-kyc-select" style="font-size:11px;padding:4px 8px;" onchange="kycV2.copyFromPerson('${repPath}', this.value)">
                                            <option value="">Same As (Select Director)...</option>
                                            ${buildSameAsOptionsHtml(dirs, [], rep.sameAsDirectorId, { includeReps: false, compact: true })}
                                        </select>
                                    </div>
                                ` : ''}
                            </td>
                            <td>${renderCompactDocUploader(repPath, rep, false, repLocal)}</td>
                            <td>
                                <div style="margin-bottom:8px;">
                                    <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;">Email</span>
                                    <input type="email" class="sc-kyc-input" data-kyc-focus="${repPath}:tblEmail" value="${esc(rep.email || '')}" placeholder="rep@company.com" oninput="kycV2.updateField('${repPath}', 'email', this.value, false)">
                                </div>
                                <div>
                                    <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;">Contact Number</span>
                                    ${renderPhoneInputHtml(repPath, rep, 'tblPhone', true)}
                                </div>
                            </td>
                            <td style="text-align:right;">
                                <div style="font-size:11px;font-weight:600;color:#64748b;">Authorised</div>
                                <div style="font-size:11px;color:#94a3b8;">Signatory</div>
                            </td>
                            <td style="text-align:right;white-space:nowrap;">
                                <div style="display:inline-flex;flex-direction:column;align-items:flex-end;gap:6px;">
                                    <button type="button" onclick="kycV2.toggleExpand('sh', ${idx})" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;padding:0;font-family:inherit;">${isExpanded ? 'Hide' : 'Open'}</button>
                                    ${reps.length > 1 ? `<button type="button" onclick="kycV2.removeAuthRep(${idx}, ${rIdx})" style="display:inline-flex;align-items:center;gap:3px;background:none;border:none;color:#94a3b8;font-size:11px;cursor:pointer;padding:0;font-family:inherit;" onmouseover="this.style.color='#e11d48'" onmouseout="this.style.color='#94a3b8'">${SVG.trash}<span>Remove</span></button>` : ''}
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('') : ''}

                ${isCorp ? ubos.map((u, uIdx) => {
                    const uPath = `ubo:${idx}:${uIdx}`;
                    const uIsCorp = u.uboEntityKind === 'corporate_entity';
                    const uLocal = !uIsCorp && u.idType === 'NRIC';
                    const uOk = isUboValid(u);
                    const uAddr = formatAddress(u);
                    return `
                        <tr style="background:#fffdf5;">
                            <td style="border-left:3px solid #f59e0b;padding-left:14px;">
                                <div style="display:flex;align-items:center;gap:5px;">
                                    <span style="font-size:10px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#92400e;">UBO ${uIdx + 1}</span>
                                    ${uOk ? SVG.checkCircle : ''}
                                </div>
                                <div style="font-size:12.5px;font-weight:700;color:#0f172a;margin-top:2px;">${esc(u.fullName || 'Pending name')}</div>
                                <div style="font-size:11px;color:#64748b;margin-top:2px;">Beneficial owner of ${esc(sh.fullName || `Corporate Shareholder ${sh.slotIndex || 1}`)}</div>
                                ${u.idNumber ? `<div class="sc-kyc-mono" style="font-size:11px;color:#475569;margin-top:4px;">${u.idType === 'UEN / Reg No' ? 'UEN' : esc(u.idType)}: ${esc(u.idNumber)}</div>` : ''}
                                ${uAddr !== '—' ? `<div style="font-size:11px;color:#64748b;margin-top:2px;">${esc(uAddr)}</div>` : ''}
                                <div style="display:inline-flex;padding:2px;background:#ffffff;border:1px solid #e2e8f0;border-radius:7px;margin-top:8px;">
                                    <button type="button" onclick="kycV2.setUboKind(${idx}, ${uIdx}, 'individual')" style="padding:3px 8px;font-size:10px;font-weight:600;border:none;border-radius:5px;cursor:pointer;font-family:inherit;background:${!uIsCorp ? '#fef3c7' : 'transparent'};color:${!uIsCorp ? '#78350f' : '#64748b'};">Individual</button>
                                    <button type="button" onclick="kycV2.setUboKind(${idx}, ${uIdx}, 'corporate_entity')" style="padding:3px 8px;font-size:10px;font-weight:600;border:none;border-radius:5px;cursor:pointer;font-family:inherit;background:${uIsCorp ? '#fef3c7' : 'transparent'};color:${uIsCorp ? '#78350f' : '#64748b'};">Corporate</button>
                                </div>
                                ${!uIsCorp && (dirs.length > 0 || reps.length > 0) ? `
                                    <div style="margin-top:8px;padding-top:6px;border-top:1px solid #fde68a;">
                                        <select class="sc-kyc-select" style="font-size:11px;padding:4px 8px;" onchange="kycV2.copyFromPerson('${uPath}', this.value)">
                                            <option value="">Same As (Director or Auth Rep)...</option>
                                            ${buildSameAsOptionsHtml(dirs, reps, u.sameAsDirectorId, { includeReps: true, compact: true })}
                                        </select>
                                    </div>
                                ` : ''}
                            </td>
                            <td>${renderCompactDocUploader(uPath, u, uIsCorp, uLocal)}</td>
                            <td>
                                ${uIsCorp ? `
                                    <div style="border-radius:8px;border:1px solid #fde68a;background:#ffffff;padding:10px;font-size:11.5px;color:#475569;line-height:1.45;">
                                        <strong style="display:block;font-size:10px;text-transform:uppercase;color:#92400e;margin-bottom:3px;">Corporate Holding UBO</strong>
                                        ${u.isPubliclyListed ? `Publicly listed exemption: ${esc(u.listedExchangeDetails || 'Pending details')}` : 'Click Open to identify natural person UBOs behind this corporate entity or apply listed exemption.'}
                                    </div>
                                ` : `
                                    <div style="margin-bottom:8px;">
                                        <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;">Email</span>
                                        <input type="email" class="sc-kyc-input" data-kyc-focus="${uPath}:tblEmail" value="${esc(u.email || '')}" placeholder="ubo@company.com" oninput="kycV2.updateField('${uPath}', 'email', this.value, false)">
                                    </div>
                                    <div>
                                        <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;color:#94a3b8;margin-bottom:4px;">Contact Number</span>
                                        ${renderPhoneInputHtml(uPath, u, 'tblPhone', true)}
                                    </div>
                                `}
                            </td>
                            <td style="text-align:right;">
                                <span style="display:block;font-size:10px;font-weight:700;text-transform:uppercase;color:#92400e;margin-bottom:4px;">UBO Control</span>
                                <div style="display:inline-flex;align-items:center;gap:4px;">
                                    <input type="text" inputmode="decimal" data-kyc-focus="${uPath}:uboPct" class="sc-kyc-input sc-kyc-mono" style="width:62px;padding:5px 6px;text-align:right;font-weight:700;border-color:#fcd34d;" value="${esc(u.sharePercentageRaw !== undefined ? u.sharePercentageRaw : String(u.sharePercentage ?? 0))}" placeholder="0" oninput="kycV2.updateSharePct('${uPath}', 'sharePercentage', this.value, 100)" onblur="kycV2.updateSharePct('${uPath}', 'sharePercentage', this.value, 100, true)">
                                    <span style="font-size:12px;font-weight:700;">%</span>
                                </div>
                            </td>
                            <td style="text-align:right;white-space:nowrap;">
                                <div style="display:inline-flex;flex-direction:column;align-items:flex-end;gap:6px;">
                                    <button type="button" onclick="kycV2.toggleExpand('sh', ${idx})" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;padding:0;font-family:inherit;">${isExpanded ? 'Hide' : 'Open'}</button>
                                    ${ubos.length > 1 ? `<button type="button" onclick="kycV2.removeUbo(${idx}, ${uIdx}, null)" style="display:inline-flex;align-items:center;gap:3px;background:none;border:none;color:#94a3b8;font-size:11px;cursor:pointer;padding:0;font-family:inherit;" onmouseover="this.style.color='#e11d48'" onmouseout="this.style.color='#94a3b8'">${SVG.trash}<span>Remove</span></button>` : ''}
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('') : ''}

                ${isCorp ? `
                    <tr style="background:#f8fafc;border-top:1px solid #e2e8f0;">
                        <td colspan="5" style="padding:12px 14px;">
                            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;">
                                <span style="font-size:12px;color:#475569;font-weight:500;">Manage Authorised Representatives &amp; UBOs for ${esc(sh.fullName || `Corporate Shareholder ${sh.slotIndex || 1}`)}:</span>
                                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
                                    <button type="button" onclick="kycV2.addAuthRep(${idx})" style="display:inline-flex;align-items:center;gap:5px;padding:6px 12px;font-size:12px;font-weight:600;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;cursor:pointer;font-family:inherit;">
                                        ${SVG.plus}<span>Add Auth Rep</span>
                                    </button>
                                    <button type="button" onclick="kycV2.addUbo(${idx}, null)" style="display:inline-flex;align-items:center;gap:5px;padding:6px 12px;font-size:12px;font-weight:600;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:8px;cursor:pointer;font-family:inherit;">
                                        ${SVG.plus}<span>Add UBO</span>
                                    </button>
                                </div>
                            </div>
                        </td>
                    </tr>
                ` : ''}

                ${isExpanded ? `
                    <tr style="background:#f8fafc;">
                        <td colspan="5" style="padding:16px 14px;">
                            <div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:20px;">
                                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:14px;margin-bottom:18px;border-bottom:1px solid #f1f5f9;">
                                    <div>
                                        <h4 style="margin:0;font-size:14px;font-weight:700;color:#0f172a;">${esc(slotLabel(sh))}${sh.fullName ? ' — ' + esc(sh.fullName) : ''}</h4>
                                        <p style="margin:2px 0 0;font-size:12px;color:#64748b;">${isCorp ? 'Review extracted corporate entity details, share allocation, authorised representatives, and UBOs.' : 'Review extracted details, enter contact info, or update shareholding allocation.'}</p>
                                    </div>
                                    <button type="button" onclick="kycV2.toggleExpand('sh', ${idx})" style="padding:6px 14px;font-size:12px;font-weight:600;color:#334155;background:#f1f5f9;border:none;border-radius:8px;cursor:pointer;font-family:inherit;">Hide</button>
                                </div>
                                ${renderFullRecordEditor(w, pathStr, sh, {
                                    isShareholder: true,
                                    isCorporateShareholder: isCorp,
                                    hideDocumentUploads: true,
                                    shareClassMode: cap.shareClass,
                                    maxOrdinaryPct: maxOrd,
                                    maxPreferencePct: maxPref,
                                    shIdx: idx
                                })}
                            </div>
                        </td>
                    </tr>
                ` : ''}
            `;
        };

        return `
            <div style="text-align:center;max-width:680px;margin:8px auto 12px;">
                <h2 style="margin:0 0 6px;font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">Shareholder Identity, Share Allocation &amp; Contact Details</h2>
                <p style="margin:0;font-size:13.5px;color:#64748b;line-height:1.5;">
                    Provide the identification or entity registration details, residential or registered address, email address, and shareholding allocation for your
                    <strong>${indEntries.length} individual</strong>${corpEntries.length > 0 ? ` and <strong>${corpEntries.length} corporate</strong>` : ''} shareholder${shs.length === 1 ? '' : 's'}.
                </p>
            </div>

            <!-- Configured Share Capital Summary Bar -->
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;font-size:12px;color:#475569;">
                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
                    <strong style="color:#0f172a;">Configured Share Capital:</strong>
                    <strong class="sc-kyc-mono" style="color:#0f172a;">${esc(cap.currency)} ${fmtMoney(cap.totalAmount)}</strong>
                    ${cap.ordOn ? `<span style="color:#cbd5e1;">·</span><span class="sc-kyc-mono">${fmtIntOrDec(cap.ordShares)} Ordinary (${esc(cap.currency)} ${fmtMoney(cap.ordAmount)})</span>` : ''}
                    ${cap.prefOn ? `<span style="color:#cbd5e1;">·</span><span class="sc-kyc-mono">${fmtIntOrDec(cap.prefShares)} Preference (${esc(cap.currency)} ${fmtMoney(cap.prefAmount)})</span>` : ''}
                </div>
                <div style="display:flex;align-items:center;gap:8px;">
                    ${cap.ordOn ? `<span class="sc-kyc-mono" style="padding:4px 10px;border-radius:8px;font-weight:700;border:1px solid ${ordTotalPct === 100 ? '#a7f3d0' : '#fde68a'};background:${ordTotalPct === 100 ? '#ecfdf5' : '#fffbeb'};color:${ordTotalPct === 100 ? '#047857' : '#b45309'};">${cap.prefOn ? 'Ord ' : 'Total shares '}${ordTotalPct}% / 100%</span>` : ''}
                    ${cap.prefOn ? `<span class="sc-kyc-mono" style="padding:4px 10px;border-radius:8px;font-weight:700;border:1px solid ${prefTotalPct === 100 ? '#a7f3d0' : '#fde68a'};background:${prefTotalPct === 100 ? '#ecfdf5' : '#fffbeb'};color:${prefTotalPct === 100 ? '#047857' : '#b45309'};">${cap.ordOn ? 'Pref ' : 'Total shares '}${prefTotalPct}% / 100%</span>` : ''}
                </div>
            </div>

            ${indEntries.length > 0 ? `
                <div class="sc-kyc-card">
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <div style="width:36px;height:36px;border-radius:10px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;">${SVG.users}</div>
                            <div>
                                <h3 style="margin:0;font-size:15.5px;font-weight:700;color:#0f172a;">Individual Shareholders (${indEntries.length})</h3>
                                <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Upload each individual shareholder's ID and address proof and enter their email, contact number, and share %.</p>
                            </div>
                        </div>
                        <span class="sc-kyc-mono" style="font-size:12px;font-weight:600;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:6px 12px;">${indDone} of ${indEntries.length} completed</span>
                    </div>
                    <div style="overflow-x:auto;padding-top:4px;">
                        <table class="sc-kyc-table" style="min-width:900px;">
                            <thead>
                                <tr>
                                    <th style="width:22%;">Individual Shareholder</th>
                                    <th style="width:36%;">Documents (OCR)</th>
                                    <th style="width:23%;">Email &amp; Contact</th>
                                    <th style="width:11%;text-align:right;">Allocation</th>
                                    <th style="width:8%;text-align:right;">Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${indEntries.map(({ sh, idx }) => renderShRow(sh, idx)).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : ''}

            ${corpEntries.length > 0 ? `
                <div class="sc-kyc-card">
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
                        <div style="display:flex;align-items:center;gap:10px;">
                            <div style="width:36px;height:36px;border-radius:10px;background:#fffbeb;color:#b45309;border:1px solid #fde68a;display:flex;align-items:center;justify-content:center;">${SVG.building}</div>
                            <div>
                                <h3 style="margin:0;font-size:15.5px;font-weight:700;color:#0f172a;">Corporate Shareholders (${corpEntries.length})</h3>
                                <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Upload corporate entity documents (COI / BizFile, Address Proof, M&amp;A, Ownership Chart) along with Authorised Representative and UBO documents directly in the table.</p>
                            </div>
                        </div>
                        <span class="sc-kyc-mono" style="font-size:12px;font-weight:600;color:#475569;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:6px 12px;">${corpDone} of ${corpEntries.length} completed</span>
                    </div>

                    <div style="margin:14px 0;background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:10px 14px;font-size:12px;color:#78350f;display:flex;align-items:flex-start;gap:8px;">
                        <span style="flex-shrink:0;margin-top:2px;">${SVG.doc}</span>
                        <span><strong>Corporate shareholder &amp; UBO requirement:</strong> Please upload the <strong>COI / BizFile</strong>, <strong>M&amp;A / Constitution</strong>, <strong>Ownership Chart</strong>, <strong>Authorised Representative</strong>, and <strong>Ultimate Beneficial Owner (UBO)</strong> documents directly under each corporate shareholder below.</span>
                    </div>

                    <div style="overflow-x:auto;">
                        <table class="sc-kyc-table" style="min-width:920px;">
                            <thead>
                                <tr>
                                    <th style="width:22%;">Corporate Shareholder</th>
                                    <th style="width:36%;">Documents (OCR)</th>
                                    <th style="width:23%;">Email &amp; Contact</th>
                                    <th style="width:11%;text-align:right;">Allocation / Role</th>
                                    <th style="width:8%;text-align:right;">Details</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${corpEntries.map(({ sh, idx }) => renderShRow(sh, idx)).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : ''}

            <!-- Total Issued Share Capital Summary -->
            <div class="sc-kyc-card" style="padding:18px 24px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:16px;">
                <div>
                    <div style="font-size:15px;font-weight:700;color:#0f172a;">Total issued share capital</div>
                    <div style="font-size:12px;color:#64748b;margin-top:2px;">Combined allocation across all shareholders</div>
                </div>
                <div style="text-align:right;" class="sc-kyc-mono">
                    ${cap.shareClass === 'Ordinary & Preference' ? `
                        <div style="font-size:14.5px;font-weight:800;color:#0f172a;">${ordTotalPct}% <span style="font-size:11px;color:#64748b;">Ord</span> · ${prefTotalPct}% <span style="font-size:11px;color:#64748b;">Pref</span></div>
                        <div style="font-size:12px;color:#64748b;margin-top:2px;">${fmtIntOrDec((cap.ordShares * ordTotalPct) / 100 + (cap.prefShares * prefTotalPct) / 100)} shares · ${esc(cap.currency)} ${fmtMoney((cap.ordAmount * ordTotalPct) / 100 + (cap.prefAmount * prefTotalPct) / 100)}</div>
                    ` : `
                        <div style="font-size:18px;font-weight:800;color:#0f172a;">${cap.prefOn ? prefTotalPct : ordTotalPct}%</div>
                        <div style="font-size:12px;color:#64748b;margin-top:2px;">${fmtIntOrDec(cap.prefOn ? (cap.prefShares * prefTotalPct) / 100 : (cap.ordShares * ordTotalPct) / 100)} shares · ${esc(cap.currency)} ${fmtMoney(cap.prefOn ? (cap.prefAmount * prefTotalPct) / 100 : (cap.ordAmount * ordTotalPct) / 100)}</div>
                    `}
                </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-top:8px;">
                <span style="font-size:12px;color:#64748b;">${totalDone} of ${shs.length} shareholder${shs.length === 1 ? '' : 's'} completed</span>
                <button type="button" class="sc-kyc-cta" onclick="wizard.nextStep2SubStep()">
                    <span>Continue to Nominee Check</span>
                    ${SVG.chevronRight}
                </button>
            </div>
        `;
    }

    // --- STEP 4: NOMINEE SHAREHOLDER DECLARATION ---
    function renderNomineeStep(w) {
        const companyName = (w.data.names && w.data.names[0]) ? w.data.names[0] : (w.data.companyName || 'the company');
        const hasNom = !!w.data.hasNomineeShareholders;
        const entries = w.data.nomineeShareholderEntries || [];
        const shs = w.data.shareholders || [];
        const cap = getShareCapitalState(w);
        const allValid = !hasNom || (entries.length > 0 && entries.every(e => isNomineeEntryValid(e, shs)));

        return `
            <div style="text-align:center;max-width:680px;margin:8px auto 12px;">
                <h2 style="margin:0 0 6px;font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">Nominee Shareholder Declaration</h2>
                <p style="margin:0;font-size:13.5px;color:#64748b;line-height:1.5;">Indicate whether any shareholder holds shares on behalf of a nominator. If applicable, provide the nominator's identification details, address proof, and contact information for <strong style="color:#0f172a;">${esc(companyName)}</strong>.</p>
            </div>

            <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:20px;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
                    <div style="display:flex;align-items:center;gap:12px;">
                        <div style="width:38px;height:38px;border-radius:10px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;">${SVG.userCheck}</div>
                        <div>
                            <h3 style="margin:0;font-size:16px;font-weight:700;color:#0f172a;">Nominee Shareholder Declaration</h3>
                            <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Select any shareholder acting as a nominee and upload Nominator KYC via OCR</p>
                        </div>
                    </div>
                    <button type="button" onclick="wizard.goToStep2SubStep(2)" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit Shareholders</button>
                </div>

                <label style="display:flex;align-items:flex-start;gap:12px;padding:16px;border-radius:12px;border:1px solid #e2e8f0;background:#f8fafc;cursor:pointer;">
                    <input type="checkbox" ${hasNom ? 'checked' : ''} onchange="kycV2.toggleHasNominees(this.checked)" style="margin-top:2px;width:16px;height:16px;accent-color:#2563eb;cursor:pointer;">
                    <div>
                        <div style="font-size:13.5px;font-weight:700;color:#0f172a;">Yes, one or more shareholders is a Nominee Shareholder</div>
                        <div style="font-size:12px;color:#64748b;margin-top:3px;line-height:1.45;">Check this box if any shareholder holds shares on behalf of a nominator or beneficial owner. Leave unchecked if every shareholder holds shares on their own behalf.</div>
                    </div>
                </label>

                ${hasNom ? `
                    <div style="display:flex;flex-direction:column;gap:22px;padding-top:16px;border-top:1px solid #f1f5f9;">
                        ${entries.map((entry, idx) => {
                            const selectedSh = shs.find(s => s.id === entry.nomineeShareholderId);
                            const nomRec = entry.nominatorRecord || {};
                            const nomComplete = isRecordComplete(nomRec, false);
                            const nomPath = `nom:${idx}`;
                            return `
                                <div style="${idx > 0 ? 'padding-top:20px;border-top:1px solid #e2e8f0;' : ''}display:flex;flex-direction:column;gap:16px;">
                                    <div style="display:flex;align-items:center;justify-content:space-between;">
                                        <h4 style="margin:0;font-size:14px;font-weight:700;color:#0f172a;">Nominee Shareholder ${idx + 1}</h4>
                                        <button type="button" onclick="kycV2.removeNomineeEntry(${idx})" style="display:inline-flex;align-items:center;gap:4px;background:none;border:none;color:#64748b;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;" onmouseover="this.style.color='#e11d48'" onmouseout="this.style.color='#64748b'">${SVG.trash}<span>Remove</span></button>
                                    </div>

                                    <div class="sc-kyc-grid-2">
                                        <div>
                                            <label class="sc-kyc-label">Select Nominee Shareholder (from List)</label>
                                            <select class="sc-kyc-select" onchange="kycV2.updateNomineeEntry(${idx}, 'nomineeShareholderId', this.value)">
                                                <option value="">Select a shareholder from the list...</option>
                                                ${shs.map(s => {
                                                    const isC = s.slotType === 'corporate_shareholder' || s.type === 'corporate';
                                                    return `<option value="${esc(s.id)}" ${entry.nomineeShareholderId === s.id ? 'selected' : ''}>${esc(s.fullName || slotLabel(s))} (${isC ? `Corporate ${s.slotIndex || 1}` : `Individual ${s.slotIndex || 1}`}${s.idNumber ? ` · ${s.idType}: ${s.idNumber}` : ''} · ${esc(formatShareholderAllocLabel(s, cap))})</option>`;
                                                }).join('')}
                                            </select>
                                        </div>
                                        <div>
                                            <label class="sc-kyc-label">Nominator Entity Type</label>
                                            <select class="sc-kyc-select" onchange="kycV2.updateNomineeEntry(${idx}, 'nominatorType', this.value)">
                                                <option value="individual" ${entry.nominatorType !== 'corporate' ? 'selected' : ''}>Individual Nominator</option>
                                                <option value="corporate" ${entry.nominatorType === 'corporate' ? 'selected' : ''}>Corporate / Legal Entity Nominator</option>
                                            </select>
                                        </div>
                                    </div>

                                    ${selectedSh ? `
                                        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:12px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;font-size:12px;">
                                            <div>
                                                <strong style="color:#0f172a;display:block;">Nominee Shareholder: ${esc(selectedSh.fullName || slotLabel(selectedSh))}</strong>
                                                <span class="sc-kyc-mono" style="color:#64748b;">${esc(selectedSh.idType || 'ID')}: ${esc(selectedSh.idNumber || 'Pending ID')} · ${esc(formatShareholderAllocLabel(selectedSh, cap))}</span>
                                            </div>
                                            <span style="font-weight:700;color:${nomComplete ? '#047857' : '#b45309'};">${nomComplete ? '✓ Nominator KYC Complete' : 'Complete Nominator details below'}</span>
                                        </div>

                                        <div>
                                            <h5 style="margin:0 0 2px;font-size:13.5px;font-weight:700;color:#0f172a;">Nominator Details (ID, Address Proof, Email &amp; Contact via OCR)</h5>
                                            <p style="margin:0 0 14px;font-size:12px;color:#64748b;">Upload the nominator's identity document and proof of address to auto-fill particulars via OCR, then verify email and contact number.</p>
                                            ${renderFullRecordEditor(w, nomPath, nomRec, {
                                                isShareholder: false,
                                                isCorporateShareholder: entry.nominatorType === 'corporate',
                                                hideDocumentUploads: false
                                            })}
                                        </div>
                                    ` : `
                                        <div style="padding:12px 14px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a;font-size:12px;color:#78350f;display:flex;align-items:center;gap:8px;">
                                            ${SVG.warn}
                                            <span>Select a shareholder from the dropdown above to enter the Nominator's details.</span>
                                        </div>
                                    `}
                                </div>
                            `;
                        }).join('')}

                        ${shs.length > entries.length ? `
                            <div>
                                <button type="button" onclick="kycV2.addNomineeEntry()" style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;font-size:12px;font-weight:600;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;cursor:pointer;font-family:inherit;">
                                    ${SVG.plus}<span>Add Another Nominee Shareholder</span>
                                </button>
                            </div>
                        ` : ''}
                    </div>
                ` : ''}
            </div>

            ${hasNom && entries.some(e => e.nomineeShareholderId) ? `
                <div class="sc-kyc-card">
                    <div style="padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid #f1f5f9;">
                        <h3 style="margin:0;font-size:14px;font-weight:700;color:#0f172a;">Nominee Shareholders &amp; Nominators List (${entries.filter(e => e.nomineeShareholderId).length})</h3>
                        <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Summary of declared nominee shareholders and their nominators for statutory RONS maintenance.</p>
                    </div>
                    <div style="overflow-x:auto;">
                        <table class="sc-kyc-table">
                            <thead>
                                <tr>
                                    <th>Nominee Shareholder</th>
                                    <th>Nominator Name</th>
                                    <th>Nominator ID / UEN</th>
                                    <th>Nominator Address</th>
                                    <th>Email &amp; Contact</th>
                                    <th style="text-align:right;">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${entries.map((e, i) => {
                                    const s = shs.find(x => x.id === e.nomineeShareholderId);
                                    if (!s) return '';
                                    const nr = e.nominatorRecord || {};
                                    const ready = isNomineeEntryValid(e, shs);
                                    return `
                                        <tr>
                                            <td>
                                                <div style="font-weight:700;color:#0f172a;">${esc(s.fullName || slotLabel(s))}</div>
                                                <div style="font-size:11px;color:#64748b;">${esc(formatShareholderAllocLabel(s, cap))}</div>
                                            </td>
                                            <td>
                                                <div style="font-weight:700;color:#0f172a;">${esc(nr.fullName || `Nominator ${i + 1}`)}</div>
                                                <div style="font-size:11px;color:#64748b;">${e.nominatorType === 'corporate' ? 'Corporate Nominator' : 'Individual Nominator'}</div>
                                            </td>
                                            <td class="sc-kyc-mono">${nr.idNumber ? `${esc(nr.idType)}: ${esc(nr.idNumber)}` : '—'}</td>
                                            <td style="max-width:200px;color:#475569;">${esc(formatAddress(nr))}</td>
                                            <td>
                                                <div>${esc(nr.email || '—')}</div>
                                                <div class="sc-kyc-mono" style="font-size:11px;color:#64748b;">${nr.phoneNumber ? `${esc(nr.phoneCountryCode || '+65')} ${esc(nr.phoneNumber)}` : '—'}</div>
                                            </td>
                                            <td style="text-align:right;font-weight:700;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Pending'}</td>
                                        </tr>
                                    `;
                                }).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
            ` : ''}

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-top:8px;">
                <span style="font-size:12px;color:#64748b;">
                    ${hasNom ? (allValid ? `${entries.length} nominee declaration${entries.length === 1 ? '' : 's'} completed. Next: select Financial Year End.` : 'Select the nominee shareholder from the dropdown and complete all Nominator details.') : 'No nominee shareholders declared. Next: select Financial Year End.'}
                </span>
                <button type="button" class="sc-kyc-cta" onclick="wizard.nextStep2SubStep()">
                    <span>Continue to FYE</span>
                    ${SVG.chevronRight}
                </button>
            </div>
        `;
    }

    // --- STEP 5: FINANCIAL YEAR END (FYE) ---
    function renderFyeStep(w) {
        const companyName = (w.data.names && w.data.names[0]) ? w.data.names[0] : (w.data.companyName || 'the company');
        const startDate = parseStartDate(w.data.submissionDate);
        const fyeOpts = getValidFyeOptions(startDate);
        const defaultFye = pickDefaultFye(fyeOpts);
        const activeIso = (w.data.financialYearEnd && isValidFyeIso(w.data.financialYearEnd, startDate))
            ? w.data.financialYearEnd
            : (w.data.fyeDate && isValidFyeIso(w.data.fyeDate, startDate) ? w.data.fyeDate : defaultFye);

        w.data.financialYearEnd = activeIso;
        w.data.fyeDate = activeIso;

        const selectedOpt = fyeOpts.find(o => o.isoDate === activeIso) || fyeOpts[0] || { displayLabel: '—', recurringLabel: '—', durationText: '—', year: new Date().getFullYear() + 1 };
        const years = Array.from(new Set(fyeOpts.map(o => o.year)));
        const selYear = selectedOpt.year;
        const dayMonthOpts = fyeOpts.filter(o => o.year === selYear);
        const fyeValid = isValidFyeIso(activeIso, startDate);

        return `
            <div style="text-align:center;max-width:680px;margin:8px auto 12px;">
                <h2 style="margin:0 0 6px;font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">Financial Year End (FYE)</h2>
                <p style="margin:0;font-size:13.5px;color:#64748b;line-height:1.5;">Select the first Financial Year End date for <strong style="color:#0f172a;">${esc(companyName)}</strong>.</p>
            </div>

            <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:20px;">
                <div style="display:flex;align-items:center;gap:12px;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
                    <div style="width:38px;height:38px;border-radius:10px;background:#eff6ff;color:#2563eb;display:flex;align-items:center;justify-content:center;">${SVG.calendar}</div>
                    <div>
                        <h3 style="margin:0;font-size:16px;font-weight:700;color:#0f172a;">Financial Year End (FYE)</h3>
                        <p style="margin:2px 0 0;font-size:12px;color:#64748b;">The first financial year must not exceed 18 months from the date of incorporation.</p>
                    </div>
                </div>

                <div class="sc-kyc-grid-2">
                    <div>
                        <label class="sc-kyc-label" for="sc-fye-dm">Financial Year End (Day &amp; Month)</label>
                        <select id="sc-fye-dm" class="sc-kyc-select" style="font-weight:600;" onchange="kycV2.updateFyeIso(this.value)">
                            ${dayMonthOpts.map(o => `<option value="${o.isoDate}" ${o.isoDate === activeIso ? 'selected' : ''}>${esc(o.dayMonthLabel)}</option>`).join('')}
                        </select>
                    </div>
                    <div>
                        <label class="sc-kyc-label" for="sc-fye-yr">Financial Year End Year</label>
                        <select id="sc-fye-yr" class="sc-kyc-select sc-kyc-mono" style="font-weight:600;" onchange="kycV2.updateFyeYear(this.value)">
                            ${years.map(y => `<option value="${y}" ${y === selYear ? 'selected' : ''}>${y}</option>`).join('')}
                        </select>
                    </div>
                </div>

                <div class="sc-kyc-grid-3" style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 18px;">
                    <div>
                        <span style="font-size:11.5px;color:#64748b;display:block;">Selected First Financial Year End</span>
                        <strong class="sc-kyc-mono" style="font-size:14.5px;color:#0f172a;margin-top:2px;display:block;">${esc(selectedOpt.displayLabel)}</strong>
                    </div>
                    <div>
                        <span style="font-size:11.5px;color:#64748b;display:block;">Recurring Annual FYE</span>
                        <strong style="font-size:14.5px;color:#0f172a;margin-top:2px;display:block;">${esc(selectedOpt.recurringLabel)} each year</strong>
                    </div>
                    <div>
                        <span style="font-size:11.5px;color:#64748b;display:block;">First Financial Period</span>
                        <strong class="sc-kyc-mono" style="font-size:14.5px;color:#0f172a;margin-top:2px;display:block;">${esc(selectedOpt.durationText)}</strong>
                    </div>
                </div>
            </div>

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-top:8px;">
                <span style="font-size:12px;color:#64748b;">
                    ${fyeValid ? `First FYE ${esc(selectedOpt.displayLabel)} selected. Next: confirm registrable controllers.` : 'Select a valid Financial Year End (≤ 18 months).'}
                </span>
                <button type="button" class="sc-kyc-cta" onclick="wizard.nextStep2SubStep()">
                    <span>Continue to Controllers</span>
                    ${SVG.chevronRight}
                </button>
            </div>
        `;
    }

    // --- STEP 6: REGISTER OF REGISTRABLE CONTROLLERS (RORC) ---
    function renderControllersStep(w) {
        const companyName = (w.data.names && w.data.names[0]) ? w.data.names[0] : (w.data.companyName || 'the company');
        const dirs = w.data.directors || [];
        const shs = w.data.shareholders || [];
        const cap = getShareCapitalState(w);
        const autoCtrls = getQualifyingAutoControllers(w);
        const hasAdd = !!w.data.hasAdditionalControllers;
        const addCtrls = w.data.additionalControllers || [];
        const totalCtrls = autoCtrls.length + (hasAdd ? addCtrls.length : 0);

        return `
            <div style="text-align:center;max-width:680px;margin:8px auto 12px;">
                <h2 style="margin:0 0 6px;font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">Register of Registrable Controllers</h2>
                <p style="margin:0;font-size:13.5px;color:#64748b;line-height:1.5;">
                    Under ACRA requirements, any individual or entity holding <strong>more than 25%</strong> of the issued share capital or voting rights, or otherwise exercising significant control over the company, may be considered a registrable controller for <strong style="color:#0f172a;">${esc(companyName)}</strong>.
                </p>
            </div>

            <!-- RORC Summary Table -->
            <div class="sc-kyc-card">
                <div style="padding-bottom:12px;margin-bottom:12px;border-bottom:1px solid #f1f5f9;">
                    <h3 style="margin:0;font-size:14.5px;font-weight:700;color:#0f172a;">Register of Registrable Controllers (RORC) List (${totalCtrls})</h3>
                    <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Consolidated register of all qualifying shareholders (≥ 25%) and additional appointed controllers.</p>
                </div>
                ${totalCtrls > 0 ? `
                    <div style="overflow-x:auto;">
                        <table class="sc-kyc-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>ID / Passport / UEN</th>
                                    <th>Address</th>
                                    <th>Email</th>
                                    <th>Contact</th>
                                    <th style="text-align:right;">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${autoCtrls.map((sh, i) => {
                                    const ready = isRecordComplete(sh, true, cap.shareClass);
                                    const isCorp = sh.slotType === 'corporate_shareholder' || sh.type === 'corporate';
                                    return `
                                        <tr>
                                            <td>
                                                <div style="font-weight:700;color:#0f172a;">${esc(sh.fullName || `Controller ${i + 1}`)}</div>
                                                <div style="font-size:11px;color:#64748b;">≥ 25% Shareholding (${esc(formatShareholderAllocLabel(sh, cap))})</div>
                                            </td>
                                            <td class="sc-kyc-mono">${sh.idNumber ? `${esc(sh.idType)}: ${esc(sh.idNumber)}` : '—'}</td>
                                            <td style="max-width:220px;color:#475569;">${esc(formatAddress(sh))}</td>
                                            <td>${isCorp ? '—' : esc(sh.email || '—')}</td>
                                            <td class="sc-kyc-mono">${isCorp ? '—' : (sh.phoneNumber ? `${esc(sh.phoneCountryCode || '+65')} ${esc(sh.phoneNumber)}` : '—')}</td>
                                            <td style="text-align:right;font-weight:700;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Pending'}</td>
                                        </tr>
                                    `;
                                }).join('')}
                                ${hasAdd ? addCtrls.map((c, i) => {
                                    const p = c.sourceType === 'existing_director' ? dirs.find(d => d.id === c.directorId) : c.personRecord;
                                    const ready = isAdditionalControllerValid(c, dirs);
                                    return `
                                        <tr>
                                            <td>
                                                <div style="font-weight:700;color:#0f172a;">${esc(p?.fullName || `Additional Controller ${i + 1}`)}</div>
                                                <div style="font-size:11px;color:#64748b;">${c.sourceType === 'existing_director' ? 'Existing Director' : (c.sourceType === 'new_person' ? 'New Individual' : 'Pending selection')} · ${esc(getControlBasisLabel(c.controlBasis))}</div>
                                            </td>
                                            <td class="sc-kyc-mono">${p?.idNumber ? `${esc(p.idType)}: ${esc(p.idNumber)}` : '—'}</td>
                                            <td style="max-width:220px;color:#475569;">${p ? esc(formatAddress(p)) : '—'}</td>
                                            <td>${esc(p?.email || '—')}</td>
                                            <td class="sc-kyc-mono">${p?.phoneNumber ? `${esc(p.phoneCountryCode || '+65')} ${esc(p.phoneNumber)}` : '—'}</td>
                                            <td style="text-align:right;font-weight:700;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Pending'}</td>
                                        </tr>
                                    `;
                                }).join('') : ''}
                            </tbody>
                        </table>
                    </div>
                ` : `<p style="margin:0;font-size:12px;color:#64748b;">No registrable controllers listed yet.</p>`}
            </div>

            <!-- Qualifying Shareholder Controllers (>= 25%) Accordion -->
            <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:14px;">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding-bottom:14px;border-bottom:1px solid #f1f5f9;">
                    <div style="display:flex;align-items:center;gap:12px;">
                        <div style="width:38px;height:38px;border-radius:10px;background:#ecfdf5;color:#047857;display:flex;align-items:center;justify-content:center;">${SVG.shield}</div>
                        <div>
                            <h3 style="margin:0;font-size:15.5px;font-weight:700;color:#0f172a;">Shareholder Controllers (≥ 25% Share Capital)</h3>
                            <p style="margin:2px 0 0;font-size:12px;color:#64748b;">Automatically identified from your shareholder allocation table.</p>
                        </div>
                    </div>
                    <button type="button" onclick="wizard.goToStep2SubStep(2)" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Adjust Share %</button>
                </div>

                ${autoCtrls.length > 0 ? autoCtrls.map((sh, i) => {
                    const shIdx = shs.findIndex(x => x.id === sh.id);
                    const isOpen = !!uiState.expandedAutoControllers[sh.id];
                    const isCorp = sh.slotType === 'corporate_shareholder' || sh.type === 'corporate';
                    const shPath = `sh:${shIdx}`;
                    return `
                        <div style="border-bottom:1px solid #f1f5f9;padding-bottom:10px;">
                            <button type="button" onclick="kycV2.toggleExpand('autoCtrl', '${esc(sh.id)}')" style="width:100%;background:none;border:none;padding:10px 8px;border-radius:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;font-family:inherit;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
                                <div>
                                    <div style="font-size:13.5px;font-weight:700;color:#0f172a;">Controller ${i + 1}${sh.fullName ? ` — ${esc(sh.fullName)}` : ' Details'}</div>
                                    <div style="font-size:11.5px;color:#64748b;margin-top:2px;">${isOpen ? 'Click Hide to collapse details' : 'Auto-filled from shareholder details · Click Open to view or edit'}</div>
                                </div>
                                <div style="display:flex;align-items:center;gap:10px;">
                                    <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:#047857;">${SVG.checkCircle}<span>Registrable Controller (${esc(formatShareholderAllocLabel(sh, cap))})</span></span>
                                    <span style="font-size:12px;font-weight:600;color:#2563eb;">${isOpen ? 'Hide ⌃' : 'Open ⌄'}</span>
                                </div>
                            </button>
                            ${isOpen && shIdx >= 0 ? `
                                <div style="padding:14px 12px 6px;">
                                    ${renderFullRecordEditor(w, shPath, sh, {
                                        isShareholder: false,
                                        isCorporateShareholder: isCorp,
                                        hideDocumentUploads: true
                                    })}
                                </div>
                            ` : ''}
                        </div>
                    `;
                }).join('') : `
                    <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:10px;padding:13px 16px;display:flex;align-items:flex-start;gap:10px;font-size:12px;color:#78350f;">
                        <span style="flex-shrink:0;margin-top:1px;">${SVG.warn}</span>
                        <div>
                            <strong style="display:block;">No shareholder holds 25% or more of the share capital</strong>
                            <span>Under ACRA regulations, if no individual holds ≥ 25% share capital directly, please select “Yes” below to appoint an existing Director or another individual exercising significant control.</span>
                        </div>
                    </div>
                `}
            </div>

            <!-- Additional Controllers Toggle & Multi-entry Form -->
            <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:18px;">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;">
                    <div>
                        <h3 style="margin:0;font-size:15.5px;font-weight:700;color:#0f172a;">Will there be any more controller?</h3>
                        <p style="margin:3px 0 0;font-size:12px;color:#64748b;">Include any additional person who holds ≥ 25% indirect control, has the right to appoint or remove directors, or exercises executive control.</p>
                    </div>
                    <div style="display:inline-flex;gap:4px;padding:4px;background:#f1f5f9;border:1px solid #e2e8f0;border-radius:10px;">
                        <button type="button" onclick="kycV2.toggleHasAdditionalControllers(false)" style="padding:7px 16px;font-size:12px;font-weight:600;border:none;border-radius:7px;cursor:pointer;font-family:inherit;background:${!hasAdd ? '#ffffff' : 'transparent'};color:${!hasAdd ? '#0f172a' : '#64748b'};box-shadow:${!hasAdd ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'};">No</button>
                        <button type="button" onclick="kycV2.toggleHasAdditionalControllers(true)" style="padding:7px 16px;font-size:12px;font-weight:600;border:none;border-radius:7px;cursor:pointer;font-family:inherit;background:${hasAdd ? '#ffffff' : 'transparent'};color:${hasAdd ? '#0f172a' : '#64748b'};box-shadow:${hasAdd ? '0 1px 2px rgba(0,0,0,0.06)' : 'none'};">Yes, add controller</button>
                    </div>
                </div>

                ${hasAdd ? `
                    <div style="display:flex;flex-direction:column;gap:20px;padding-top:16px;border-top:1px solid #f1f5f9;">
                        ${addCtrls.map((c, idx) => {
                            const linkedDir = c.sourceType === 'existing_director' ? dirs.find(d => d.id === c.directorId) : null;
                            const dirReady = linkedDir ? isRecordComplete(linkedDir, false) : false;
                            const isLinked = c.sourceType === 'existing_director' && !!linkedDir;
                            const showBody = !isLinked || !!uiState.expandedAddControllers[c.id];
                            return `
                                <div style="${idx > 0 ? 'padding-top:18px;border-top:1px solid #e2e8f0;' : ''}display:flex;flex-direction:column;gap:14px;">
                                    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
                                        ${isLinked ? `
                                            <button type="button" onclick="kycV2.toggleExpand('addCtrl', '${esc(c.id)}')" style="flex:1;background:none;border:none;padding:6px 8px;border-radius:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;cursor:pointer;text-align:left;font-family:inherit;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
                                                <div>
                                                    <div style="font-size:13.5px;font-weight:700;color:#0f172a;">Additional Controller ${idx + 1} — ${esc(linkedDir.fullName || slotLabel(linkedDir))}</div>
                                                    <div style="font-size:11.5px;color:#64748b;">${showBody ? 'Click Hide to collapse details' : `Auto-filled from ${esc(slotLabel(linkedDir))} · Click Open to view or edit`}</div>
                                                </div>
                                                <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:#047857;">${SVG.checkCircle}<span>Existing Director (${showBody ? 'Hide ⌃' : 'Open ⌄'})</span></span>
                                            </button>
                                        ` : `<h4 style="margin:0;font-size:14px;font-weight:700;color:#0f172a;">Additional Controller ${idx + 1}</h4>`}
                                        <button type="button" onclick="kycV2.removeControllerEntry(${idx})" style="display:inline-flex;align-items:center;gap:4px;background:none;border:none;color:#64748b;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;" onmouseover="this.style.color='#e11d48'" onmouseout="this.style.color='#64748b'">${SVG.trash}<span>Remove</span></button>
                                    </div>

                                    ${showBody ? `
                                        <div class="sc-kyc-grid-2">
                                            <div>
                                                <label class="sc-kyc-label">Select Controller (Existing Director or New Person)</label>
                                                <select class="sc-kyc-select" onchange="kycV2.updateControllerEntry(${idx}, 'selection', this.value)">
                                                    <option value="">Select existing director or add new person...</option>
                                                    ${dirs.length ? `
                                                        <optgroup label="Existing Directors">
                                                            ${dirs.map(d => `<option value="${esc(d.id)}" ${c.selection === d.id ? 'selected' : ''}>Existing Director — ${esc(d.fullName || slotLabel(d))} (${esc(d.idType)}${d.idNumber ? `: ${esc(d.idNumber)}` : ''})</option>`).join('')}
                                                        </optgroup>
                                                    ` : ''}
                                                    <optgroup label="New Individual">
                                                        <option value="new_person" ${c.selection === 'new_person' ? 'selected' : ''}>+ Add a New Person as Controller (OCR &amp; Contact Capture)</option>
                                                    </optgroup>
                                                </select>
                                            </div>
                                            <div>
                                                <label class="sc-kyc-label">Nature of Significant Control</label>
                                                <select class="sc-kyc-select" onchange="kycV2.updateControllerEntry(${idx}, 'controlBasis', this.value)">
                                                    <option value="indirect_ownership" ${c.controlBasis === 'indirect_ownership' ? 'selected' : ''}>Holds ≥ 25% indirect shares or voting rights</option>
                                                    <option value="appoint_remove_directors" ${c.controlBasis === 'appoint_remove_directors' ? 'selected' : ''}>Right to appoint or remove majority of directors</option>
                                                    <option value="significant_influence" ${(!c.controlBasis || c.controlBasis === 'significant_influence') ? 'selected' : ''}>Exercises significant influence or control</option>
                                                    <option value="senior_managing_official" ${c.controlBasis === 'senior_managing_official' ? 'selected' : ''}>Senior Managing Official / Executive Director</option>
                                                </select>
                                            </div>
                                        </div>

                                        ${isLinked ? `
                                            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;font-size:12px;">
                                                <div>
                                                    <div style="font-weight:700;color:#0f172a;font-size:13.5px;">${esc(linkedDir.fullName || slotLabel(linkedDir))} <span style="color:#94a3b8;">·</span> <span style="font-weight:500;color:#64748b;">${esc(slotLabel(linkedDir))}</span></div>
                                                    <div style="color:#475569;margin-top:4px;"><span class="sc-kyc-mono">${esc(linkedDir.idType)}: ${esc(linkedDir.idNumber || 'Pending ID')}</span> · ${esc(formatAddress(linkedDir))}</div>
                                                    <div style="color:#64748b;margin-top:2px;">${esc(linkedDir.email || 'Email pending')} · <span class="sc-kyc-mono">${linkedDir.phoneNumber ? `${esc(linkedDir.phoneCountryCode || '+65')} ${esc(linkedDir.phoneNumber)}` : 'Phone pending'}</span></div>
                                                </div>
                                                <div>
                                                    ${dirReady
                                                        ? `<span style="display:inline-flex;align-items:center;gap:5px;font-weight:600;color:#047857;">${SVG.checkCircle}<span>Director KYC Linked</span></span>`
                                                        : `<button type="button" onclick="kycV2.jumpToDirector('${esc(linkedDir.id)}')" style="background:none;border:none;color:#b45309;font-weight:700;cursor:pointer;font-family:inherit;">Complete Director KYC →</button>`}
                                                </div>
                                            </div>
                                        ` : (c.sourceType === 'new_person' ? renderFullRecordEditor(w, `ctrl:${idx}`, c.personRecord, { hideDocumentUploads: false }) : '')}
                                    ` : ''}
                                </div>
                            `;
                        }).join('')}

                        <div>
                            <button type="button" onclick="kycV2.addControllerEntry()" style="display:inline-flex;align-items:center;gap:6px;padding:8px 14px;font-size:12px;font-weight:600;color:#1d4ed8;background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;cursor:pointer;font-family:inherit;">
                                ${SVG.plus}<span>Add Another Controller</span>
                            </button>
                        </div>
                    </div>
                ` : ''}
            </div>

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px;padding-top:8px;">
                <span style="font-size:12px;color:#64748b;">
                    ${totalCtrls} registrable controller${totalCtrls === 1 ? '' : 's'} recorded (${autoCtrls.length} via ≥ 25% share capital${hasAdd ? ` + ${addCtrls.length} additional` : ''}).
                </span>
                <button type="button" class="sc-kyc-cta" onclick="wizard.nextStep2SubStep()">
                    <span>Proceed to review</span>
                    ${SVG.chevronRight}
                </button>
            </div>
        `;
    }

    // --- STEP 7: REVIEW YOUR DETAILS + SUBMITTED DOSSIER ---
    function renderReviewStep(w) {
        const d = w.data;
        const companyName = (d.names && d.names[0]) ? d.names[0] : (d.companyName || '—');
        const suffix = getEntitySuffix(d.entityType, d.jurisdiction);
        const alt1 = (d.alternativeCompanyName1 || '').trim();
        const alt2 = (d.alternativeCompanyName2 || '').trim();

        const dirs = d.directors || [];
        const shs = d.shareholders || [];
        const counts = getCounts(w);
        const needNomDir = !!d.needNomineeDirector || counts.localDirs === 0;
        const cap = getShareCapitalState(w);
        const ordTotalPct = round2(shs.reduce((s, x) => s + (Number(x.sharePercentage != null ? x.sharePercentage : x.sharePercent) || 0), 0));
        const prefTotalPct = round2(shs.reduce((s, x) => s + (Number(x.preferenceSharePercentage) || 0), 0));
        const capValid = !!cap.currency && (!cap.ordOn || (cap.ordShares > 0 && cap.ordAmount > 0)) && (!cap.prefOn || (cap.prefShares > 0 && cap.prefAmount > 0)) && cap.totalShares > 0 && cap.totalAmount > 0;
        const allocValid = (!cap.ordOn || ordTotalPct === 100) && (!cap.prefOn || prefTotalPct === 100);

        const dirDone = dirs.filter(x => isRecordComplete(x, false)).length;
        const shDone = shs.filter(x => isRecordComplete(x, true, cap.shareClass)).length;
        const dirsAllOk = dirDone === dirs.length;
        const shsAllOk = shDone === shs.length && allocValid;

        const hasNom = !!d.hasNomineeShareholders;
        const nomEntries = d.nomineeShareholderEntries || [];
        const nomAllOk = !hasNom || (nomEntries.length > 0 && nomEntries.every(e => isNomineeEntryValid(e, shs)));

        const startDate = parseStartDate(d.submissionDate);
        const fyeOpts = getValidFyeOptions(startDate);
        const fyeIso = d.financialYearEnd || d.fyeDate || pickDefaultFye(fyeOpts);
        const fyeOpt = fyeOpts.find(o => o.isoDate === fyeIso) || fyeOpts[0];
        const fyeOk = isValidFyeIso(fyeIso, startDate);

        const autoCtrls = getQualifyingAutoControllers(w);
        const hasAdd = !!d.hasAdditionalControllers;
        const addCtrls = d.additionalControllers || [];
        const addCtrlOk = !hasAdd || (addCtrls.length > 0 && addCtrls.every(c => isAdditionalControllerValid(c, dirs)));
        const totalCtrls = autoCtrls.length + (hasAdd ? addCtrls.length : 0);

        const allValid = dirsAllOk && shsAllOk && nomAllOk && capValid && fyeOk && addCtrlOk;
        const confirmed = !!d.declaration?.confirmed;

        // If submitted confirmation view is active
        if (uiState.submittedView) {
            const { localDirs: subLocalDirs, foreignDirs: subForeignDirs, indShs: subIndShs, corpShs: subCorpShs } = getCounts(w);
            const dirSummaryParts = [];
            if (subLocalDirs > 0) dirSummaryParts.push(`${subLocalDirs} Local Resident${subLocalDirs === 1 ? '' : 's'}`);
            if (subForeignDirs > 0) dirSummaryParts.push(`${subForeignDirs} Foreign Resident${subForeignDirs === 1 ? '' : 's'}`);
            return `
                <div id="sc-kyc-submitted-status" style="max-width:800px;margin:0 auto;display:flex;flex-direction:column;gap:20px;">
                    <div class="sc-kyc-card" style="text-align:center;padding:34px 28px;border-radius:22px;border-color:#a7f3d0;background:linear-gradient(180deg,#f0fdf4 0%,#ffffff 45%);">
                        <div style="width:64px;height:64px;border-radius:18px;background:#059669;color:#ffffff;display:flex;align-items:center;justify-content:center;margin:0 auto 18px;box-shadow:0 10px 24px rgba(5,150,105,0.24);">
                            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                        <div style="display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:9999px;background:#dcfce7;color:#166534;font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:10px;">100% Completed · Submitted</div>
                        <h2 style="margin:0 0 10px;font-size:26px;font-weight:800;color:#0f172a;">Application Submitted Globalisor</h2>
                        <p style="margin:0 auto 10px;max-width:560px;font-size:13.5px;color:#334155;line-height:1.6;">
                            Thank you. Your incorporation KYC details and supporting documents for <strong style="color:#0f172a;">${esc(companyName)}</strong> have been securely submitted <strong>Globalisor</strong>.
                        </p>

                        <div style="max-width:560px;margin:18px auto 0;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:16px 20px;text-align:left;font-size:12px;">
                            <div style="display:flex;justify-content:space-between;gap:8px;padding-bottom:8px;">
                                <span style="color:#64748b;">Submission Status:</span>
                                <strong style="color:#047857;">Submitted Globalisor — Compliance Review</strong>
                            </div>
                            <div style="display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid #e2e8f0;">
                                <span style="color:#64748b;">Company Name:</span>
                                <strong style="color:#0f172a;">${esc(companyName)}</strong>
                            </div>
                            <div style="display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid #e2e8f0;">
                                <span style="color:#64748b;">Reference No.:</span>
                                <strong class="sc-kyc-mono" style="color:#1d4ed8;">${esc(d.kycSubmissionRef || 'ACRA-KYC-2026-4102')}</strong>
                            </div>
                            <div style="display:flex;justify-content:space-between;gap:8px;padding:8px 0;border-top:1px solid #e2e8f0;">
                                <span style="color:#64748b;">Submitted Date &amp; Time:</span>
                                <strong style="color:#0f172a;">${esc(d.kycSubmittedAt || 'Just now')}</strong>
                            </div>
                            <div style="display:flex;justify-content:space-between;gap:8px;padding-top:8px;border-top:1px solid #e2e8f0;">
                                <span style="color:#64748b;">Selected Company Structure:</span>
                                <strong style="color:#0f172a;text-align:right;">${esc([...dirSummaryParts, `${subIndShs + subCorpShs} Shareholder${subIndShs + subCorpShs === 1 ? '' : 's'}`].join(' · '))}</strong>
                            </div>
                        </div>
                    </div>

                    <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:14px;">
                        <h3 style="margin:0;font-size:15px;font-weight:800;color:#0f172a;">Next Steps</h3>
                        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;font-size:12px;">
                            <div style="padding:14px;border-radius:12px;background:#eff6ff;border:1px solid #bfdbfe;">
                                <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:6px;">
                                    <span style="font-weight:800;color:#0f172a;">Officer Identity &amp; KYC Verification</span>
                                    <span style="display:inline-flex;align-items:center;padding:2px 8px;border-radius:9999px;background:#1d4ed8;color:#ffffff;font-size:9.5px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;">YOU ARE HERE</span>
                                </div>
                                <div style="color:#334155;line-height:1.5;">Through the secure link, you will be able to provide the required Know Your Customer (KYC) information and supporting documents for the proposed officers and shareholders.</div>
                            </div>
                            <div style="padding:14px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;">
                                <div style="font-weight:800;color:#0f172a;margin-bottom:6px;">Name Reservation, Documents &amp; Digital Signing</div>
                                <div style="color:#475569;line-height:1.5;">After we receive your KYC information, we will reserve your company name with ACRA, prepare your incorporation documents and send them to you for digital signature.</div>
                            </div>
                            <div style="padding:14px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;">
                                <div style="font-weight:800;color:#0f172a;margin-bottom:6px;">ACRA Registration, UEN, BizFile &amp; Constitution</div>
                                <div style="color:#475569;line-height:1.5;">Once the signed documents are received, we will register your company with ACRA and provide you with your Unique Entity Number (UEN), BizFile and company constitution.</div>
                            </div>
                        </div>
                    </div>

                    <div style="display:flex;justify-content:space-between;align-items:center;">
                        <button type="button" onclick="kycV2.editSubmittedKyc()" style="background:none;border:none;color:#475569;font-size:12px;font-weight:600;text-decoration:underline;cursor:pointer;font-family:inherit;">← Edit Submitted KYC Details</button>
                    </div>
                </div>
            `;
        }

        return `
            <div style="text-align:center;max-width:680px;margin:8px auto 12px;">
                <h2 style="margin:0 0 6px;font-size:26px;font-weight:800;letter-spacing:-0.02em;color:#0f172a;">Review Your Details</h2>
                <p style="margin:0;font-size:13.5px;color:#64748b;line-height:1.5;">Verify that all officer counts, OCR-captured IDs, residential addresses, share capital details, emails, and contact details match your selected structure for <strong style="color:#0f172a;">${esc(companyName)}</strong>.</p>
            </div>

            <!-- 1. Proposed & Backup Company Names -->
            <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:14px;">
                <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;border-bottom:1px solid #f1f5f9;">
                    <div>
                        <h3 style="margin:0;font-size:14.5px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                            <span style="color:#2563eb;">${SVG.building}</span>
                            <span>Proposed &amp; Backup Company Names (ACRA Name Reservation)</span>
                        </h3>
                        <p style="margin:3px 0 0;font-size:12px;color:#64748b;">If ACRA finds your primary company name unavailable, similar, or restricted, our filing team automatically proceeds with your 2nd or 3rd choice at no extra charge.</p>
                    </div>
                    ${(alt1 || alt2) ? `<span style="padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;">✓ Backup Names Added</span>` : ''}
                </div>
                <div class="sc-kyc-grid-3">
                    <div style="padding:12px 14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;">
                        <span style="display:block;font-size:11px;font-weight:600;color:#64748b;margin-bottom:4px;">1st Choice (Primary)</span>
                        <strong class="sc-kyc-mono" style="font-size:13.5px;color:#0f172a;">${esc(companyName)}</strong>
                    </div>
                    <div>
                        <label class="sc-kyc-label">2nd Choice (Alternative Name 1)</label>
                        <div style="display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:10px;background:#fff;overflow:hidden;">
                            <input type="text" data-kyc-focus="rev:alt1" value="${esc(d.alternativeCompanyName1 || '')}" placeholder="Optional backup name" oninput="kycV2.updateTopField('alternativeCompanyName1', this.value, false)" style="flex:1;border:none;outline:none;padding:9px 12px;font-size:12.5px;">
                            <span style="padding:0 10px;font-size:11px;font-weight:600;color:#64748b;white-space:nowrap;">${esc(suffix)}</span>
                        </div>
                    </div>
                    <div>
                        <label class="sc-kyc-label">3rd Choice (Alternative Name 2)</label>
                        <div style="display:flex;align-items:center;border:1px solid #cbd5e1;border-radius:10px;background:#fff;overflow:hidden;">
                            <input type="text" data-kyc-focus="rev:alt2" value="${esc(d.alternativeCompanyName2 || '')}" placeholder="Optional backup name" oninput="kycV2.updateTopField('alternativeCompanyName2', this.value, false)" style="flex:1;border:none;outline:none;padding:9px 12px;font-size:12.5px;">
                            <span style="padding:0 10px;font-size:11px;font-weight:600;color:#64748b;white-space:nowrap;">${esc(suffix)}</span>
                        </div>
                    </div>
                </div>
            </div>

            <!-- 2. Structure & Count Verification -->
            <div class="sc-kyc-card">
                <h3 style="margin:0 0 12px;font-size:14.5px;font-weight:700;color:#0f172a;">Structure &amp; Count Verification</h3>
                <div class="sc-kyc-grid-3">
                    <div style="padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;">
                        <div>
                            <span style="font-size:11.5px;color:#64748b;display:block;">Directors</span>
                            <strong class="sc-kyc-mono" style="font-size:14px;color:#0f172a;">${dirDone} / ${dirs.length} Ready</strong>
                            <span style="font-size:11px;color:#64748b;display:block;margin-top:2px;">${counts.localDirs} Local · ${counts.foreignDirs} Foreign</span>
                        </div>
                        ${dirsAllOk ? SVG.checkCircle : SVG.warn}
                    </div>
                    <div style="padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;">
                        <div>
                            <span style="font-size:11.5px;color:#64748b;display:block;">Shareholders</span>
                            <strong class="sc-kyc-mono" style="font-size:14px;color:#0f172a;">${shDone} / ${shs.length} Ready</strong>
                            <span style="font-size:11px;color:#64748b;display:block;margin-top:2px;">${counts.indShs} Individual · ${counts.corpShs} Corporate</span>
                        </div>
                        ${shDone === shs.length ? SVG.checkCircle : SVG.warn}
                    </div>
                    <div style="padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;">
                        <div>
                            <span style="font-size:11.5px;color:#64748b;display:block;">Total Share Capital Allocation</span>
                            <strong class="sc-kyc-mono" style="font-size:14px;color:#0f172a;">${cap.shareClass === 'Ordinary & Preference' ? `Ord ${ordTotalPct}% · Pref ${prefTotalPct}%` : (cap.prefOn ? `${prefTotalPct}% / 100%` : `${ordTotalPct}% / 100%`)}</strong>
                            <span class="sc-kyc-mono" style="font-size:11px;color:#64748b;display:block;margin-top:2px;">${esc(cap.currency)} ${fmtMoney(cap.totalAmount)} · ${fmtIntOrDec(cap.totalShares)} Shares</span>
                        </div>
                        ${(allocValid && capValid) ? SVG.checkCircle : SVG.warn}
                    </div>
                </div>
            </div>

            <!-- 3. Directors Review Card -->
            <div class="sc-kyc-card">
                <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #f1f5f9;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                        <span style="color:#059669;">${SVG.userCheck}</span>
                        <span>Directors (${dirs.length} Selected${(needNomDir && !w.isPortalAdapter) ? ' + 1 Nominee Resident Director' : ''})</span>
                    </h3>
                    <button type="button" onclick="wizard.goToStep2SubStep(0)" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit Directors</button>
                </div>
                <div>
                    ${dirs.map((dir, i) => {
                        const ready = isRecordComplete(dir, false);
                        return `
                            <div style="padding:14px 0;border-bottom:1px solid #f1f5f9;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;font-size:12px;">
                                <div>
                                    <div><strong style="font-size:13.5px;color:#0f172a;">${esc(dir.fullName || 'Incomplete Name')}</strong> <span style="color:#94a3b8;">·</span> <span style="color:#475569;font-weight:500;">${esc(slotLabel(dir))}</span></div>
                                    <div style="color:#475569;margin-top:3px;"><span class="sc-kyc-mono">${esc(dir.idType)}: ${esc(dir.idNumber || 'Pending')}</span> · ${esc(formatAddress(dir))}</div>
                                    <div style="color:#64748b;margin-top:2px;">${esc(dir.email || 'Email Pending')} · <span class="sc-kyc-mono">${dir.phoneNumber ? `${esc(dir.phoneCountryCode || '+65')} ${esc(dir.phoneNumber)}` : 'Phone Pending'}</span></div>
                                </div>
                                <div style="display:flex;align-items:center;gap:12px;">
                                    <span style="font-weight:600;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Missing fields'}</span>
                                    <button type="button" onclick="kycV2.editDirectorFromReview(${i})" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit</button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                    ${(needNomDir && !w.isPortalAdapter) ? `
                        <div style="padding:14px 0 2px;display:flex;justify-content:space-between;align-items:center;font-size:12px;">
                            <div>
                                <strong style="font-size:13.5px;color:#0f172a;display:block;">Nominee Resident Director (Corporate Secretary Pool)</strong>
                                <span style="color:#64748b;">Singapore Citizen / PR · Verified &amp; on file for immediate ACRA Form 45 filing</span>
                            </div>
                            <span style="font-weight:600;color:#047857;">✓ Provided</span>
                        </div>
                    ` : ''}
                </div>
            </div>

            <!-- 4. Shareholders Review Card -->
            <div class="sc-kyc-card">
                <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #f1f5f9;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                        <span style="color:#2563eb;">${SVG.users}</span>
                        <span>Shareholders (${shs.length} Selected)</span>
                    </h3>
                    <button type="button" onclick="wizard.goToStep2SubStep(2)" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit Shareholders</button>
                </div>
                <div>
                    ${shs.map((sh, i) => {
                        const isCorp = sh.slotType === 'corporate_shareholder' || sh.type === 'corporate';
                        const ready = isRecordComplete(sh, true, cap.shareClass);
                        const isNom = hasNom && nomEntries.some(e => e.nomineeShareholderId === sh.id);
                        const reps = isCorp ? getAuthReps(sh) : [];
                        const ubos = isCorp ? getUbos(sh) : [];
                        return `
                            <div style="padding:14px 0;border-bottom:1px solid #f1f5f9;display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:12px;font-size:12px;">
                                <div style="flex:1;min-width:260px;">
                                    <div>
                                        <strong style="font-size:13.5px;color:#0f172a;">${esc(sh.fullName || 'Incomplete Name')}</strong>
                                        <span style="color:#94a3b8;"> · </span>
                                        <span style="color:#475569;font-weight:500;">${esc(slotLabel(sh))}${isNom ? ' · Nominee Shareholder' : ''}</span>
                                        <span style="color:#94a3b8;"> · </span>
                                        <strong class="sc-kyc-mono" style="color:#0f172a;">${esc(formatShareholderAllocLabel(sh, cap))}</strong>
                                    </div>
                                    <div style="color:#475569;margin-top:3px;"><span class="sc-kyc-mono">${esc(sh.idType)}: ${esc(sh.idNumber || 'Pending')}</span> · ${esc(formatAddress(sh))}</div>
                                    ${!isCorp ? `<div style="color:#64748b;margin-top:2px;">${esc(sh.email || 'Email Pending')} · <span class="sc-kyc-mono">${sh.phoneNumber ? `${esc(sh.phoneCountryCode || '+65')} ${esc(sh.phoneNumber)}` : 'Phone Pending'}</span></div>` : `
                                        <div style="font-size:11px;margin-top:4px;color:#64748b;">
                                            <span style="color:${sh.idDocFileName ? '#047857' : '#b45309'};">COI: ${esc(sh.idDocFileName || 'Pending upload')}</span> ·
                                            <span style="color:${sh.maDocFileName ? '#047857' : '#b45309'};">M&amp;A: ${esc(sh.maDocFileName || 'Pending upload')}</span> ·
                                            <span style="color:${sh.ownershipChartFileName ? '#047857' : '#b45309'};">Ownership Chart: ${esc(sh.ownershipChartFileName || 'Pending upload')}</span>
                                        </div>
                                        <div style="margin-top:8px;padding-left:10px;border-left:2px solid #cbd5e1;color:#475569;display:flex;flex-direction:column;gap:4px;">
                                            ${reps.map((r, ri) => `<div><strong>Authorized Rep${reps.length > 1 ? ` ${ri + 1}` : ''}:</strong> ${esc(r.fullName || 'Name Pending')} · <span class="sc-kyc-mono">${esc(r.idType)}: ${esc(r.idNumber || 'Pending')}</span> · ${esc(r.email || 'Email Pending')}</div>`).join('')}
                                            ${ubos.map((u, ui) => `<div><strong style="color:#92400e;">${u.uboEntityKind === 'corporate_entity' ? `Corporate Holding UBO${ubos.length > 1 ? ` ${ui + 1}` : ''}` : `UBO${ubos.length > 1 ? ` ${ui + 1}` : ''}`}:</strong> ${esc(u.fullName || 'Name Pending')} · ${Number(u.sharePercentage) || 0}% Control · <span class="sc-kyc-mono">${esc(u.idType)}: ${esc(u.idNumber || 'Pending')}</span></div>`).join('')}
                                        </div>
                                    `}
                                </div>
                                <div style="display:flex;align-items:center;gap:12px;">
                                    <span style="font-weight:600;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Missing fields'}</span>
                                    <button type="button" onclick="kycV2.editShareholderFromReview(${i})" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit</button>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <!-- 5. Nominee Review Card -->
            <div class="sc-kyc-card">
                <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #f1f5f9;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                        <span style="color:#2563eb;">${SVG.userCheck}</span>
                        <span>Nominee Shareholder Declaration (${hasNom ? `${nomEntries.length} Recorded` : 'None'})</span>
                    </h3>
                    <button type="button" onclick="wizard.goToStep2SubStep(3)" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit Nominee Status</button>
                </div>
                <div style="padding-top:12px;font-size:12px;color:#475569;">
                    ${hasNom ? (nomEntries.length > 0 ? nomEntries.map((e, i) => {
                        const s = shs.find(x => x.id === e.nomineeShareholderId);
                        const nr = e.nominatorRecord || {};
                        const ready = isNomineeEntryValid(e, shs);
                        return `
                            <div style="padding:10px 0;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;gap:12px;">
                                <div>
                                    <strong style="color:#0f172a;">${esc(s ? (s.fullName || slotLabel(s)) : 'Nominee Shareholder Not Selected')}</strong>
                                    <span> · Nominee for <strong style="color:#0f172a;">${esc(nr.fullName || `Nominator ${i + 1}`)}</strong> (${e.nominatorType === 'corporate' ? 'Corporate' : 'Individual'})</span>
                                    <div class="sc-kyc-mono" style="color:#64748b;margin-top:2px;">Nominator ${esc(nr.idType)}: ${esc(nr.idNumber || 'Pending')}${nr.email ? ` · ${esc(nr.email)}` : ''}</div>
                                </div>
                                <span style="font-weight:600;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Missing Nominator fields'}</span>
                            </div>
                        `;
                    }).join('') : `<span style="color:#b45309;">Nominee shareholder box is checked, but no nominee shareholder entry has been added yet.</span>`) : `No nominee shareholders declared — all shareholders hold shares on their own behalf.`}
                </div>
            </div>

            <!-- 6. Share Capital & FYE & Controllers Review Cards -->
            <div class="sc-kyc-card">
                <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #f1f5f9;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#0f172a;">Share Capital</h3>
                    <button type="button" onclick="wizard.goToStep2SubStep(1)" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit Share Capital</button>
                </div>
                <div class="sc-kyc-grid-3" style="padding-top:12px;font-size:12px;">
                    <div><span style="color:#64748b;display:block;">Currency &amp; Class(es)</span><strong style="color:#0f172a;font-size:13.5px;">${esc(cap.currency)} · ${esc(cap.shareClass)}</strong></div>
                    ${cap.ordOn ? `<div><span style="color:#64748b;display:block;">Ordinary Shares</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13.5px;">${fmtIntOrDec(cap.ordShares)} (${esc(cap.currency)} ${fmtMoney(cap.ordAmount)})</strong></div>` : ''}
                    ${cap.prefOn ? `<div><span style="color:#64748b;display:block;">Preference Shares</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13.5px;">${fmtIntOrDec(cap.prefShares)} (${esc(cap.currency)} ${fmtMoney(cap.prefAmount)})</strong></div>` : ''}
                    <div><span style="color:#64748b;display:block;">Total Paid-Up Share Capital</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13.5px;">${esc(cap.currency)} ${fmtMoney(cap.totalAmount)} (${fmtIntOrDec(cap.totalShares)} shares)</strong></div>
                </div>
            </div>

            <div class="sc-kyc-card">
                <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #f1f5f9;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#0f172a;">Financial Year End</h3>
                    <button type="button" onclick="wizard.goToStep2SubStep(4)" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit FYE</button>
                </div>
                <div class="sc-kyc-grid-3" style="padding-top:12px;font-size:12px;">
                    <div><span style="color:#64748b;display:block;">First Financial Year End</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13.5px;">${esc(fyeOpt?.displayLabel || '—')}</strong></div>
                    <div><span style="color:#64748b;display:block;">Recurring Annual Cycle</span><strong style="color:#0f172a;font-size:13.5px;">${esc(fyeOpt?.recurringLabel || '—')}</strong></div>
                    <div><span style="color:#64748b;display:block;">First Financial Period</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13.5px;">${esc(fyeOpt?.durationText || '—')}</strong></div>
                </div>
            </div>

            <div class="sc-kyc-card">
                <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:12px;border-bottom:1px solid #f1f5f9;">
                    <h3 style="margin:0;font-size:15px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                        <span style="color:#059669;">${SVG.shield}</span>
                        <span>Registrable Controllers (${totalCtrls})</span>
                    </h3>
                    <button type="button" onclick="wizard.goToStep2SubStep(5)" style="background:none;border:none;color:#2563eb;font-size:12px;font-weight:600;cursor:pointer;font-family:inherit;">Edit Controllers</button>
                </div>
                <div style="font-size:12px;">
                    ${autoCtrls.map((sh, i) => `
                        <div style="padding:10px 0;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;gap:12px;">
                            <div>
                                <strong style="color:#0f172a;">${esc(sh.fullName || `Controller ${i + 1}`)}</strong>
                                <span style="color:#64748b;"> · Registrable Controller (${esc(formatShareholderAllocLabel(sh, cap))})</span>
                                <div class="sc-kyc-mono" style="color:#64748b;margin-top:2px;">${esc(sh.idType)}: ${esc(sh.idNumber || 'Pending')}</div>
                            </div>
                            <span style="font-weight:600;color:#047857;">✓ ≥ 25% Shareholding</span>
                        </div>
                    `).join('')}
                    ${hasAdd ? addCtrls.map((c, i) => {
                        const p = c.sourceType === 'existing_director' ? dirs.find(d => d.id === c.directorId) : c.personRecord;
                        const ready = isAdditionalControllerValid(c, dirs);
                        return `
                            <div style="padding:10px 0;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;gap:12px;">
                                <div>
                                    <strong style="color:#0f172a;">${esc(p?.fullName || `Additional Controller ${i + 1}`)}</strong>
                                    <span style="color:#64748b;"> · ${c.sourceType === 'existing_director' ? 'Existing Director' : 'New Individual'}</span>
                                    <div style="color:#64748b;margin-top:2px;">${esc(getControlBasisLabel(c.controlBasis))}${p?.idNumber ? ` · ${esc(p.idType)}: ${esc(p.idNumber)}` : ''}</div>
                                </div>
                                <span style="font-weight:600;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Incomplete'}</span>
                            </div>
                        `;
                    }).join('') : ''}
                    ${totalCtrls === 0 ? `<div style="padding-top:12px;color:#b45309;">No registrable controllers specified (no shareholder holds ≥ 25% and no additional controller added).</div>` : ''}
                </div>
            </div>

            <!-- 7. Validation Warnings + Declaration & Final Submit -->
            <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:16px;">
                ${!allValid ? `
                    <div style="padding:14px 16px;border-radius:12px;background:#fffbeb;border:1px solid #fde68a;font-size:12px;color:#78350f;display:flex;align-items:flex-start;gap:10px;">
                        <span style="flex-shrink:0;margin-top:2px;">${SVG.warn}</span>
                        <div>
                            <strong style="display:block;margin-bottom:4px;">Please complete all required officer, shareholder, share capital, FYE &amp; controller fields before filing:</strong>
                            <ul style="margin:0;padding-left:18px;line-height:1.55;">
                                ${!dirsAllOk ? `<li>All ${dirs.length} director slot(s) need ID number, residential address, email, and phone number.</li>` : ''}
                                ${shDone !== shs.length ? `<li>All ${shs.length} shareholder slot(s) need required ID/UEN, address, contact / authorized representative, and Ultimate Beneficial Owner (UBO) details &amp; ownership/control %.</li>` : ''}
                                ${!nomAllOk ? `<li>Select the nominee shareholder from the dropdown and complete all Nominator ID, address proof, email, and contact details (or uncheck the nominee checkbox).</li>` : ''}
                                ${cap.ordOn && ordTotalPct !== 100 ? `<li>Ordinary share capital allocation must equal 100% (currently ${ordTotalPct}%).</li>` : ''}
                                ${cap.prefOn && prefTotalPct !== 100 ? `<li>Preference share capital allocation must equal 100% (currently ${prefTotalPct}%).</li>` : ''}
                                ${!capValid ? `<li>Number of shares, currency, and paid-up share capital amount must be greater than zero for each selected share class.</li>` : ''}
                                ${!fyeOk ? `<li>Select a valid Financial Year End within the statutory 18-month period.</li>` : ''}
                                ${!addCtrlOk ? `<li>Complete selection and KYC details for all additional controller(s).</li>` : ''}
                            </ul>
                        </div>
                    </div>
                ` : ''}

                <label style="display:flex;align-items:flex-start;gap:12px;cursor:pointer;">
                    <input type="checkbox" ${confirmed ? 'checked' : ''} onchange="kycV2.toggleDeclarationConfirm(this.checked)" style="margin-top:3px;width:16px;height:16px;accent-color:#2563eb;cursor:pointer;">
                    <span style="font-size:12.5px;color:#334155;line-height:1.55;">
                        I confirm that all OCR-extracted identity details, residential addresses, share capital details, Financial Year End (${esc(fyeOpt?.displayLabel || '—')}), shareholder allocations, nominee shareholder declarations, registrable controllers, and contact details for <strong>${esc(companyName)}</strong> are true, accurate, and authorized for ACRA BizFile+ lodgment and statutory KYC verification.
                    </span>
                </label>

                ${uiState.submitError ? `
                    <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:10px;padding:12px 14px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;font-size:12.5px;color:#b91c1c;">
                        <span><strong>Submission failed:</strong> ${esc(uiState.submitError)}</span>
                        <button type="button" onclick="kycV2.submitFinalKyc()" style="padding:5px 12px;border-radius:8px;border:1px solid #fca5a5;background:#fff;color:#991b1b;font-size:11.5px;font-weight:700;cursor:pointer;font-family:inherit;">Try Again</button>
                    </div>
                ` : ''}

                <div style="display:flex;justify-content:flex-end;">
                    <button type="button" class="sc-kyc-cta" ${uiState.isSubmitting ? 'disabled style="opacity:0.65;cursor:not-allowed;"' : ''} onclick="kycV2.submitFinalKyc()">
                        ${uiState.isSubmitting ? `<span class="sc-spin" style="display:inline-flex;align-items:center;">${SVG.spin}</span><span>Submitting...</span>` : `<span>${w.isPortalAdapter ? 'Submit' : 'Continue to Pricing &amp; Review'}</span>${SVG.chevronRight}`}
                    </button>
                </div>
            </div>
        `;
    }

    // --- Main V2 Renderer (shared by Requirements Wizard and Client Portal) ---
    window.renderStep2V2 = function (w, sec, rejectionBanner) {
        ensureStyles();
        if (typeof w.syncDirectorsAndShareholders === 'function') {
            w.syncDirectorsAndShareholders();
        }
        if (!w.isPortalAdapter && w.data) {
            if (!w.data.capital || typeof w.data.capital !== 'object') {
                w.data.capital = {};
            }
            const c = w.data.capital;
            c.currency = c.currency || 'SGD';
            if (c.issuedCapital === undefined) c.issuedCapital = c.amount != null ? Number(c.amount) || 1000 : 1000;
            if (c.numberOfShares === undefined) c.numberOfShares = c.shares != null ? Number(c.shares) || 1000 : 1000;
            c.shareClass = c.shareClass || 'Ordinary';
            if (c.preferenceIssuedCapital === undefined) c.preferenceIssuedCapital = 0;
            if (c.preferenceNumberOfShares === undefined) c.preferenceNumberOfShares = 0;
            c.amount = c.issuedCapital;
            c.shares = c.numberOfShares;

            if (Array.isArray(w.data.directors)) {
                w.data.directors = w.data.directors.map((d, idx) => {
                    const slotType = d.slotType || (d.source === 'local' ? 'local_director' : (d.source === 'foreign' ? 'foreign_director' : 'local_director'));
                    return hydrateRecordFromSource(d, d.id || `${slotType}_${idx + 1}`, slotType, idx + 1);
                });
            }
            if (Array.isArray(w.data.shareholders)) {
                w.data.shareholders = w.data.shareholders.map((s, idx) => {
                    const isCorp = s.slotType === 'corporate_shareholder' || s.type === 'corporate' || s.idType === 'corp';
                    const slotType = s.slotType || (isCorp ? 'corporate_shareholder' : 'individual_shareholder');
                    const defPct = 0;
                    return hydrateRecordFromSource(s, s.id || `${slotType}_${idx + 1}`, slotType, idx + 1, defPct);
                });
            }
        }
        const substeps = window.getStep2SubStepsV2(w);
        if (w.data.step2SubStepIndex === undefined || w.data.step2SubStepIndex < 0 || w.data.step2SubStepIndex >= substeps.length) {
            w.data.step2SubStepIndex = 0;
        }
        const curIdx = w.data.step2SubStepIndex;
        const active = substeps[curIdx] || substeps[0];

        let bodyHtml = '';
        if (uiState.submittedView && w.isPortalAdapter) {
            bodyHtml = renderReviewStep(w);
        } else {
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
        }

        return `
            <div class="sc-kyc-root" style="display:flex;flex-direction:column;gap:18px;width:100%;padding-bottom:24px;">
                ${rejectionBanner || ''}
                ${!uiState.submittedView ? renderStepperBar(w, substeps, curIdx) : ''}
                ${!uiState.submittedView ? renderStructurePill(w) : ''}
                ${bodyHtml}
                ${uiState.showContactDetailsModal ? renderContactDetailsModal(w) : ''}
            </div>
        `;
    };

    // --- Helper: Normalize raw record from backend Onboarding or Requirement into Client KYC slot ---
    function hydrateRecordFromSource(src, fallbackId, slotType, slotIndex, defaultSharePct = 0) {
        const s = src || {};
        const addrSplit = s.addressStreet ? {
            addressStreet: s.addressStreet || '',
            addressUnit: s.addressUnit || '',
            addressPostalCode: s.addressPostalCode || '',
            addressCountry: s.addressCountry || ''
        } : splitAddressFields(s.residentialAddress || s.registeredAddress || s.addr || '');
        const phoneSplit = s.phoneNumber ? {
            phoneCountryCode: s.phoneCountryCode || '+65',
            phoneNumber: sanitizePhoneDigits(s.phoneNumber, s.phoneCountryCode || '+65')
        } : splitPhone(s.mobile || s.phone || '');

        const isCorp = slotType === 'corporate_shareholder' || s.slotType === 'corporate_shareholder' || s.type === 'corporate';
        const inferredIdType = s.idType === 'local' ? 'NRIC' : (s.idType === 'foreign' ? 'Passport' : (s.idType || (isCorp ? 'UEN / Reg No' : (slotType === 'local_director' ? 'NRIC' : 'Passport'))));
        const rawNat = s.nationality || s.countryOfIncorporation || s.regPlace || s.nation || '';
        const hasCorpEntityData = Boolean((s.fullName || s.companyName || s.name || s.idNumber || s.uen || s.regNum || s.idDocFileName || '').trim() || s._countryEdited);
        const resolvedNat = isCorp
            ? ((!hasCorpEntityData && /^singapore(an)?$/i.test(String(rawNat).trim())) ? '' : rawNat)
            : (rawNat || (slotType === 'local_director' ? 'Singaporean' : ''));

        return syncFormattedAddrAndPhone({
            ...s,
            id: s.id || fallbackId,
            slotType: s.slotType || slotType,
            type: isCorp ? 'corporate' : 'individual',
            slotIndex: s.slotIndex || slotIndex,
            idOcrStatus: s.idOcrStatus || (s.idDocFileName ? 'extracted' : 'idle'),
            addressOcrStatus: s.addressOcrStatus || (s.addressDocFileName ? 'extracted' : 'idle'),
            fullName: s.fullName || s.companyName || s.name || '',
            idType: inferredIdType,
            idNumber: s.idNumber || s.uen || s.regNum || s.idNum || '',
            nationality: resolvedNat,
            dateOfBirth: s.dateOfBirth || s.dateOfIncorporation || s.regDate || s.dob || '',
            expiryDate: s.expiryDate || s.passportExpiry || '',
            ...addrSplit,
            email: s.email || '',
            ...phoneSplit,
            sharePercentage: Number(s.sharePercentage != null ? s.sharePercentage : (s.sharePercent != null ? s.sharePercent : (s.ownershipPercentage != null ? s.ownershipPercentage : defaultSharePct))) || 0,
            preferenceSharePercentage: Number(s.preferenceSharePercentage) || 0,
            isController: !!s.isController,
            authorizedReps: isCorp ? (Array.isArray(s.authorizedReps) && s.authorizedReps.length ? s.authorizedReps : [makeAuthRep(s.id || fallbackId, 1)]) : undefined,
            ultimateBeneficialOwners: isCorp ? (Array.isArray(s.ultimateBeneficialOwners) && s.ultimateBeneficialOwners.length ? s.ultimateBeneficialOwners : [makeUbo(s.id || fallbackId, 1, { sharePercentage: 0 })]) : undefined
        });
    }

    // --- Client Portal (portal-main.js) Adapter ---
    let portalSaveTimer = null;
    window.renderPortalOnboardingV2 = function (container, portalState) {
        if (!container || !portalState) return;
        ensureStyles();

        const ob = portalState.onboarding || {};
        const req = portalState.requirements || {};
        const numOrUndef = (v) => (v !== undefined && v !== null && v !== '' && !Number.isNaN(Number(v))) ? Math.max(0, Number(v)) : undefined;
        let incorpLocalFallback = null;
        try {
            const rawInc = JSON.parse(localStorage.getItem('incorporate_latest_submission') || 'null');
            const incEmail = ((rawInc && (rawInc.email || rawInc.contact?.email)) || '').trim().toLowerCase();
            const curEmail = (portalState.user?.email || req.contact?.email || '').trim().toLowerCase();
            if (rawInc && (!curEmail || !incEmail || incEmail === curEmail)) {
                incorpLocalFallback = rawInc;
            }
        } catch (e) {}
        const reqLocal = numOrUndef(req.localDirectors ?? req.localDirectorsCount ?? incorpLocalFallback?.localDirectors);
        const reqForeign = numOrUndef(req.foreignDirectors ?? req.foreignDirectorsCount ?? incorpLocalFallback?.foreignDirectors);
        const reqInd = numOrUndef(req.individualShareholders ?? req.individualShareholdersCount ?? incorpLocalFallback?.individualShareholders);
        const reqCorp = numOrUndef(req.corporateShareholders ?? req.corporateShareholdersCount ?? incorpLocalFallback?.corporateShareholders);
        const hasReqDirCounts = reqLocal !== undefined || reqForeign !== undefined;
        const hasReqShCounts = reqInd !== undefined || reqCorp !== undefined;
        const hydrateKey = [
            portalState.onboardingId || '',
            portalState.requirementId || '',
            (Array.isArray(req.names) && req.names[0]) || req.companyName || incorpLocalFallback?.companyName || '',
            reqLocal ?? '',
            reqForeign ?? '',
            reqInd ?? '',
            reqCorp ?? '',
            (req.directorKycRecords || []).length,
            (req.shareholderKycRecords || []).length
        ].join('_');

        if (!portalState._v2Data || (!portalState._v2Dirty && uiState.lastHydrateKey !== hydrateKey)) {
            uiState.lastHydrateKey = hydrateKey;

            const savedDeclData = ob.step7FinalDeclaration?.data || {};
            const kycV2Stored = ob.dynamicSteps?.kyc_v2?.data || {};
            const structureEdited = !!kycV2Stored._structureEditedInPortal;

            // 1. Directors hydration (support full KYC records, onboarding list, OR numeric counts from incorporate/requirements!)
            const storedDirs = kycV2Stored.directorKycRecords || req.directorKycRecords || ob.step2DirectorDetails?.data?.list || req.directors || [];
            let dirList = [];
            if (Array.isArray(storedDirs) && storedDirs.length > 0 && (storedDirs[0].fullName || storedDirs[0].name || storedDirs[0].slotType)) {
                dirList = storedDirs.map((d, idx) => hydrateRecordFromSource(
                    d,
                    d.id || (d.idType === 'local' || d.slotType === 'local_director' ? `local_director_${idx + 1}` : `foreign_director_${idx + 1}`),
                    d.slotType || ((d.idType === 'local' || d.idType === 'NRIC') ? 'local_director' : 'foreign_director'),
                    idx + 1
                ));
            }
            if (!structureEdited && hasReqDirCounts) {
                const needNom = Boolean(kycV2Stored.needNomineeDirector ?? req.needNomineeDirector);
                let targetLocal = reqLocal ?? 0;
                const targetForeign = reqForeign ?? 0;
                if (targetLocal + targetForeign === 0 && !needNom) {
                    targetLocal = 1;
                }
                const existingLocals = dirList.filter(d => d.slotType === 'local_director');
                const existingForeigns = dirList.filter(d => d.slotType === 'foreign_director');
                const alignedDirs = [];
                for (let i = 0; i < targetLocal; i++) {
                    alignedDirs.push(existingLocals[i] || hydrateRecordFromSource({}, `local_director_${i + 1}`, 'local_director', i + 1));
                }
                for (let i = 0; i < targetForeign; i++) {
                    alignedDirs.push(existingForeigns[i] || hydrateRecordFromSource({}, `foreign_director_${i + 1}`, 'foreign_director', i + 1));
                }
                dirList = alignedDirs;
            } else if (dirList.length === 0) {
                const localCnt = Math.max(0, Number(kycV2Stored.localDirectors ?? reqLocal ?? 1) || 0);
                const foreignCnt = Math.max(0, Number(kycV2Stored.foreignDirectors ?? reqForeign ?? 0) || 0);
                for (let i = 1; i <= localCnt; i++) {
                    dirList.push(hydrateRecordFromSource({}, `local_director_${i}`, 'local_director', i));
                }
                for (let i = 1; i <= foreignCnt; i++) {
                    dirList.push(hydrateRecordFromSource({}, `foreign_director_${i}`, 'foreign_director', i));
                }
                if (dirList.length === 0 && !req.needNomineeDirector) {
                    dirList.push(hydrateRecordFromSource({}, 'local_director_1', 'local_director', 1));
                }
            }

            // 2. Shareholders hydration (initial share % defaults to 0 so Controllers stays 0 until shares are allocated)
            const storedShs = kycV2Stored.shareholderKycRecords || req.shareholderKycRecords || [];
            let shList = [];
            if (Array.isArray(storedShs) && storedShs.length > 0) {
                shList = storedShs.map((s, idx) => hydrateRecordFromSource(
                    s,
                    s.id || (s.slotType === 'corporate_shareholder' ? `corporate_shareholder_${idx + 1}` : `individual_shareholder_${idx + 1}`),
                    s.slotType || 'individual_shareholder',
                    s.slotIndex || (idx + 1),
                    0
                ));
            } else {
                const isMeaningfulEntry = (x) => x && (x.fullName || x.companyName || x.name || x.idNumber || x.uen || x.email || x.mobile);
                const indArr = (ob.step3IndividualShareholder?.data?.list || (Array.isArray(req.shareholders) ? req.shareholders.filter(s => s.type !== 'corporate') : [])).filter(isMeaningfulEntry);
                const corpArr = (ob.step4CorporateShareholder?.data?.list || (Array.isArray(req.shareholders) ? req.shareholders.filter(s => s.type === 'corporate') : [])).filter(isMeaningfulEntry);
                if (indArr.length > 0 || corpArr.length > 0) {
                    indArr.forEach((s, i) => {
                        shList.push(hydrateRecordFromSource(s, `individual_shareholder_${i + 1}`, 'individual_shareholder', i + 1, 0));
                    });
                    corpArr.forEach((s, i) => {
                        shList.push(hydrateRecordFromSource(s, `corporate_shareholder_${i + 1}`, 'corporate_shareholder', i + 1, 0));
                    });
                }
            }
            if (!structureEdited && hasReqShCounts) {
                let targetInd = reqInd ?? 0;
                const targetCorp = reqCorp ?? 0;
                if (targetInd + targetCorp === 0) {
                    targetInd = 1;
                }
                const existingInds = shList.filter(s => s.slotType !== 'corporate_shareholder');
                const existingCorps = shList.filter(s => s.slotType === 'corporate_shareholder');
                const alignedShs = [];
                for (let i = 0; i < targetInd; i++) {
                    alignedShs.push(existingInds[i] || hydrateRecordFromSource({}, `individual_shareholder_${i + 1}`, 'individual_shareholder', i + 1, 0));
                }
                for (let i = 0; i < targetCorp; i++) {
                    alignedShs.push(existingCorps[i] || hydrateRecordFromSource({}, `corporate_shareholder_${i + 1}`, 'corporate_shareholder', i + 1, 0));
                }
                shList = alignedShs;
            } else if (shList.length === 0) {
                const indCnt = Math.max(0, Number(kycV2Stored.individualShareholders ?? reqInd ?? 1) || 0);
                const corpCnt = Math.max(0, Number(kycV2Stored.corporateShareholders ?? reqCorp ?? 0) || 0);
                for (let i = 1; i <= (indCnt || (corpCnt === 0 ? 1 : 0)); i++) {
                    shList.push(hydrateRecordFromSource({}, `individual_shareholder_${i}`, 'individual_shareholder', i, 0));
                }
                for (let i = 1; i <= corpCnt; i++) {
                    shList.push(hydrateRecordFromSource({}, `corporate_shareholder_${i}`, 'corporate_shareholder', i, 0));
                }
            }

            // 3. Share Capital hydration
            const storedCap = kycV2Stored.shareCapital || req.shareCapital || {};
            const obCapList = ob.stepShareCapital?.data?.currencies || [];
            const c0 = obCapList[0] || {};
            const capCurrency = storedCap.currency || c0.currency || req.capital?.currency || 'SGD';
            const capClass = storedCap.shareClass || c0.shareClass || 'Ordinary';
            const ordShares = Number(storedCap.totalShares ?? c0.numberOfShares ?? req.capital?.numShares ?? req.capital?.shares ?? 0) || 0;
            const ordAmount = Number(storedCap.totalAmount ?? c0.shareCapitalAmount ?? req.capital?.issued ?? req.capital?.amount ?? 0) || 0;
            const prefShares = Number(storedCap.preferenceShares ?? 0) || 0;
            const prefAmount = Number(storedCap.preferenceAmount ?? 0) || 0;

            const startDate = parseStartDate(req.submissionDate);
            const fyeOpts = getValidFyeOptions(startDate);
            const initFye = kycV2Stored.financialYearEnd || savedDeclData.fyeDate || req.financialYearEnd || pickDefaultFye(fyeOpts);

            const resolvedCompanyName = (Array.isArray(req.names) && req.names[0]) || req.companyName || portalState.user?.companyName || ob.clientName || 'Company Incorporation';
            const resolvedJurisdiction = req.jurisdiction || 'Singapore';
            const resolvedEntityType = req.entityType || 'private_limited';

            portalState._v2Data = {
                step2SubStepIndex: portalState._v2Data?.step2SubStepIndex || 0,
                companyName: resolvedCompanyName,
                names: [resolvedCompanyName],
                alternativeCompanyName1: kycV2Stored.alternativeCompanyName1 || req.alternativeCompanyName1 || '',
                alternativeCompanyName2: kycV2Stored.alternativeCompanyName2 || req.alternativeCompanyName2 || '',
                entityType: resolvedEntityType,
                jurisdiction: resolvedJurisdiction,
                contact: kycV2Stored.contact || req.contact || {},
                primaryActivity: req.primaryActivity || req.activities?.primary || '',
                primaryActivityCode: req.primaryActivityCode || req.activities?.primaryCode || '',
                secondaryActivity: req.secondaryActivity || req.activities?.secondary || '',
                secondaryActivityCode: req.secondaryActivityCode || req.activities?.secondaryCode || '',
                registeredOfficeAddress: (req.office && req.office.address) || [req.addressStreet, req.addressUnit, req.addressPostalCode].filter(Boolean).join(', ') || (req.hasRegisteredAddress === false ? '10 Anson Road, #16-04, International Plaza, Singapore 079903' : ''),
                needNomineeDirector: Boolean(kycV2Stored.needNomineeDirector ?? req.needNomineeDirector ?? dirList.filter(d => d.slotType === 'local_director').length === 0),
                _structureEditedInPortal: structureEdited,
                directors: dirList,
                shareholders: shList,
                shareCapital: {
                    currency: capCurrency,
                    shareClass: capClass,
                    totalShares: ordShares,
                    totalAmount: ordAmount,
                    preferenceShares: prefShares,
                    preferenceAmount: prefAmount
                },
                capital: {
                    currency: capCurrency,
                    shareClass: capClass,
                    shares: ordShares + prefShares,
                    amount: ordAmount + prefAmount,
                    shareClassMode: capClass === 'Ordinary & Preference' ? 'both' : (capClass === 'Preference' ? 'preference' : 'ordinary'),
                    isConfirmed: true
                },
                hasNomineeShareholders: Boolean(kycV2Stored.hasNomineeShareholders ?? req.hasNomineeShareholders ?? (savedDeclData.rons?.hasNominee === 'Yes')),
                nomineeShareholderEntries: kycV2Stored.nomineeShareholderEntries || req.nomineeShareholderEntries || [],
                financialYearEnd: initFye,
                fyeDate: initFye,
                submissionDate: req.submissionDate || '',
                hasAdditionalControllers: Boolean(kycV2Stored.hasAdditionalControllers ?? req.hasAdditionalControllers ?? false),
                additionalControllers: kycV2Stored.additionalControllers || req.additionalControllers || [],
                kycSubmissionRef: kycV2Stored.kycSubmissionRef || req.kycSubmissionRef || '',
                kycSubmittedAt: kycV2Stored.kycSubmittedAt || req.kycSubmittedAt || '',
                declaration: { confirmed: Boolean(kycV2Stored.declarationConfirmed || savedDeclData.confirmed || ob.step7FinalDeclaration?.status === 'submitted' || ob.step7FinalDeclaration?.status === 'approved') }
            };

            if (kycV2Stored.kycSubmittedAt && !uiState.submittedView && ob.step7FinalDeclaration?.status === 'submitted') {
                // Keep interactive edit view unless just submitted, or show subtle submitted banner
            }
        }

        const buildSyncPayload = (d, finalSubmit = false) => {
            const counts = {
                localDirs: d.directors.filter(x => x.slotType === 'local_director').length,
                foreignDirs: d.directors.filter(x => x.slotType === 'foreign_director').length,
                indShs: d.shareholders.filter(x => x.slotType !== 'corporate_shareholder').length,
                corpShs: d.shareholders.filter(x => x.slotType === 'corporate_shareholder').length
            };
            const cap = d.shareCapital || {};
            const startDate = parseStartDate(d.submissionDate);
            const fyeOpt = getValidFyeOptions(startDate).find(o => o.iso === d.financialYearEnd);
            const capNorm = {
                ...cap,
                currency: cap.currency || 'SGD',
                shareClass: cap.shareClass || 'Ordinary',
                ordinaryShares: Number(cap.totalShares) || 0,
                ordinaryAmount: Number(cap.totalAmount) || 0,
                preferenceShares: Number(cap.preferenceShares) || 0,
                preferenceAmount: Number(cap.preferenceAmount) || 0,
                totalShares: (Number(cap.totalShares) || 0) + (Number(cap.preferenceShares) || 0),
                totalAmount: (Number(cap.totalAmount) || 0) + (Number(cap.preferenceAmount) || 0)
            };
            const progressPct = finalSubmit ? 100 : calcOnboardingProgress({ data: d });
            return {
                kycState: {
                    directorKycRecords: d.directors,
                    shareholderKycRecords: d.shareholders,
                    shareCapital: capNorm,
                    financialYearEnd: d.financialYearEnd,
                    financialYearEndLabel: fyeOpt ? fyeOpt.displayLabel : (d.financialYearEnd || ''),
                    fyeRecurringLabel: fyeOpt ? fyeOpt.recurringLabel : '',
                    firstFinancialPeriod: fyeOpt ? fyeOpt.durationText : '',
                    progressPercent: progressPct,
                    hasNomineeShareholders: !!d.hasNomineeShareholders,
                    nomineeShareholderEntries: d.nomineeShareholderEntries || [],
                    hasAdditionalControllers: !!d.hasAdditionalControllers,
                    additionalControllers: d.additionalControllers || [],
                    alternativeCompanyName1: d.alternativeCompanyName1 || '',
                    alternativeCompanyName2: d.alternativeCompanyName2 || '',
                    contact: d.contact || {},
                    needNomineeDirector: !!d.needNomineeDirector,
                    localDirectors: counts.localDirs,
                    foreignDirectors: counts.foreignDirs,
                    individualShareholders: counts.indShs,
                    corporateShareholders: counts.corpShs,
                    _structureEditedInPortal: !!d._structureEditedInPortal,
                    kycSubmissionRef: d.kycSubmissionRef || '',
                    kycSubmittedAt: d.kycSubmittedAt || '',
                    declarationConfirmed: !!d.declaration?.confirmed
                },
                steps: [
                    {
                        key: 'director_details',
                        status: finalSubmit ? 'submitted' : 'in_progress',
                        data: {
                            list: d.directors.map(x => ({
                                id: x.id, slotType: x.slotType, slotIndex: x.slotIndex,
                                fullName: x.fullName, idType: x.idType, idNumber: x.idNumber,
                                nationality: x.nationality, dateOfBirth: x.dateOfBirth, passportExpiry: x.expiryDate,
                                residentialAddress: formatAddress(x), email: x.email,
                                mobile: `${x.phoneCountryCode || '+65'} ${x.phoneNumber || ''}`.trim(),
                                isController: !!x.isController
                            }))
                        }
                    },
                    {
                        key: 'share_capital',
                        status: finalSubmit ? 'submitted' : 'in_progress',
                        data: {
                            currencies: [{
                                currency: cap.currency || 'SGD',
                                shareClass: cap.shareClass || 'Ordinary',
                                numberOfShares: String((Number(cap.totalShares) || 0) + (Number(cap.preferenceShares) || 0)),
                                shareCapitalAmount: String((Number(cap.totalAmount) || 0) + (Number(cap.preferenceAmount) || 0)),
                                paidUpShareCapital: String((Number(cap.totalAmount) || 0) + (Number(cap.preferenceAmount) || 0))
                            }]
                        }
                    },
                    {
                        key: 'individual_shareholder',
                        status: finalSubmit ? 'submitted' : 'in_progress',
                        data: {
                            list: d.shareholders.filter(s => s.slotType !== 'corporate_shareholder').map(s => ({
                                id: s.id, fullName: s.fullName, idType: s.idType, idNumber: s.idNumber,
                                nationality: s.nationality, dateOfBirth: s.dateOfBirth,
                                residentialAddress: formatAddress(s), email: s.email,
                                mobile: `${s.phoneCountryCode || '+65'} ${s.phoneNumber || ''}`.trim(),
                                sharePercent: s.sharePercentage, ownershipPercentage: String(s.sharePercentage || 0)
                            }))
                        }
                    },
                    {
                        key: 'corporate_shareholder',
                        status: finalSubmit ? 'submitted' : 'in_progress',
                        data: {
                            list: d.shareholders.filter(s => s.slotType === 'corporate_shareholder').map(s => ({
                                id: s.id, companyName: s.fullName, uen: s.idNumber,
                                countryOfIncorporation: s.nationality, dateOfIncorporation: s.dateOfBirth,
                                registeredAddress: formatAddress(s), sharePercent: s.sharePercentage,
                                ownershipPercentage: String(s.sharePercentage || 0),
                                authorizedReps: getAuthReps(s), ultimateBeneficialOwners: getUbos(s)
                            }))
                        }
                    },
                    {
                        key: 'final_declaration',
                        status: finalSubmit ? 'submitted' : 'in_progress',
                        data: {
                            fyeDate: d.financialYearEnd,
                            confirmed: !!d.declaration?.confirmed,
                            hasNomineeShareholders: !!d.hasNomineeShareholders,
                            nomineeShareholderEntries: d.nomineeShareholderEntries || [],
                            hasAdditionalControllers: !!d.hasAdditionalControllers,
                            additionalControllers: d.additionalControllers || []
                        }
                    },
                    {
                        key: 'kyc_v2',
                        status: finalSubmit ? 'submitted' : 'in_progress',
                        data: null // filled below
                    }
                ]
            };
        };

        const adapter = {
            isPortalAdapter: true,
            _portalState: portalState,
            data: portalState._v2Data,
            syncDirectorsAndShareholders() {},
            render() {
                captureFocus();
                window.wizard = adapter;
                const bannerHtml = ob.status === 'rejected' || ob.status === 'additional_info_required' ? `
                    <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:12px;padding:14px 18px;font-size:12.5px;color:#9f1239;">
                        <strong style="display:block;font-size:13px;margin-bottom:3px;">Action Required: Updates Requested by Compliance Team</strong>
                        <span>${esc(ob.reviewNotes || 'Please update the highlighted KYC details and resubmit.')}</span>
                    </div>
                ` : (ob.portalActivated ? `
                    <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:12px;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:12px;font-size:12.5px;color:#065f46;">
                        <div><strong>✓ Portal Activated:</strong> Your KYC &amp; Incorporation profile is verified. You can review your records below.</div>
                        <button type="button" onclick="switchTab('home')" style="padding:6px 14px;border-radius:8px;border:none;background:#059669;color:#fff;font-size:12px;font-weight:700;cursor:pointer;">Go to Dashboard →</button>
                    </div>
                ` : '');

                const stateKey = `${adapter.data.step2SubStepIndex || 0}:${uiState.submittedView ? 'sub' : 'edit'}`;
                const sameView = stateKey === portalState._lastStateKey;
                portalState._lastStateKey = stateKey;
                const prevH = sameView ? container.offsetHeight : 0;
                if (prevH > 0) container.style.minHeight = prevH + 'px';
                else container.style.minHeight = '';
                container.innerHTML = window.renderStep2V2(adapter, {}, bannerHtml);
                if (sameView) restoreFocus();
                requestAnimationFrame(() => { container.style.minHeight = ''; });
            },
            scrollTopImmediate() {
                const doScroll = () => {
                    try {
                        if (document.activeElement && document.activeElement.tagName === 'BUTTON' && typeof document.activeElement.blur === 'function') {
                            document.activeElement.blur();
                        }
                    } catch (_) {}
                    try { window.scrollTo({ top: 0, left: 0, behavior: 'auto' }); } catch (_) { window.scrollTo(0, 0); }
                    if (document.documentElement) document.documentElement.scrollTop = 0;
                    if (document.body) document.body.scrollTop = 0;
                    let el = container;
                    while (el && el !== document.body) {
                        if (el.scrollTop > 0) el.scrollTop = 0;
                        el = el.parentElement;
                    }
                    const topEl = document.getElementById('sc-kyc-submitted-status') || document.getElementById('global-header');
                    if (topEl && topEl.id === 'sc-kyc-submitted-status') {
                        const rect = topEl.getBoundingClientRect();
                        if (rect.top < 0 || rect.top > 260) {
                            topEl.scrollIntoView({ block: 'start', behavior: 'auto' });
                        }
                    }
                };
                doScroll();
                requestAnimationFrame(doScroll);
                setTimeout(doScroll, 60);
            },
            save(immediate = false) {
                portalState._v2Dirty = true;
                const builtNow = buildSyncPayload(adapter.data, false);
                builtNow.steps[builtNow.steps.length - 1].data = builtNow.kycState;
                if (portalState.requirements) {
                    Object.assign(portalState.requirements, {
                        localDirectors: builtNow.kycState.localDirectors,
                        foreignDirectors: builtNow.kycState.foreignDirectors,
                        individualShareholders: builtNow.kycState.individualShareholders,
                        corporateShareholders: builtNow.kycState.corporateShareholders,
                        needNomineeDirector: builtNow.kycState.needNomineeDirector,
                        directorKycRecords: builtNow.kycState.directorKycRecords,
                        shareholderKycRecords: builtNow.kycState.shareholderKycRecords,
                        shareCapital: builtNow.kycState.shareCapital,
                        financialYearEnd: builtNow.kycState.financialYearEnd,
                        _structureEditedInPortal: builtNow.kycState._structureEditedInPortal
                    });
                }
                clearTimeout(portalSaveTimer);
                portalSaveTimer = setTimeout(async () => {
                    const built = buildSyncPayload(adapter.data, false);
                    built.steps[built.steps.length - 1].data = built.kycState;
                    const reqs = [];
                    if (portalState.onboardingId) {
                        reqs.push(fetch(`/api/onboarding/${portalState.onboardingId}/step/kyc_v2`, {
                            method: 'PATCH',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ data: built.kycState, status: 'in_progress' })
                        }).catch(() => {}));
                    }
                    const appId = portalState.requirementId || portalState.requirements?.id || portalState.requirements?.applicationReferenceNo || portalState.user?.id || portalState.onboardingId;
                    if (appId) {
                        reqs.push(fetch(`/api/requirements/public/${encodeURIComponent(appId)}/kyc-submit`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify(built.kycState)
                        }).catch(() => {}));
                    }
                    if (reqs.length) await Promise.all(reqs);
                }, immediate ? 0 : 450);
            },
            goToStep2SubStep(idx) {
                uiState.submittedView = false;
                this.data.step2SubStepIndex = idx;
                this.render();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            },
            prevStep2SubStep() {
                if ((this.data.step2SubStepIndex || 0) > 0) {
                    this.data.step2SubStepIndex -= 1;
                    this.render();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    uiState.showContactDetailsModal = true;
                    this.render();
                }
            },
            nextStep2SubStep() {
                const cur = this.data.step2SubStepIndex || 0;
                if (cur < 6) {
                    this.data.step2SubStepIndex = cur + 1;
                    this.save();
                    this.render();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                } else {
                    this.submitKycOnboarding();
                }
            },
            async submitKycOnboarding() {
                if (uiState.isSubmitting) return;
                if (!this.data.declaration?.confirmed) {
                    alert('Please confirm the statutory declaration checkbox before submitting.');
                    return;
                }
                uiState.isSubmitting = true;
                uiState.submitError = null;
                syncSubmitLoadingOverlay(true, 10);
                stopSubmitProgressTimer();
                _submitPctTimer = setInterval(() => {
                    if (_submitCurrentPct < 90) {
                        const nextPct = Math.min(90, _submitCurrentPct + 10);
                        const msg = nextPct <= 30
                            ? 'Validating officer & shareholder records...'
                            : nextPct <= 60
                            ? 'Uploading & linking KYC verification dossier...'
                            : 'Finalizing submission with Smartcosec...';
                        updateSubmitLoadingProgress(nextPct, msg);
                    }
                }, 140);
                this.render();

                const now = new Date();
                const randNum = Math.floor(1000 + Math.random() * 9000);
                if (!this.data.kycSubmissionRef) this.data.kycSubmissionRef = `ACRA-KYC-2026-${randNum}`;
                this.data.kycSubmittedAt = `${now.toLocaleDateString('en-SG', { day: 'numeric', month: 'long', year: 'numeric' })}, ${now.toLocaleTimeString('en-SG', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()}`;

                const built = buildSyncPayload(this.data, true);
                built.steps[built.steps.length - 1].data = built.kycState;

                try {
                    const requests = [];
                    let completedCount = 0;
                    const bumpRealProgress = () => {
                        completedCount += 1;
                        if (!requests.length) return;
                        const mapped = Math.min(90, 10 + Math.floor((completedCount / requests.length) * 80 / 10) * 10);
                        if (mapped > _submitCurrentPct) {
                            updateSubmitLoadingProgress(mapped);
                        }
                    };
                    if (portalState.onboardingId) {
                        built.steps.forEach(st => {
                            requests.push(
                                fetch(`/api/onboarding/${portalState.onboardingId}/step/${st.key}`, {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ data: st.data, status: 'submitted' })
                                }).then(r => {
                                    bumpRealProgress();
                                    return { kind: 'step', ok: r.ok, status: r.status };
                                })
                            );
                        });
                        requests.push(
                            fetch(`/api/onboarding/${portalState.onboardingId}/submit`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ requirements: portalState.requirements || {}, kycFormData: built.kycState })
                            }).then(async r => {
                                if (!r.ok) {
                                    const errBody = await r.json().catch(() => ({}));
                                    throw new Error(errBody.message || errBody.error || `Server error (${r.status})`);
                                }
                                bumpRealProgress();
                                return { kind: 'submit', data: await r.json().catch(() => ({})) };
                            })
                        );
                    }

                    const appId = portalState.requirementId || portalState.requirements?.id || portalState.requirements?.applicationReferenceNo || portalState.user?.id || portalState.onboardingId;
                    if (appId) {
                        requests.push(
                            fetch(`/api/requirements/public/${encodeURIComponent(appId)}/kyc-submit`, {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(built.kycState)
                            }).then(async r => {
                                if (!r.ok && !portalState.onboardingId) {
                                    throw new Error(`Submission failed (${r.status})`);
                                }
                                bumpRealProgress();
                                return { kind: 'kyc_submit', ok: r.ok };
                            })
                        );
                    }

                    await Promise.all(requests);
                    stopSubmitProgressTimer();
                    updateSubmitLoadingProgress(100, 'Application submitted successfully!');
                    await new Promise(r => setTimeout(r, 250));
                    syncSubmitLoadingOverlay(false);
                    uiState.isSubmitting = false;
                    uiState.submitError = null;
                    uiState.submittedView = true;
                    this.render();
                    this.scrollTopImmediate();
                } catch (err) {
                    stopSubmitProgressTimer();
                    syncSubmitLoadingOverlay(false);
                    uiState.isSubmitting = false;
                    uiState.submitError = (err && err.message) ? err.message : 'Unable to submit your application. Please try again.';
                    this.render();
                }
            }
        };

        window.wizard = adapter;
        adapter.render();
    };

    // --- READ-ONLY "REVIEW YOUR DETAILS" RENDERER FOR ADMIN & STAFF PORTALS ---
    window.renderOnboardingReviewDetailsHtml = function (appOrData) {
        ensureStyles();
        const isAppWrapper = appOrData && typeof appOrData === 'object' && ('data' in appOrData || 'applicationReferenceNo' in appOrData || 'business' in appOrData);
        const app = isAppWrapper ? appOrData : { data: appOrData || {} };
        const raw = (app.data && typeof app.data === 'object') ? app.data : (appOrData || {});

        const rawDirs = Array.isArray(raw.directorKycRecords) && raw.directorKycRecords.length > 0
            ? raw.directorKycRecords
            : (Array.isArray(raw.directors) ? raw.directors : []);
        const rawShs = Array.isArray(raw.shareholderKycRecords) && raw.shareholderKycRecords.length > 0
            ? raw.shareholderKycRecords
            : (Array.isArray(raw.shareholders) ? raw.shareholders : []);

        const dirs = rawDirs.map((d, idx) => hydrateRecordFromSource(
            d,
            d.id || ((d.slotType === 'local_director' || d.type === 'local' || d.source === 'local') ? `local_director_${idx + 1}` : `foreign_director_${idx + 1}`),
            d.slotType || ((d.type === 'foreign' || d.source === 'foreign' || d.isForeign) ? 'foreign_director' : 'local_director'),
            d.slotIndex || (idx + 1)
        ));
        const shs = rawShs.map((s, idx) => {
            const isCorp = s.slotType === 'corporate_shareholder' || s.type === 'corporate' || s.idType === 'corp';
            return hydrateRecordFromSource(
                s,
                s.id || (isCorp ? `corporate_shareholder_${idx + 1}` : `individual_shareholder_${idx + 1}`),
                s.slotType || (isCorp ? 'corporate_shareholder' : 'individual_shareholder'),
                s.slotIndex || (idx + 1),
                0
            );
        });

        const storedCap = raw.shareCapital || raw.capital || {};
        const capCurrency = storedCap.currency || 'SGD';
        const capClass = storedCap.shareClass || 'Ordinary';
        const ordSharesVal = Number(storedCap.ordinaryShares ?? storedCap.totalShares ?? storedCap.shares ?? storedCap.numShares ?? 0) || 0;
        const ordAmountVal = Number(storedCap.ordinaryAmount ?? storedCap.totalAmount ?? storedCap.issuedCapital ?? storedCap.issued ?? storedCap.amount ?? 0) || 0;
        const prefSharesVal = Number(storedCap.preferenceShares ?? storedCap.preferenceNumberOfShares ?? 0) || 0;
        const prefAmountVal = Number(storedCap.preferenceAmount ?? storedCap.preferenceIssuedCapital ?? 0) || 0;
        const synthOrdShares = (capClass === 'Ordinary & Preference' && storedCap.ordinaryShares == null && storedCap.totalShares != null)
            ? Math.max(0, ordSharesVal - prefSharesVal)
            : ordSharesVal;
        const synthOrdAmount = (capClass === 'Ordinary & Preference' && storedCap.ordinaryAmount == null && storedCap.totalAmount != null)
            ? Math.max(0, ordAmountVal - prefAmountVal)
            : ordAmountVal;

        const w = {
            isPortalAdapter: true,
            data: {
                ...raw,
                companyName: (Array.isArray(raw.names) && raw.names[0]) || raw.companyName || app.business || '—',
                names: Array.isArray(raw.names) && raw.names.length ? raw.names : [raw.companyName || app.business || '—'],
                directors: dirs,
                shareholders: shs,
                shareCapital: {
                    currency: capCurrency,
                    shareClass: capClass,
                    totalShares: capClass === 'Preference' ? 0 : synthOrdShares,
                    totalAmount: capClass === 'Preference' ? 0 : synthOrdAmount,
                    preferenceShares: prefSharesVal,
                    preferenceAmount: prefAmountVal
                },
                capital: {
                    currency: capCurrency,
                    shareClass: capClass,
                    shares: ordSharesVal + (capClass === 'Ordinary & Preference' && storedCap.ordinaryShares != null ? prefSharesVal : 0),
                    amount: ordAmountVal + (capClass === 'Ordinary & Preference' && storedCap.ordinaryAmount != null ? prefAmountVal : 0)
                },
                financialYearEnd: raw.financialYearEnd || raw.fyeDate || '',
                fyeDate: raw.fyeDate || raw.financialYearEnd || '',
                submissionDate: raw.submissionDate || (app.createdAt ? new Date(app.createdAt).toISOString().split('T')[0] : ''),
                hasNomineeShareholders: Boolean(raw.hasNomineeShareholders),
                nomineeShareholderEntries: Array.isArray(raw.nomineeShareholderEntries) ? raw.nomineeShareholderEntries : [],
                hasAdditionalControllers: Boolean(raw.hasAdditionalControllers),
                additionalControllers: Array.isArray(raw.additionalControllers) ? raw.additionalControllers : [],
                needNomineeDirector: Boolean(raw.needNomineeDirector ?? dirs.filter(d => d.slotType === 'local_director').length === 0)
            }
        };

        const d = w.data;
        const suffix = getEntitySuffix(d.entityType, d.jurisdiction);
        let companyName = (d.names && d.names[0]) ? String(d.names[0]).trim() : (d.companyName || '—');
        if (companyName !== '—' && suffix && !companyName.toLowerCase().includes(suffix.toLowerCase())) {
            companyName = `${companyName} ${suffix}`.trim();
        }
        const alt1 = (d.alternativeCompanyName1 || (Array.isArray(d.names) && d.names[1]) || '').trim();
        const alt2 = (d.alternativeCompanyName2 || (Array.isArray(d.names) && d.names[2]) || '').trim();

        const counts = getCounts(w);
        const cap = getShareCapitalState(w);
        const ordTotalPct = round2(shs.reduce((s, x) => s + (Number(x.sharePercentage != null ? x.sharePercentage : x.sharePercent) || 0), 0));
        const prefTotalPct = round2(shs.reduce((s, x) => s + (Number(x.preferenceSharePercentage) || 0), 0));
        const capValid = !!cap.currency && (!cap.ordOn || (cap.ordShares > 0 && cap.ordAmount > 0)) && (!cap.prefOn || (cap.prefShares > 0 && cap.prefAmount > 0)) && cap.totalShares > 0 && cap.totalAmount > 0;
        const allocValid = (!cap.ordOn || ordTotalPct === 100) && (!cap.prefOn || prefTotalPct === 100);

        const dirDone = dirs.filter(x => isRecordComplete(x, false)).length;
        const shDone = shs.filter(x => isRecordComplete(x, true, cap.shareClass)).length;
        const dirsAllOk = dirs.length > 0 && dirDone === dirs.length;

        const hasNom = !!d.hasNomineeShareholders;
        const nomEntries = d.nomineeShareholderEntries || [];
        const nomAllOk = !hasNom || (nomEntries.length > 0 && nomEntries.every(e => isNomineeEntryValid(e, shs)));

        const startDate = parseStartDate(d.submissionDate);
        const fyeOpts = getValidFyeOptions(startDate);
        const fyeIso = d.financialYearEnd || d.fyeDate || '';
        const fyeOpt = fyeOpts.find(o => o.isoDate === fyeIso) || (fyeIso ? null : fyeOpts[0]);
        let fyeDisplay = fyeOpt?.displayLabel || 'Not selected';
        let fyeRecurring = fyeOpt?.recurringLabel || '—';
        let fyeDuration = fyeOpt?.durationText || '—';
        if (!fyeOpt && fyeIso) {
            const parsedFye = parseStartDate(fyeIso);
            fyeDisplay = fmtDisplayDate(parsedFye);
            fyeRecurring = `${parsedFye.getDate()} ${FULL_MONTHS[parsedFye.getMonth()]}`;
            fyeDuration = calcDuration(startDate, parsedFye).text;
        }

        const autoCtrls = getQualifyingAutoControllers(w);
        const hasAdd = !!d.hasAdditionalControllers;
        const addCtrls = d.additionalControllers || [];
        const totalCtrls = autoCtrls.length + (hasAdd ? addCtrls.length : 0);

        const confirmed = Boolean(d.declaration?.confirmed || raw.declarationConfirmed || d.kycSubmittedAt || app.onboardingStatus === 'submitted');
        const dirBreakdown = [
            counts.localDirs > 0 ? `${counts.localDirs} Local Resident${counts.localDirs === 1 ? '' : 's'}` : '',
            counts.foreignDirs > 0 ? `${counts.foreignDirs} Foreign Director${counts.foreignDirs === 1 ? '' : 's'}` : ''
        ].filter(Boolean).join(' · ') || 'No directors';
        const shBreakdown = [
            counts.indShs > 0 ? `${counts.indShs} Individual` : '',
            counts.corpShs > 0 ? `${counts.corpShs} Corporate` : ''
        ].filter(Boolean).join(' · ') || 'No shareholders';

        const renderDocStatusPills = (rec, isCorp) => {
            const pills = [];
            if (isCorp) {
                pills.push(`<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:600;background:${rec.idDocFileName ? '#ecfdf5;color:#047857;border:1px solid #a7f3d0' : '#f8fafc;color:#64748b;border:1px solid #e2e8f0'}">COI / BizFile: ${esc(rec.idDocFileName || 'Pending')}</span>`);
                pills.push(`<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:600;background:${rec.maDocFileName ? '#ecfdf5;color:#047857;border:1px solid #a7f3d0' : '#f8fafc;color:#64748b;border:1px solid #e2e8f0'}">M&amp;A: ${esc(rec.maDocFileName || 'Pending')}</span>`);
                pills.push(`<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:600;background:${rec.ownershipChartFileName ? '#ecfdf5;color:#047857;border:1px solid #a7f3d0' : '#f8fafc;color:#64748b;border:1px solid #e2e8f0'}">Ownership Chart: ${esc(rec.ownershipChartFileName || 'Pending')}</span>`);
            } else {
                pills.push(`<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:600;background:${rec.idDocFileName ? '#ecfdf5;color:#047857;border:1px solid #a7f3d0' : '#f8fafc;color:#64748b;border:1px solid #e2e8f0'}">ID / Passport: ${esc(rec.idDocFileName || 'Pending')}</span>`);
                pills.push(`<span style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:6px;font-size:10.5px;font-weight:600;background:${rec.addressDocFileName ? '#ecfdf5;color:#047857;border:1px solid #a7f3d0' : '#f8fafc;color:#64748b;border:1px solid #e2e8f0'}">Address Proof: ${esc(rec.addressDocFileName || 'Pending')}</span>`);
            }
            return `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">${pills.join('')}</div>`;
        };

        const renderUboListHtml = (uboList, depth = 0) => {
            if (!Array.isArray(uboList) || !uboList.length) return '';
            return uboList.map((u, ui) => {
                const uIsCorp = u.uboEntityKind === 'corporate_entity';
                const uOk = isUboValid(u);
                const nestedUbos = uIsCorp ? getUbos(u) : [];
                return `
                    <div style="margin-top:6px;padding:8px 10px;border-radius:8px;background:${uIsCorp ? '#eff6ff' : '#fffbeb'};border:1px solid ${uIsCorp ? '#bfdbfe' : '#fde68a'};">
                        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;">
                            <div>
                                <strong style="color:${uIsCorp ? '#1e3a8a' : '#92400e'};">${uIsCorp ? `Corporate Holding UBO ${ui + 1}` : `${depth > 0 ? 'Natural Person UBO' : 'UBO'} ${ui + 1}`}:</strong>
                                <strong style="color:#0f172a;margin-left:4px;">${esc(u.fullName || 'Name Pending')}</strong>
                                <span style="color:#64748b;margin-left:6px;" class="sc-kyc-mono">${Number(u.sharePercentage) || 0}% Control</span>
                                ${u.sameAsDirectorId ? `<span style="margin-left:6px;padding:1px 6px;border-radius:4px;background:#ecfdf5;color:#047857;font-size:10px;font-weight:700;">Same As: ${esc(u.sameAsSourceName || 'Linked KYC Profile')}</span>` : ''}
                            </div>
                            <span style="font-size:11px;font-weight:700;color:${uOk ? '#047857' : '#b45309'};">${uOk ? '✓ Ready' : 'Missing fields'}</span>
                        </div>
                        <div style="color:#475569;font-size:11px;margin-top:3px;">
                            <span class="sc-kyc-mono">${esc(u.idType || (uIsCorp ? 'UEN / Reg No' : 'Passport'))}: ${esc(u.idNumber || 'Pending')}</span>
                            ${u.nationality ? ` · ${uIsCorp ? 'Jurisdiction' : 'Nationality'}: ${esc(u.nationality)}` : ''}
                            ${u.dateOfBirth ? ` · ${uIsCorp ? 'Inc. Date' : 'DOB'}: ${esc(u.dateOfBirth)}` : ''}
                            ${formatAddress(u) !== '—' ? ` · ${esc(formatAddress(u))}` : ''}
                        </div>
                        ${!uIsCorp && (u.email || u.phoneNumber) ? `<div style="color:#64748b;font-size:11px;margin-top:2px;">${esc(u.email || 'Email Pending')} · <span class="sc-kyc-mono">${u.phoneNumber ? `${esc(u.phoneCountryCode || '+65')} ${esc(u.phoneNumber)}` : 'Phone Pending'}</span></div>` : ''}
                        ${uIsCorp && u.isPubliclyListed ? `<div style="color:#1d4ed8;font-size:11px;font-weight:600;margin-top:3px;">✓ Publicly Listed / Government-Owned Exemption: ${esc(u.listedExchangeDetails || 'Declared')}</div>` : ''}
                        ${renderDocStatusPills(u, uIsCorp)}
                        ${nestedUbos.length > 0 && !u.isPubliclyListed ? `<div style="margin-left:12px;margin-top:6px;padding-left:10px;border-left:2px solid #93c5fd;">${renderUboListHtml(nestedUbos, depth + 1)}</div>` : ''}
                    </div>
                `;
            }).join('');
        };

        return `
            <div class="sc-kyc-root" style="max-width:100%;display:flex;flex-direction:column;gap:16px;">
                <div class="sc-kyc-card" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:18px 22px;background:linear-gradient(135deg,#f8fafc 0%,#eff6ff 100%);">
                    <div>
                        <h3 style="margin:0;font-size:17px;font-weight:800;color:#0f172a;">Review Your Details</h3>
                        <p style="margin:3px 0 0;font-size:12px;color:#475569;">Complete client onboarding dossier for <strong style="color:#0f172a;">${esc(companyName)}</strong> — directors, share capital, FYE, shareholders, UBOs &amp; statutory declarations.</p>
                    </div>
                    <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;">
                        ${d.kycSubmissionRef ? `<span class="sc-kyc-mono" style="padding:4px 10px;border-radius:8px;background:#ffffff;border:1px solid #cbd5e1;font-size:11px;font-weight:700;color:#1d4ed8;">${esc(d.kycSubmissionRef)}</span>` : ''}
                        <span style="padding:4px 12px;border-radius:999px;font-size:11px;font-weight:700;${confirmed ? 'background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;' : 'background:#fffbeb;color:#b45309;border:1px solid #fde68a;'}">
                            ${confirmed ? (d.kycSubmittedAt ? `✓ Submitted · ${esc(d.kycSubmittedAt)}` : '✓ Client Declaration Confirmed') : 'Onboarding In Progress'}
                        </span>
                    </div>
                </div>

                <!-- 1. Proposed & Backup Company Names -->
                <div class="sc-kyc-card" style="display:flex;flex-direction:column;gap:12px;padding:20px;">
                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
                        <h4 style="margin:0;font-size:14px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                            <span style="color:#2563eb;">${SVG.building}</span>
                            <span>Proposed &amp; Backup Company Names (ACRA Name Reservation)</span>
                        </h4>
                        ${(alt1 || alt2) ? `<span style="padding:3px 10px;border-radius:999px;font-size:11px;font-weight:700;background:#ecfdf5;color:#047857;border:1px solid #a7f3d0;">✓ Backup Names Added</span>` : ''}
                    </div>
                    <div class="sc-kyc-grid-3">
                        <div style="padding:12px 14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;">
                            <span style="display:block;font-size:11px;font-weight:600;color:#64748b;margin-bottom:4px;">1st Choice (Primary)</span>
                            <strong class="sc-kyc-mono" style="font-size:13px;color:#0f172a;">${esc(companyName)}</strong>
                        </div>
                        <div style="padding:12px 14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;">
                            <span style="display:block;font-size:11px;font-weight:600;color:#64748b;margin-bottom:4px;">2nd Choice (Alternative Name 1)</span>
                            <strong class="sc-kyc-mono" style="font-size:13px;color:${alt1 ? '#0f172a' : '#94a3b8'};">${alt1 ? esc(alt1.toLowerCase().includes(suffix.toLowerCase()) ? alt1 : `${alt1} ${suffix}`) : 'Not specified'}</strong>
                        </div>
                        <div style="padding:12px 14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;">
                            <span style="display:block;font-size:11px;font-weight:600;color:#64748b;margin-bottom:4px;">3rd Choice (Alternative Name 2)</span>
                            <strong class="sc-kyc-mono" style="font-size:13px;color:${alt2 ? '#0f172a' : '#94a3b8'};">${alt2 ? esc(alt2.toLowerCase().includes(suffix.toLowerCase()) ? alt2 : `${alt2} ${suffix}`) : 'Not specified'}</strong>
                        </div>
                    </div>
                </div>

                <!-- 2. Structure & Count Verification -->
                <div class="sc-kyc-card" style="padding:20px;">
                    <h4 style="margin:0 0 12px;font-size:14px;font-weight:700;color:#0f172a;">Structure &amp; Count Verification</h4>
                    <div class="sc-kyc-grid-3">
                        <div style="padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;">
                            <div>
                                <span style="font-size:11.5px;color:#64748b;display:block;">Directors</span>
                                <strong class="sc-kyc-mono" style="font-size:14px;color:#0f172a;">${dirDone} / ${dirs.length} Ready</strong>
                                <span style="font-size:11px;color:#64748b;display:block;margin-top:2px;">${esc(dirBreakdown)}</span>
                            </div>
                            ${dirsAllOk ? SVG.checkCircle : SVG.warn}
                        </div>
                        <div style="padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;">
                            <div>
                                <span style="font-size:11.5px;color:#64748b;display:block;">Shareholders</span>
                                <strong class="sc-kyc-mono" style="font-size:14px;color:#0f172a;">${shDone} / ${shs.length} Ready</strong>
                                <span style="font-size:11px;color:#64748b;display:block;margin-top:2px;">${esc(shBreakdown)}</span>
                            </div>
                            ${shs.length > 0 && shDone === shs.length ? SVG.checkCircle : SVG.warn}
                        </div>
                        <div style="padding:14px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:flex;align-items:center;justify-content:space-between;">
                            <div>
                                <span style="font-size:11.5px;color:#64748b;display:block;">Total Share Capital Allocation</span>
                                <strong class="sc-kyc-mono" style="font-size:14px;color:#0f172a;">${cap.shareClass === 'Ordinary & Preference' ? `Ord ${ordTotalPct}% · Pref ${prefTotalPct}%` : (cap.prefOn ? `${prefTotalPct}% / 100%` : `${ordTotalPct}% / 100%`)}</strong>
                                <span class="sc-kyc-mono" style="font-size:11px;color:#64748b;display:block;margin-top:2px;">${esc(cap.currency)} ${fmtMoney(cap.totalAmount)} · ${fmtIntOrDec(cap.totalShares)} Shares</span>
                            </div>
                            ${(allocValid && capValid) ? SVG.checkCircle : SVG.warn}
                        </div>
                    </div>
                </div>

                <!-- 3. Directors -->
                <div class="sc-kyc-card" style="padding:20px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
                        <h4 style="margin:0;font-size:14.5px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                            <span style="color:#059669;">${SVG.userCheck}</span>
                            <span>Directors (${dirs.length} Selected)</span>
                        </h4>
                    </div>
                    <div>
                        ${dirs.length > 0 ? dirs.map((dir) => {
                            const ready = isRecordComplete(dir, false);
                            return `
                                <div style="padding:14px 0;border-bottom:1px solid #f1f5f9;font-size:12px;">
                                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                                        <div>
                                            <strong style="font-size:13.5px;color:#0f172a;">${esc(dir.fullName || 'Incomplete Name')}</strong>
                                            <span style="color:#94a3b8;"> · </span>
                                            <span style="color:#475569;font-weight:600;">${esc(slotLabel(dir))}</span>
                                        </div>
                                        <span style="font-weight:700;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Missing fields'}</span>
                                    </div>
                                    <div style="color:#475569;margin-top:4px;">
                                        <span class="sc-kyc-mono">${esc(dir.idType || 'ID')}: ${esc(dir.idNumber || 'Pending')}</span>
                                        ${dir.nationality ? ` · Nationality: ${esc(dir.nationality)}` : ''}
                                        ${dir.dateOfBirth ? ` · DOB: ${esc(dir.dateOfBirth)}` : ''}
                                        ${dir.expiryDate ? ` · Expiry: ${esc(dir.expiryDate)}` : ''}
                                    </div>
                                    <div style="color:#475569;margin-top:2px;">Address: ${esc(formatAddress(dir))}</div>
                                    <div style="color:#64748b;margin-top:2px;">${esc(dir.email || 'Email Pending')} · <span class="sc-kyc-mono">${dir.phoneNumber ? `${esc(dir.phoneCountryCode || '+65')} ${esc(dir.phoneNumber)}` : 'Phone Pending'}</span></div>
                                    ${renderDocStatusPills(dir, false)}
                                </div>
                            `;
                        }).join('') : `<div style="padding-top:12px;font-size:12px;color:#64748b;">No directors captured yet.</div>`}
                    </div>
                </div>

                <!-- 4. Shareholders, Authorized Representatives & UBOs -->
                <div class="sc-kyc-card" style="padding:20px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
                        <h4 style="margin:0;font-size:14.5px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                            <span style="color:#2563eb;">${SVG.users}</span>
                            <span>Shareholders (${shs.length} Selected)</span>
                        </h4>
                    </div>
                    <div>
                        ${shs.length > 0 ? shs.map((sh) => {
                            const isCorp = sh.slotType === 'corporate_shareholder' || sh.type === 'corporate';
                            const ready = isRecordComplete(sh, true, cap.shareClass);
                            const isNom = hasNom && nomEntries.some(e => e.nomineeShareholderId === sh.id);
                            const reps = isCorp ? getAuthReps(sh) : [];
                            const ubos = isCorp ? getUbos(sh) : [];
                            return `
                                <div style="padding:14px 0;border-bottom:1px solid #f1f5f9;font-size:12px;">
                                    <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;">
                                        <div>
                                            <strong style="font-size:13.5px;color:#0f172a;">${esc(sh.fullName || 'Incomplete Name')}</strong>
                                            <span style="color:#94a3b8;"> · </span>
                                            <span style="color:#475569;font-weight:600;">${esc(slotLabel(sh))}${isNom ? ' · Nominee Shareholder' : ''}</span>
                                            <span style="color:#94a3b8;"> · </span>
                                            <strong class="sc-kyc-mono" style="color:#0f172a;">${esc(formatShareholderAllocLabel(sh, cap))}</strong>
                                            ${sh.sameAsDirectorId ? `<span style="margin-left:6px;padding:1px 6px;border-radius:4px;background:#ecfdf5;color:#047857;font-size:10px;font-weight:700;">Same As: ${esc(sh.sameAsSourceName || 'Linked Director')}</span>` : ''}
                                        </div>
                                        <span style="font-weight:700;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Missing fields'}</span>
                                    </div>
                                    <div style="color:#475569;margin-top:4px;">
                                        <span class="sc-kyc-mono">${esc(sh.idType || (isCorp ? 'UEN / Reg No' : 'ID'))}: ${esc(sh.idNumber || 'Pending')}</span>
                                        ${sh.nationality ? ` · ${isCorp ? 'Country of Inc.' : 'Nationality'}: ${esc(sh.nationality)}` : ''}
                                        ${sh.dateOfBirth ? ` · ${isCorp ? 'Inc. Date' : 'DOB'}: ${esc(sh.dateOfBirth)}` : ''}
                                    </div>
                                    <div style="color:#475569;margin-top:2px;">Address: ${esc(formatAddress(sh))}</div>
                                    ${!isCorp ? `<div style="color:#64748b;margin-top:2px;">${esc(sh.email || 'Email Pending')} · <span class="sc-kyc-mono">${sh.phoneNumber ? `${esc(sh.phoneCountryCode || '+65')} ${esc(sh.phoneNumber)}` : 'Phone Pending'}</span></div>` : ''}
                                    ${renderDocStatusPills(sh, isCorp)}
                                    ${isCorp ? `
                                        <div style="margin-top:10px;padding-left:12px;border-left:2px solid #cbd5e1;display:flex;flex-direction:column;gap:6px;">
                                            ${reps.map((r, ri) => {
                                                const repOk = isRecordComplete(r, false);
                                                return `
                                                    <div style="padding:8px 10px;border-radius:8px;background:#f8fafc;border:1px solid #e2e8f0;">
                                                        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px;">
                                                            <div>
                                                                <strong style="color:#1d4ed8;">Authorized Rep ${ri + 1}:</strong>
                                                                <strong style="color:#0f172a;margin-left:4px;">${esc(r.fullName || 'Name Pending')}</strong>
                                                                ${r.sameAsDirectorId ? `<span style="margin-left:6px;padding:1px 6px;border-radius:4px;background:#ecfdf5;color:#047857;font-size:10px;font-weight:700;">Same As: ${esc(r.sameAsSourceName || 'Linked Director')}</span>` : ''}
                                                            </div>
                                                            <span style="font-size:11px;font-weight:700;color:${repOk ? '#047857' : '#b45309'};">${repOk ? '✓ Ready' : 'Missing fields'}</span>
                                                        </div>
                                                        <div style="color:#475569;font-size:11px;margin-top:3px;">
                                                            <span class="sc-kyc-mono">${esc(r.idType || 'Passport')}: ${esc(r.idNumber || 'Pending')}</span>
                                                            ${r.nationality ? ` · Nationality: ${esc(r.nationality)}` : ''}
                                                            ${formatAddress(r) !== '—' ? ` · ${esc(formatAddress(r))}` : ''}
                                                        </div>
                                                        <div style="color:#64748b;font-size:11px;margin-top:2px;">${esc(r.email || 'Email Pending')} · <span class="sc-kyc-mono">${r.phoneNumber ? `${esc(r.phoneCountryCode || '+65')} ${esc(r.phoneNumber)}` : 'Phone Pending'}</span></div>
                                                        ${renderDocStatusPills(r, false)}
                                                    </div>
                                                `;
                                            }).join('')}
                                            ${renderUboListHtml(ubos, 0)}
                                        </div>
                                    ` : ''}
                                </div>
                            `;
                        }).join('') : `<div style="padding-top:12px;font-size:12px;color:#64748b;">No shareholders captured yet.</div>`}
                    </div>
                </div>

                <!-- 5. Nominee Shareholder Declaration -->
                <div class="sc-kyc-card" style="padding:20px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
                        <h4 style="margin:0;font-size:14.5px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                            <span style="color:#2563eb;">${SVG.userCheck}</span>
                            <span>Nominee Shareholder Declaration (${hasNom ? `${nomEntries.length} Recorded` : 'None'})</span>
                        </h4>
                    </div>
                    <div style="padding-top:12px;font-size:12px;color:#475569;">
                        ${hasNom ? (nomEntries.length > 0 ? nomEntries.map((e, i) => {
                            const s = shs.find(x => x.id === e.nomineeShareholderId);
                            const nr = e.nominatorRecord || {};
                            const ready = isNomineeEntryValid(e, shs);
                            return `
                                <div style="padding:10px 0;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;">
                                    <div>
                                        <strong style="color:#0f172a;">${esc(s ? (s.fullName || slotLabel(s)) : 'Nominee Shareholder Not Selected')}</strong>
                                        <span> · Nominee for <strong style="color:#0f172a;">${esc(nr.fullName || `Nominator ${i + 1}`)}</strong> (${e.nominatorType === 'corporate' ? 'Corporate' : 'Individual'})</span>
                                        <div class="sc-kyc-mono" style="color:#64748b;margin-top:2px;">Nominator ${esc(nr.idType || 'ID')}: ${esc(nr.idNumber || 'Pending')}${nr.email ? ` · ${esc(nr.email)}` : ''}${nr.phoneNumber ? ` · ${esc(nr.phoneCountryCode || '+65')} ${esc(nr.phoneNumber)}` : ''}</div>
                                        ${formatAddress(nr) !== '—' ? `<div style="color:#64748b;margin-top:2px;">Address: ${esc(formatAddress(nr))}</div>` : ''}
                                    </div>
                                    <span style="font-weight:700;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Missing Nominator fields'}</span>
                                </div>
                            `;
                        }).join('') : `<span style="color:#b45309;">Nominee shareholder box is checked, but no nominee shareholder entry has been added yet.</span>`) : `No nominee shareholders declared — all shareholders hold shares on their own behalf.`}
                    </div>
                </div>

                <!-- 6. Share Capital & Financial Year End & Registrable Controllers -->
                <div class="sc-kyc-grid-2">
                    <div class="sc-kyc-card" style="padding:20px;">
                        <h4 style="margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid #f1f5f9;font-size:14.5px;font-weight:700;color:#0f172a;">Share Capital</h4>
                        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;font-size:12px;">
                            <div><span style="color:#64748b;display:block;">Currency &amp; Class(es)</span><strong style="color:#0f172a;font-size:13px;">${esc(cap.currency)} · ${esc(cap.shareClass)}</strong></div>
                            <div><span style="color:#64748b;display:block;">Total Paid-Up Share Capital</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13px;">${esc(cap.currency)} ${fmtMoney(cap.totalAmount)} (${fmtIntOrDec(cap.totalShares)} shares)</strong></div>
                            ${cap.ordOn ? `<div><span style="color:#64748b;display:block;">Ordinary Shares</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13px;">${fmtIntOrDec(cap.ordShares)} (${esc(cap.currency)} ${fmtMoney(cap.ordAmount)})</strong></div>` : ''}
                            ${cap.prefOn ? `<div><span style="color:#64748b;display:block;">Preference Shares</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13px;">${fmtIntOrDec(cap.prefShares)} (${esc(cap.currency)} ${fmtMoney(cap.prefAmount)})</strong></div>` : ''}
                        </div>
                    </div>

                    <div class="sc-kyc-card" style="padding:20px;">
                        <h4 style="margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid #f1f5f9;font-size:14.5px;font-weight:700;color:#0f172a;">Financial Year End</h4>
                        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;font-size:12px;">
                            <div><span style="color:#64748b;display:block;">First FYE</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13px;">${esc(fyeDisplay)}</strong></div>
                            <div><span style="color:#64748b;display:block;">Recurring Annual</span><strong style="color:#0f172a;font-size:13px;">${esc(fyeRecurring)}</strong></div>
                            <div><span style="color:#64748b;display:block;">First Period</span><strong class="sc-kyc-mono" style="color:#0f172a;font-size:13px;">${esc(fyeDuration)}</strong></div>
                        </div>
                    </div>
                </div>

                <div class="sc-kyc-card" style="padding:20px;">
                    <div style="display:flex;align-items:center;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid #f1f5f9;">
                        <h4 style="margin:0;font-size:14.5px;font-weight:700;color:#0f172a;display:flex;align-items:center;gap:8px;">
                            <span style="color:#059669;">${SVG.shield}</span>
                            <span>Registrable Controllers (${totalCtrls})</span>
                        </h4>
                    </div>
                    <div style="font-size:12px;">
                        ${autoCtrls.map((sh, i) => `
                            <div style="padding:10px 0;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;gap:12px;">
                                <div>
                                    <strong style="color:#0f172a;">${esc(sh.fullName || `Controller ${i + 1}`)}</strong>
                                    <span style="color:#64748b;"> · Registrable Controller (${esc(formatShareholderAllocLabel(sh, cap))})</span>
                                    <div class="sc-kyc-mono" style="color:#64748b;margin-top:2px;">${esc(sh.idType || 'ID')}: ${esc(sh.idNumber || 'Pending')}</div>
                                </div>
                                <span style="font-weight:700;color:#047857;">✓ ≥ 25% Shareholding</span>
                            </div>
                        `).join('')}
                        ${hasAdd ? addCtrls.map((c, i) => {
                            const p = c.sourceType === 'existing_director' ? dirs.find(x => x.id === c.directorId) : c.personRecord;
                            const ready = isAdditionalControllerValid(c, dirs);
                            return `
                                <div style="padding:10px 0;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;gap:12px;">
                                    <div>
                                        <strong style="color:#0f172a;">${esc(p?.fullName || `Additional Controller ${i + 1}`)}</strong>
                                        <span style="color:#64748b;"> · ${c.sourceType === 'existing_director' ? 'Existing Director' : 'New Individual'}</span>
                                        <div style="color:#64748b;margin-top:2px;">${esc(getControlBasisLabel(c.controlBasis))}${p?.idNumber ? ` · ${esc(p.idType || 'ID')}: ${esc(p.idNumber)}` : ''}</div>
                                    </div>
                                    <span style="font-weight:700;color:${ready ? '#047857' : '#b45309'};">${ready ? '✓ Ready' : 'Incomplete'}</span>
                                </div>
                            `;
                        }).join('') : ''}
                        ${totalCtrls === 0 ? `<div style="padding-top:12px;color:#b45309;">No registrable controllers specified (no shareholder holds ≥ 25% and no additional controller added).</div>` : ''}
                    </div>
                </div>
            </div>
        `;
    };
})();
