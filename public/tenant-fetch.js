(function () {
    if (window.__tenantFetchPatched) return;
    window.__tenantFetchPatched = true;
    var origFetch = window.fetch.bind(window);
    window.fetch = function (input, init) {
        var url = typeof input === 'string' ? input : (input && input.url ? input.url : '');
        if (url.indexOf('/api/') !== -1) {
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
        return origFetch(input, init);
    };
})();
