import { defineConfig } from 'vite';
import { resolve } from 'path';

function cleanUrls() {
  return {
    name: 'clean-urls',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url, 'http://localhost');
        if (url.pathname === '/client' || url.pathname === '/client/') {
          res.writeHead(302, { Location: '/client/portal.html?tab=home' });
          res.end();
          return;
        }
        if (url.pathname === '/admin' || url.pathname === '/admin/') {
          req.url = '/admin/index.html';
        } else if (url.pathname === '/staff' || url.pathname === '/staff/') {
          req.url = '/staff/index.html';
        } else if (url.pathname === '/staff/company-detail' || url.pathname === '/staff/company-detail.html') {
          const search = url.search || '';
          const hasFrom = search.includes('from=');
          req.url = '/admin/company-detail.html' + (search ? (hasFrom ? search : search + '&from=staff') : '?from=staff');
        }
        // Only append .html to clean page paths (not Vite internals, not APIs, not files with extensions)
        if (
          !req.url.includes('.') &&
          req.url !== '/' &&
          !req.url.startsWith('/@') &&
          !req.url.startsWith('/api/') &&
          !req.url.startsWith('/node_modules/')
        ) {
          req.url += '.html';
        }
        next();
      });
    }
  };
}

export default defineConfig(({ mode }) => {
  const isMock = mode === 'mock';
  const apiTarget = isMock ? 'http://127.0.0.1:8081' : 'http://127.0.0.1:8080';

  return {
    plugins: [cleanUrls()],
    build: {
      rollupOptions: {
        input: {
          main: resolve(__dirname, 'index.html'),
          auth: resolve(__dirname, 'auth.html'),
          login: resolve(__dirname, 'login.html'),
          requirements: resolve(__dirname, 'requirements.html'),
          requirementsForeigner: resolve(__dirname, 'requirements-foreigner.html'),
          staff: resolve(__dirname, 'staff/dashboard.html'),
          adminLogin: resolve(__dirname, 'admin/index.html'),
          adminDashboard: resolve(__dirname, 'admin/dashboard.html'),
          adminSidebar: resolve(__dirname, 'admin/admin-sidebar.js'),
          adminApplications: resolve(__dirname, 'admin/applications.html'),
          adminApplicationDetail: resolve(__dirname, 'admin/application-detail.html'),
          adminBlogs: resolve(__dirname, 'admin/blogs.html'),
          adminCompliance: resolve(__dirname, 'admin/compliance.html'),
          adminTasks: resolve(__dirname, 'admin/tasks.html'),
          adminInvoices: resolve(__dirname, 'admin/invoices.html'),
        adminMailbox: resolve(__dirname, 'admin/mailbox.html'),
          adminContent: resolve(__dirname, 'admin/content.html'),
          adminCountries: resolve(__dirname, 'admin/countries.html'),
          adminKyc: resolve(__dirname, 'admin/kyc.html'),
          adminMessages: resolve(__dirname, 'admin/messages.html'),
          adminPackages: resolve(__dirname, 'admin/packages.html'),
          adminReports: resolve(__dirname, 'admin/reports.html'),
          adminSettings: resolve(__dirname, 'admin/settings.html'),
          adminStaff: resolve(__dirname, 'admin/staff.html'),
          adminUsers: resolve(__dirname, 'admin/users.html'),
          adminSsic: resolve(__dirname, 'admin/ssic.html'),
          adminOnboardingManager: resolve(__dirname, 'admin/onboarding-manager.html'),
          adminOnboarding: resolve(__dirname, 'admin/onboarding.html'),
          adminVault: resolve(__dirname, 'admin/vault.html'),
          adminOcrReview: resolve(__dirname, 'admin/ocr-review.html'),
          adminMigration: resolve(__dirname, 'admin/migration.html'),
          adminCompanyDetail: resolve(__dirname, 'admin/company-detail.html'),
          adminDocumentViewer: resolve(__dirname, 'admin/document-viewer.html'),
          pricing: resolve(__dirname, 'pricing.html'),
          onboarding: resolve(__dirname, 'onboarding.html'),
          signin: resolve(__dirname, 'signin.html'),
          portal: resolve(__dirname, 'client/portal.html'),
          messages: resolve(__dirname, 'client/messages.html'),
          staffLogin: resolve(__dirname, 'staff/index.html'),
          staffCompanyDetail: resolve(__dirname, 'staff/company-detail.html'),
          blogs: resolve(__dirname, 'blogs.html'),
          chooseService: resolve(__dirname, 'choose-service.html'),
          incorporate: resolve(__dirname, 'incorporate.html'),
          adminStaffIdCards: resolve(__dirname, 'admin/staff-id-cards.html'),
          adminAttendance: resolve(__dirname, 'admin/attendance.html'),
          verifyStaff: resolve(__dirname, 'verify-staff.html'),
          superadmin: resolve(__dirname, 'superadmin.html'),
        },
      },
    },
    server: {
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          ws: true,
        },
      },
    },
  };
});
