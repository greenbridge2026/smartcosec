(function () {
    if (window.__tenantFetchPatched) return;
    window.__tenantFetchPatched = true;
    var origFetch = window.fetch.bind(window);

    function handleUnauthorizedLogout(url) {
        if (window.__handling401Logout) return;
        var path = (window.location && window.location.pathname) || '';
        // Do not redirect away from login/signup/auth pages or auth endpoints
        if (
            url.indexOf('/api/auth/') !== -1 ||
            url.indexOf('/login') !== -1 ||
            url.indexOf('/signin') !== -1 ||
            path === '/admin' || path === '/admin/' || path === '/admin/index.html' ||
            path === '/staff' || path === '/staff/' || path === '/staff/index.html' ||
            path === '/login.html' || path === '/signin.html' || path === '/auth.html'
        ) {
            return;
        }
        window.__handling401Logout = true;
        try {
            localStorage.removeItem('token');
            if (path.indexOf('/admin') === 0) {
                localStorage.removeItem('admin_auth');
                window.location.href = '/admin/index.html';
                return;
            }
            if (path.indexOf('/staff') === 0) {
                localStorage.removeItem('staff_auth');
                window.location.href = '/staff/index.html';
                return;
            }
            if (path.indexOf('/client') === 0) {
                localStorage.removeItem('client_auth');
                window.location.href = '/login.html';
                return;
            }
            if (path.indexOf('/superadmin') === 0) {
                localStorage.removeItem('superadmin_auth');
                window.location.reload();
                return;
            }
            localStorage.removeItem('admin_auth');
            localStorage.removeItem('staff_auth');
            localStorage.removeItem('client_auth');
            localStorage.removeItem('superadmin_auth');
            localStorage.removeItem('globalisor_user');
            window.location.href = '/login.html';
        } catch (e) {}
    }

    window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
        var isApi = url.indexOf('/api/') !== -1;
        if (isApi) {
            init = init ? Object.assign({}, init) : {};
            var headers = new Headers(init.headers || (typeof Request !== 'undefined' && input instanceof Request ? input.headers : undefined) || {});
            try {
                var auth = JSON.parse(
                    localStorage.getItem('admin_auth') ||
                    localStorage.getItem('staff_auth') ||
                    localStorage.getItem('client_auth') ||
                    localStorage.getItem('superadmin_auth') ||
                    localStorage.getItem('globalisor_user') ||
                    '{}'
                );
                var token = auth.token || localStorage.getItem('token');
                if (token && token !== 'mock-admin-token' && token !== 'mock-staff-token' && !headers.has('Authorization')) {
                    headers.set('Authorization', 'Bearer ' + token);
                }
                if (auth.tenantId && !headers.has('X-Tenant-ID')) {
                    headers.set('X-Tenant-ID', auth.tenantId);
                }
            } catch (e) {}
            init.headers = headers;
        }
        return origFetch(input, init).then(function (res) {
            if (isApi && res && res.status === 401) {
                handleUnauthorizedLogout(url);
            }
            return res;
        });
    };
})();
