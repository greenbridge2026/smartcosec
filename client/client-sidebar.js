// Synchronously load sequence ID map from localStorage if available
try {
    const cached = localStorage.getItem('globalisor_app_seq_map');
    if (cached) {
        window.appSeqMap = JSON.parse(cached);
    }
} catch (e) {
    console.error("Error loading cached app sequence map", e);
}

// Sync from other tabs/portals
window.addEventListener('storage', (e) => {
    if (e.key === 'globalisor_app_seq_map') {
        try {
            window.appSeqMap = JSON.parse(e.newValue);
            window.dispatchEvent(new CustomEvent('appSeqMapUpdated', { detail: window.appSeqMap }));
        } catch (err) {
            console.error("Error updating sequence map from storage", err);
        }
    }
});

// Background sync function
window.initAppSeqMap = async function () {
    try {
        const token = localStorage.getItem('token');
        const headers = token ? { 'Authorization': 'Bearer ' + token } : {};
        const res = await fetch('/api/applications', { headers });
        if (res.ok) {
            const apps = await res.json();
            if (apps && Array.isArray(apps)) {
                // Sort chronologically (oldest first)
                apps.sort((a, b) => (a.id || '').localeCompare(b.id || ''));
                const map = {};
                apps.forEach((app, idx) => {
                    map[app.id] = 101 + idx;
                });
                localStorage.setItem('globalisor_app_seq_map', JSON.stringify(map));
                window.appSeqMap = map;
                // Trigger customized event for real-time rendering refresh if needed
                window.dispatchEvent(new CustomEvent('appSeqMapUpdated', { detail: map }));
                return map;
            }
        }
    } catch (e) {
        console.error("Failed to sync application sequence IDs", e);
    }
    return window.appSeqMap || {};
};

// Start background sync
window.initAppSeqMap();
document.addEventListener('DOMContentLoaded', () => {
    // Restore sidebar collapse preference before rendering to prevent layout shift/flicker
    if (localStorage.getItem('sidebar_collapsed') === 'true') {
        document.body.classList.add('sidebar-collapsed');
    }

    // 0. Inject custom client styles (font size enlargement & sidebar collapse)
    const style = document.createElement('style');
    style.id = 'client-sidebar-custom-styles';
    style.textContent = `
        html {
            font-size: 14px !important;
        }

        .main-container {
            padding-bottom: 6.5rem !important;
            transition: padding-left 0.3s ease-in-out;
        }

        #left-sidebar {
            transition: transform 0.3s ease-in-out, width 0.3s ease-in-out !important;
        }

        @media (max-width: 1023px) {
            .main-container {
                padding-bottom: 6.5rem !important;
            }
        }

        /* Sidebar Collapse & Desktop/Mobile Alignment Guard */
        @media (min-width: 1024px) {
            #client-mobile-header {
                display: none !important;
            }
            .lg\\:pl-64 {
                padding-left: 16rem !important;
            }
            #left-sidebar {
                transform: translateX(0) !important;
            }
            body.sidebar-collapsed #left-sidebar {
                width: 84px !important;
                transform: translateX(0) !important;
                box-shadow: 4px 0 24px rgba(15, 23, 42, 0.04) !important;
            }
            body.sidebar-collapsed .lg\\:pl-64 {
                padding-left: 84px !important;
            }
            body.sidebar-collapsed #left-sidebar .sidebar-text {
                display: none !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-brand-header {
                padding: 18px 12px !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 12px !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-brand-row {
                flex-direction: column !important;
                align-items: center !important;
                justify-content: center !important;
                gap: 10px !important;
                width: 100% !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-logo-group {
                gap: 0 !important;
                justify-content: center !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-desktop-toggle {
                width: 36px !important;
                height: 36px !important;
                padding: 0 !important;
                border-radius: 10px !important;
                background: #f8fafc !important;
                border: 1px solid #e2e8f0 !important;
                color: #475569 !important;
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                margin: 0 auto !important;
                box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04) !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-desktop-toggle:hover {
                background: #eff6ff !important;
                border-color: #bfdbfe !important;
                color: #2563eb !important;
            }
            #sidebar-collapsed-company {
                display: none !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-collapsed-company {
                display: flex !important;
                align-items: center !important;
                justify-content: center !important;
                width: 40px !important;
                height: 40px !important;
                border-radius: 12px !important;
                background: linear-gradient(135deg, #2563eb 0%, #4f46e5 100%) !important;
                color: #ffffff !important;
                font-size: 12px !important;
                font-weight: 800 !important;
                letter-spacing: 0.03em !important;
                box-shadow: 0 4px 12px rgba(37, 99, 235, 0.25) !important;
                margin: 0 auto !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-nav-list {
                padding: 16px 12px !important;
                display: flex !important;
                flex-direction: column !important;
                align-items: center !important;
                gap: 8px !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-nav-list a:not(.hidden),
            body.sidebar-collapsed #left-sidebar #sidebar-nav-list button:not(.hidden) {
                width: 44px !important;
                height: 44px !important;
                justify-content: center !important;
                align-items: center !important;
                padding: 0 !important;
                margin: 0 auto !important;
                border-radius: 12px !important;
                gap: 0 !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-nav-list a.bg-blue-50,
            body.sidebar-collapsed #left-sidebar #sidebar-nav-list button.bg-blue-50 {
                box-shadow: 0 2px 8px rgba(37, 99, 235, 0.14) !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-footer-bar {
                padding: 14px 8px !important;
                justify-content: center !important;
            }
            #sidebar-footer-mini {
                display: none !important;
            }
            body.sidebar-collapsed #left-sidebar #sidebar-footer-mini {
                display: block !important;
                font-size: 10px !important;
                font-weight: 700 !important;
                color: #94a3b8 !important;
                letter-spacing: 0.04em !important;
            }
        }

        @media (max-width: 1023px) {
            body.sidebar-collapsed #left-sidebar {
                transform: translateX(-100%) !important;
            }
            body.sidebar-collapsed .lg\\:pl-64 {
                padding-left: 0 !important;
            }
        }
    `;
    document.head.appendChild(style);

    // 1. Remove/Hide old top-nav
    const oldNav = document.querySelector('.top-nav');
    if (oldNav) {
        oldNav.remove();
    }

    // 2. Wrap main container
    const main = document.querySelector('.main-container');
    if (main) {
        const wrapper = document.createElement('div');
        wrapper.className = 'lg:pl-64 min-h-screen flex flex-col';
        main.parentNode.insertBefore(wrapper, main);
        wrapper.appendChild(main);
    }

    // Get auth user details & company context
    const authString = localStorage.getItem('client_auth');
    const auth = authString ? JSON.parse(authString) : { name: 'Client User' };
    const reqData = (window.state && window.state.requirements && window.state.requirements.excelData) ? window.state.requirements.excelData : ((window.state && window.state.requirements) || {});
    const proposedName = Array.isArray(reqData.names) && reqData.names[0] ? reqData.names[0] : (reqData.proposedCompanyName || '');
    let incorpFallbackName = '';
    try {
        const incorpRaw = JSON.parse(localStorage.getItem('incorporate_latest_submission') || 'null');
        const incorpEmail = ((incorpRaw && (incorpRaw.email || (incorpRaw.contact && incorpRaw.contact.email))) || '').trim().toLowerCase();
        const curEmail = ((auth && auth.email) || '').trim().toLowerCase();
        if (incorpRaw && incorpRaw.companyName && (!curEmail || !incorpEmail || incorpEmail === curEmail)) {
            incorpFallbackName = String(incorpRaw.companyName).trim();
        }
    } catch (e) {}
    const companyName = reqData.companyName || proposedName || (window.state && window.state.user && window.state.user.companyName) || (window.state && window.state.companyName) || auth.companyName || incorpFallbackName || 'Pending Company Registration';
    const uen = reqData.uen || (window.state && window.state.user && window.state.user.uen) || auth.uen || 'Pending';
    const registeredName = auth.name || [auth.firstName, auth.lastName].filter(Boolean).join(' ').trim() || 'Client User';
    const initials = registeredName.split(/\s+/).filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'CL';
    const coInitials = companyName.split(/\s+/).filter(Boolean).map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'CO';

    // 3. Inject Mobile Header & Sidebar
    const isMessagesPage = window.location.pathname.includes('messages.html');

    const mobileHeader = `
        <header id="client-mobile-header" class="lg:hidden flex items-center justify-between px-6 py-4 bg-white/40 border-b border-white/60 sticky top-0 z-30 backdrop-blur-md">
            <div class="flex items-center gap-2 cursor-pointer" onclick="window.location.href='portal.html'">
                <span class="font-outfit font-black text-slate-900 text-lg uppercase tracking-wider">SmartCosec</span>
            </div>
            <button onclick="toggleMobileSidebar()" class="p-2 text-slate-600 hover:bg-slate-100/50 rounded-xl transition-colors">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                </svg>
            </button>
        </header>
    `;

    const urlParams = new URLSearchParams(window.location.search);
    const isNewClient = localStorage.getItem('is_new_client') === 'true' ||
        localStorage.getItem('globalisor_is_new_client') === 'true' ||
        urlParams.get('is_new') === 'true' ||
        urlParams.get('tab') === 'onboarding';

    const SIDEBAR_SVGS = {
        'home': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
        'profile': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M9 8h1"/><path d="M9 12h1"/><path d="M9 16h1"/><path d="M14 8h1"/><path d="M14 12h1"/><path d="M14 16h1"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/></svg>`,
        'compliance': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>`,
        'messages': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>`,
        'documents': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>`,
        'mailbox': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
        'directors': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
        'reports': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
        'tasks': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><polyline points="9 11 12 14 22 4"/></svg>`,
        'billing': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
        'blogs': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8"/><path d="M15 18h-5"/><path d="M10 6h8v4h-8V6Z"/></svg>`,
        'settings': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
        'help': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
        'onboarding': `<svg xmlns="http://www.w3.org/2000/svg" class="w-5 h-5 text-slate-400 group-hover:text-slate-900 transition-colors flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M9 14h6"/><path d="M9 18h6"/><path d="M12 10h.01"/></svg>`
    };

    const getLinkHtml = (tabId, icon, label, badgeCount, badgeId, isHidden = false) => {
        const svgIcon = SIDEBAR_SVGS[tabId] || '';
        const badgeIdAttr = badgeId ? `id="${badgeId}"` : '';
        const badgeHtml = (badgeCount || badgeId) ? `<span ${badgeIdAttr} class="ml-auto px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-600 text-white leading-none ${badgeCount ? '' : 'hidden'}">${badgeCount || 0}</span>` : '';
        const hiddenClass = isHidden ? ' hidden' : '';
        const hiddenStyle = isHidden ? ' style="display:none;"' : '';
        if (tabId === 'messages') {
            return `<a href="messages.html" class="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition-colors group font-semibold text-sm text-slate-600${hiddenClass}"${hiddenStyle} id="nav-messages" title="${label}">
                ${svgIcon} <span class="sidebar-text">${label}</span> ${badgeHtml}
            </a>`;
        }
        if (isMessagesPage) {
            return `<a href="portal.html?tab=${tabId}" class="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition-colors group font-semibold text-sm text-slate-600${hiddenClass}"${hiddenStyle} id="nav-${tabId}" title="${label}">
                ${svgIcon} <span class="sidebar-text">${label}</span> ${badgeHtml}
            </a>`;
        } else {
            return `<button onclick="switchTab('${tabId}'); if(window.innerWidth < 1024) toggleMobileSidebar();" class="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 hover:text-slate-900 transition-colors group font-semibold text-sm text-left text-slate-600${hiddenClass}"${hiddenStyle} id="nav-${tabId}" title="${label}">
                ${svgIcon} <span class="sidebar-text">${label}</span> ${badgeHtml}
            </button>`;
        }
    };

    const isInitiallyActivated = Boolean(window.state && window.state.portalActivated === true);
    const hideOther = !isInitiallyActivated && !isMessagesPage;
    let sidebarNavLinks = `
        ${getLinkHtml('home', 'home', 'Dashboard', null, null, hideOther)}
        ${getLinkHtml('profile', 'profile', 'Company Profile', null, null, hideOther)}
        ${getLinkHtml('compliance', 'compliance', 'Compliance', null, null, hideOther)}
        ${getLinkHtml('messages', 'messages', 'Messages & Chat', null, 'client-messages-unread-badge', hideOther)}
        ${getLinkHtml('onboarding', 'onboarding', 'Onboarding', null, null, false)}
        ${getLinkHtml('documents', 'documents', 'Documents', null, null, hideOther)}
        ${getLinkHtml('mailbox', 'mailbox', 'Mail Box', null, null, hideOther)}
        ${getLinkHtml('directors', 'directors', 'Directors & Shareholders', null, null, hideOther)}
        ${getLinkHtml('tasks', 'tasks', 'Tasks', null, 'client-tasks-badge', hideOther)}
        ${getLinkHtml('billing', 'billing', 'Billing & Invoices', null, null, hideOther)}
        ${getLinkHtml('blogs', 'blogs', 'Blogs', null, null, hideOther)}
        ${getLinkHtml('settings', 'settings', 'Settings', null, null, hideOther)}
    `;

    const sidebar = `
        <div id="sidebar-overlay" onclick="toggleMobileSidebar()" class="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden hidden"></div>
        <aside id="left-sidebar" class="fixed inset-y-0 left-0 z-50 w-64 bg-white text-slate-700 flex flex-col border-r border-slate-200 transform -translate-x-full lg:translate-x-0 transition-transform duration-300 ease-in-out">
            <div id="sidebar-brand-header" class="px-6 py-6 border-b border-slate-100 flex flex-col gap-4">
                <div id="sidebar-brand-row" class="flex items-center justify-between">
                    <div id="sidebar-logo-group" class="flex items-center gap-3">
                        <div class="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0">S</div>
                        <div class="sidebar-text">
                            <h1 class="font-outfit font-black text-slate-900 text-base leading-none uppercase tracking-wider">SmartCosec</h1>
                            <span class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">Client Portal</span>
                        </div>
                    </div>
                    <button id="sidebar-desktop-toggle" onclick="toggleDesktopSidebar()" class="hidden lg:flex p-1.5 hover:bg-slate-100 rounded-lg text-slate-500 hover:text-slate-900 transition-colors shrink-0 cursor-pointer" title="Toggle Menu Bar">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                        </svg>
                    </button>
                </div>

                <!-- Compact Company Initials Pill when collapsed -->
                <div id="sidebar-collapsed-company" title="${companyName} (UEN: ${uen})">${coInitials}</div>

                <!-- Blue Client Company Card Above Dashboard -->
                <div class="p-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl text-white shadow-md flex items-center gap-3 sidebar-text">
                    <div class="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center text-white shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18"/><path d="M9 8h1"/><path d="M9 12h1"/><path d="M9 16h1"/><path d="M14 8h1"/><path d="M14 12h1"/><path d="M14 16h1"/><path d="M5 21V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16"/></svg>
                    </div>
                    <div class="min-w-0 flex-1">
                        <h3 id="sidebar-company-name" class="font-extrabold text-xs leading-tight truncate">${companyName}</h3>
                        <p id="sidebar-company-uen" class="text-[10px] font-mono text-blue-100 font-bold mt-0.5 truncate">UEN: ${uen}</p>
                    </div>
                </div>
            </div>

            <div id="sidebar-nav-list" class="flex-1 px-4 py-4 overflow-y-auto space-y-1">
                ${sidebarNavLinks}

                <!-- Need Help Card -->
                <div class="mt-6 p-4 bg-blue-50/60 border border-blue-100/80 rounded-2xl space-y-2 sidebar-text">
                    <h4 class="font-extrabold text-slate-900 text-xs">Need help?</h4>
                    <p class="text-[11px] text-slate-500 leading-relaxed">Our support team is here to help you.</p>
                    <a href="mailto:info@smartcosec.com" class="w-full mt-2 py-2 px-3 bg-white border border-blue-200 text-blue-600 rounded-xl font-bold text-xs flex items-center justify-between hover:bg-blue-50 transition-all shadow-sm">
                        <span class="flex items-center gap-1.5"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg> Contact Support</span>
                        <span>→</span>
                    </a>
                </div>

            </div>

            <div id="sidebar-footer-bar" class="p-4 border-t border-slate-100 flex items-center justify-center">
                <span class="text-[10px] text-slate-400 font-medium sidebar-text">© 2026 SmartCosec</span>
                <span id="sidebar-footer-mini" title="© 2026 SmartCosec">© '26</span>
            </div>
        </aside>
    `;

    const expandBtnHtml = `
        <button id="sidebar-expand-btn" onclick="toggleDesktopSidebar()" class="fixed top-6 left-6 z-40 bg-white text-slate-600 border border-slate-200 p-3 rounded-2xl shadow-xl hover:scale-105 hover:bg-slate-50 transition-all hidden" title="Show Menu Bar">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
            </svg>
        </button>
    `;
    document.body.insertAdjacentHTML('afterbegin', mobileHeader + sidebar + expandBtnHtml);

    // Inject profile section into the top-right corner of global-header
    const globalHeader = document.getElementById('global-header');
    if (globalHeader) {
        globalHeader.style.position = 'relative';
        globalHeader.style.zIndex = '100';
        const profileDiv = document.createElement('div');
        profileDiv.className = 'flex items-center gap-4 relative';
        profileDiv.style.zIndex = '10000';
        profileDiv.innerHTML = `
            <!-- Notifications -->
            <div style="position:relative;">
                <button id="client-bell-btn" onclick="window._clientToggleBell(event)" class="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors relative" title="Notifications">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                    <span id="client-notif-badge" style="display:none;position:absolute;top:4px;right:4px;min-width:14px;height:14px;padding:0 2px;background:#ef4444;border-radius:9999px;border:2px solid #fff;font-size:8px;font-weight:700;color:#fff;line-height:10px;text-align:center;box-sizing:border-box;"></span>
                </button>
                <div id="client-notif-dropdown" style="display:none;position:absolute;top:calc(100% + 8px);right:0;width:300px;background:#fff;border:1px solid #e2e8f0;border-radius:16px;box-shadow:0 20px 60px rgba(0,0,0,0.2);z-index:99999;overflow:hidden;font-family:'Outfit',sans-serif;">
                    <div style="padding:10px 14px;border-bottom:1px solid #f1f5f9;display:flex;justify-content:space-between;align-items:center;background:#f8fafc;">
                        <span style="font-size:12px;font-weight:700;color:#0f172a;">🔔 Notifications</span>
                        <button onclick="window._clientMarkAllRead(event)" style="font-size:10px;color:#3b82f6;font-weight:700;background:none;border:none;cursor:pointer;">Mark all read</button>
                    </div>
                    <div id="client-notif-list" style="max-height:280px;overflow-y:auto;"></div>
                </div>
            </div>

            <!-- Profile Info -->
            <div class="flex items-center gap-3 pl-4 border-l border-slate-200">
                <div id="user-avatar" class="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs flex-shrink-0">${initials}</div>
                <div class="flex flex-col leading-none">
                    <span id="user-name" class="text-xs font-semibold text-slate-900 max-w-[150px] truncate">${registeredName}</span>
                    <button onclick="logout()" class="text-[10px] text-red-500 font-bold hover:underline text-left mt-0.5 border-0 bg-transparent cursor-pointer">Logout</button>
                </div>
            </div>
        `;
        globalHeader.appendChild(profileDiv);
    }

    // Set active navigation highlight
    window.updateClientSidebarActive = function (tabId) {
        document.querySelectorAll('#left-sidebar a, #left-sidebar button').forEach(el => {
            if (el.id === 'nav-' + tabId) {
                el.classList.add('bg-blue-50', 'text-blue-600');
                el.classList.remove('hover:bg-slate-100', 'hover:text-slate-900', 'text-slate-600');
                const icon = el.querySelector('svg');
                if (icon) {
                    icon.classList.remove('text-slate-400');
                    icon.classList.add('text-blue-600');
                }
            } else {
                el.classList.remove('bg-blue-50', 'text-blue-600');
                el.classList.add('text-slate-600');
                const icon = el.querySelector('svg');
                if (icon) {
                    icon.classList.add('text-slate-400');
                    icon.classList.remove('text-blue-600');
                }
            }
        });
    };

    if (isMessagesPage) {
        updateClientSidebarActive('messages');
    } else {
        // Active tab on portal.html will be updated by portal-main.js on load
        const urlParams = new URLSearchParams(window.location.search);
        const targetTab = urlParams.get('tab') || 'home';
        updateClientSidebarActive(targetTab);
    }

    if (window.lucide) {
        window.lucide.createIcons();
    }

    // ---- Client Notification Bell Logic ----
    window._clientNotifications = [];

    window._clientFormatNotifMessage = function (msg) {
        if (!msg) return "";
        const colonIdx = msg.indexOf(':');
        if (colonIdx !== -1) {
            const prefix = msg.substring(0, colonIdx + 1);
            const rest = msg.substring(colonIdx + 1).trim();
            if (rest.startsWith('{') && rest.endsWith('}')) {
                try {
                    const parsed = JSON.parse(rest);
                    if (parsed && typeof parsed.text === 'string') {
                        return prefix + " " + parsed.text;
                    }
                } catch (e) { }
            }
        }
        if (msg.startsWith('{') && msg.endsWith('}')) {
            try {
                const parsed = JSON.parse(msg);
                if (parsed && typeof parsed.text === 'string') {
                    return parsed.text;
                }
            } catch (e) { }
        }
        return msg;
    };

    window._clientToggleBell = function (e) {
        e.stopPropagation();
        const dd = document.getElementById('client-notif-dropdown');
        if (!dd) return;
        const isOpen = dd.style.display === 'block';
        dd.style.display = isOpen ? 'none' : 'block';
        if (!isOpen) {
            setTimeout(() => {
                document.addEventListener('click', window._clientCloseBell, { once: true });
            }, 10);
        }
    };

    window._clientCloseBell = function () {
        const dd = document.getElementById('client-notif-dropdown');
        if (dd) dd.style.display = 'none';
    };

    window._clientMarkAllRead = async function (e) {
        e.stopPropagation();
        try {
            const auth = JSON.parse(localStorage.getItem('client_auth') || '{}');
            const clientId = auth.id || auth.userId || '';
            if (clientId) await fetch(`/api/notifications/read-all?clientId=${clientId}`, { method: 'POST' });
        } catch (err) { }
        const auth = JSON.parse(localStorage.getItem('client_auth') || '{}');
        const clientId = auth.id || auth.userId || '';
        window._clientNotifications = window._clientNotifications.map(n => {
            const readBy = n.readBy || [];
            if (!readBy.includes(clientId)) {
                readBy.push(clientId);
            }
            return { ...n, readBy };
        });
        window._clientRenderNotifications();
    };

    window._clientRenderNotifications = function () {
        const list = document.getElementById('client-notif-list');
        const badge = document.getElementById('client-notif-badge');
        if (!list) return;
        const auth = JSON.parse(localStorage.getItem('client_auth') || '{}');
        const clientId = auth.id || auth.userId || '';
        const notifs = window._clientNotifications || [];
        const unread = notifs.filter(n => !n.readBy || !n.readBy.includes(clientId)).length;
        if (badge) {
            if (unread > 0) {
                badge.style.display = 'inline-flex';
                badge.textContent = unread > 99 ? '99+' : unread;
            } else {
                badge.style.display = 'none';
            }
        }
        if (typeof window._clientFetchUnreadMessagesCount === 'function') {
            window._clientFetchUnreadMessagesCount();
        }
        if (notifs.length === 0) {
            list.innerHTML = '<div style="padding:20px;text-align:center;color:#94a3b8;font-size:12px;">No notifications yet</div>';
            return;
        }
        list.innerHTML = notifs.slice(0, 20).map(n => {
            const isRead = n.readBy && n.readBy.includes(clientId);
            const displayMsg = window._clientFormatNotifMessage(n.message || n.description || '');
            return `
            <div onclick="window._clientNotifClick('${n.id || ''}','${n.link || ''}')" style="padding:10px 14px;border-bottom:1px solid #f8fafc;cursor:pointer;background:${isRead ? '#fff' : '#eff6ff'};">
                <div style="font-size:12px;font-weight:700;color:#0f172a;margin-bottom:2px;">${n.title || 'Notification'}</div>
                <div style="font-size:11px;color:#64748b;line-height:1.4;">${displayMsg}</div>
                <div style="font-size:10px;color:#94a3b8;margin-top:4px;">${n.timestamp ? new Date(n.timestamp).toLocaleString() : ''}</div>
            </div>
            `;
        }).join('');
    };

    window._clientNotifClick = async function (id, link) {
        const auth = JSON.parse(localStorage.getItem('client_auth') || '{}');
        const clientId = auth.id || auth.userId || '';
        if (id) {
            try {
                await fetch(`/api/notifications/read`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ notifId: id, clientId: clientId })
                });
            } catch (e) { }
            const n = window._clientNotifications.find(n => n.id === id);
            if (n) {
                if (!n.readBy) n.readBy = [];
                if (!n.readBy.includes(clientId)) {
                    n.readBy.push(clientId);
                }
            }
            window._clientRenderNotifications();
        }
        window._clientCloseBell();
        if (link && link !== 'undefined' && link !== '' && link !== '#') {
            window.location.href = link;
        } else {
            window.location.href = 'messages.html';
        }
    };

    window._clientFetchUnreadMessagesCount = async function () {
        try {
            const auth = JSON.parse(localStorage.getItem('client_auth') || '{}');
            const clientId = auth.id || auth.userId || '';
            if (!clientId) return;

            let count = 0;
            const res = await fetch(`/api/messages?clientId=${clientId}`);
            if (res.ok) {
                const msgs = await res.json();
                if (Array.isArray(msgs)) {
                    count = msgs.filter(m => m.senderRole !== 'client' && (!m.isRead || m.isRead === false)).length;
                }
            }

            if (window._clientNotifications && Array.isArray(window._clientNotifications)) {
                const notifMsgUnread = window._clientNotifications.filter(n =>
                    n.type === 'message' && (!n.readBy || !n.readBy.includes(clientId))
                ).length;
                if (notifMsgUnread > count) {
                    count = notifMsgUnread;
                }
            }

            const badge = document.getElementById('client-messages-unread-badge');
            if (badge) {
                if (count > 0) {
                    badge.textContent = count > 99 ? '99+' : count;
                    badge.classList.remove('hidden');
                    badge.style.display = 'inline-flex';
                } else {
                    badge.classList.add('hidden');
                    badge.style.display = 'none';
                }
            }
        } catch (e) { }
    };

    window._clientFetchNotifications = async function () {
        try {
            const auth = JSON.parse(localStorage.getItem('client_auth') || '{}');
            const clientId = auth.id || auth.userId || '';
            if (!clientId) return;
            const emailParam = auth.email ? `&email=${encodeURIComponent(auth.email)}` : '';
            const res = await fetch(`/api/notifications?clientId=${encodeURIComponent(clientId)}&role=client${emailParam}`);
            if (res.ok) {
                const data = await res.json();
                window._clientNotifications = Array.isArray(data) ? data : (data.notifications || []);
                window._clientRenderNotifications();
            }
        } catch (e) { }
        window._clientFetchUnreadMessagesCount();
    };

    window._clientFetchNotifications();
    window._clientFetchUnreadMessagesCount();
    if (!window._clientNotifInterval) {
        window._clientNotifInterval = setInterval(() => {
            window._clientFetchNotifications();
            window._clientFetchUnreadMessagesCount();
        }, 10000);
    }

    // WebSocket for real-time client notifications
    let clientWsReconnectDelay = 2000;
    let clientWsReconnectTimeout = null;

    function initClientSidebarWs() {
        try {
            const auth = JSON.parse(localStorage.getItem('client_auth') || '{}');
            const clientId = auth.id || auth.userId || '';
            if (!clientId) return;

            const wsProtocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
            const wsHost = location.host;
            const ws = new WebSocket(`${wsProtocol}//${wsHost}/api/ws/chat?userId=${encodeURIComponent(clientId)}&role=client`);

            ws.onopen = function () {
                clientWsReconnectDelay = 2000;
            };

            ws.onmessage = function (evt) {
                try {
                    const msg = JSON.parse(evt.data);
                    if (msg.type === 'notification' || msg.type === 'new_notification' || msg.type === 'new_message' || msg.type === 'chat_message') {
                        const notif = msg.notification || msg;
                        if (notif && notif.title) {
                            if (!notif.readBy) notif.readBy = [];
                            const myName = auth.name || 'Client User';
                            const myId = (auth.id || auth.userId || '').toLowerCase();
                            const myEmail = (auth.email || '').toLowerCase();
                            const target = (notif.clientId || '').toLowerCase();

                            // Strict Client Isolation: Only accept notifications meant for this client
                            const isForMe = (myId && target === myId) ||
                                (myEmail && target === myEmail) ||
                                target === 'client' ||
                                target === 'all';
                            if (!isForMe) return;

                            const isMessageFromMe = notif.type === 'message' && notif.message && notif.message.startsWith(myName + ':');
                            if (!isMessageFromMe) {
                                const exists = window._clientNotifications.some(n => n.id === notif.id);
                                if (!exists) {
                                    window._clientNotifications.unshift(notif);
                                    window._clientRenderNotifications();
                                    const toast = document.createElement('div');
                                    toast.style.cssText = 'position:fixed;bottom:24px;right:24px;background:#0f172a;color:#fff;padding:12px 16px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,0.2);z-index:99999;font-family:Outfit,sans-serif;font-size:12px;max-width:280px;';
                                    const displayMsg = window._clientFormatNotifMessage(notif.message || notif.description || '');
                                    toast.innerHTML = `<div style="font-weight:700;margin-bottom:2px;">🔔 ${notif.title}</div><div style="opacity:0.75;">${displayMsg}</div>`;
                                    document.body.appendChild(toast);
                                    setTimeout(() => toast.remove(), 4000);
                                }
                            }
                        }
                    }
                    window._clientFetchUnreadMessagesCount();
                } catch (e) { }
            };

            ws.onclose = function () {
                if (clientWsReconnectTimeout) clearTimeout(clientWsReconnectTimeout);
                const jitter = Math.floor(Math.random() * 1000);
                clientWsReconnectTimeout = setTimeout(initClientSidebarWs, Math.min(clientWsReconnectDelay + jitter, 30000));
                clientWsReconnectDelay = Math.min(clientWsReconnectDelay * 2, 30000);
            };

            ws.onerror = function () {
                try { ws.close(); } catch (e) { }
            };
        } catch (e) { }
    }

    if (!window._clientWsConnected) {
        window._clientWsConnected = true;
        initClientSidebarWs();
    }
});

window.toggleMobileSidebar = function () {
    const sidebar = document.getElementById('left-sidebar');
    const overlay = document.getElementById('sidebar-overlay');
    if (sidebar && overlay) {
        const isHidden = sidebar.classList.contains('-translate-x-full');
        if (isHidden) {
            sidebar.classList.remove('-translate-x-full');
            overlay.classList.remove('hidden');
        } else {
            sidebar.classList.add('-translate-x-full');
            overlay.classList.add('hidden');
        }
    }
};

window.toggleDesktopSidebar = function () {
    document.body.classList.toggle('sidebar-collapsed');
    const isCollapsed = document.body.classList.contains('sidebar-collapsed');
    localStorage.setItem('sidebar_collapsed', isCollapsed ? 'true' : 'false');
};

window._clientToggleAI = function (e) {
    if (e) e.stopPropagation();
    if (typeof window.toggleAIAssistant === 'function') {
        window.toggleAIAssistant();
    } else {
        window.location.href = 'portal.html?open_ai=true';
    }
};

window.logout = function () {
    localStorage.removeItem('client_auth');
    localStorage.removeItem('token');
    localStorage.removeItem('globalisor_master_v3');
    window.location.href = '/login.html';
};
