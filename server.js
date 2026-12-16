import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 8081;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

const DB_FILE = path.join(__dirname, 'db.json');
console.log('Server using DB at:', DB_FILE);

// Initialize DB if not exists
if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify({ clients: [], services: [], kyc: [], compliance: [] }));
}

const userPresenceStatus = {};

const getDb = () => {
    const db = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
    if (!db.kyc) db.kyc = [];
    if (!db.compliance) db.compliance = [];
    if (!db.blogs) db.blogs = [];
    if (!db.notifications) db.notifications = [];
    if (!db.staticContent) db.staticContent = [];
    if (!db.documents) db.documents = [];
    if (!db.messages) db.messages = [];
    if (!db.groups) db.groups = [];
    if (!db.requirements) db.requirements = [];
    if (!db.onboarding) db.onboarding = [];
    if (!db.tasks) {
        db.tasks = [
            {
                id: "tsk-1001",
                ticketNumber: "TSK-1001",
                clientId: "C-1001",
                clientName: "Ethan Tan",
                clientEmail: "ethan.tan@lionpath.com",
                companyId: "COMP-101",
                companyName: "LionPath Technologies Pte. Ltd.",
                title: "Change Registered Office Address to Marina Bay",
                description: "We are relocating our corporate office from Tanjong Pagar to Marina Bay Financial Centre Tower 1, Level 28. Please prepare ACRA Form 45 and lodgement.",
                type: "CHANGE",
                category: "Registered Address Change",
                priority: "HIGH",
                status: "IN_PROGRESS",
                assignedTo: {
                    id: "usr-staff",
                    name: "Sarah Lim",
                    email: "staff@globalisor.com",
                    role: "STAFF",
                    avatar: "SL"
                },
                createdBy: {
                    id: "C-1001",
                    name: "Ethan Tan",
                    role: "CLIENT"
                },
                attachments: [
                    {
                        id: "att-1",
                        name: "Tenancy_Agreement_MBFC.pdf",
                        url: "#",
                        type: "application/pdf",
                        size: 2450000,
                        uploadedAt: 1714550000000
                    }
                ],
                comments: [
                    {
                        id: "cmt-1",
                        authorId: "C-1001",
                        authorName: "Ethan Tan",
                        authorRole: "CLIENT",
                        text: "Hi Globalisor team, tenancy starts next month. Can we file before 1st of the month?",
                        isInternal: false,
                        attachments: [],
                        timestamp: 1714550100000
                    },
                    {
                        id: "cmt-2",
                        authorId: "usr-staff",
                        authorName: "Sarah Lim",
                        authorRole: "STAFF",
                        text: "Noted with thanks Ethan. We have drafted the board resolution and will send it for digital signing shortly.",
                        isInternal: false,
                        attachments: [],
                        timestamp: 1714553700000
                    }
                ],
                activityLog: [
                    {
                        id: "act-1",
                        action: "CREATED",
                        details: "Task created by Ethan Tan",
                        performedBy: "Ethan Tan",
                        performedByRole: "CLIENT",
                        timestamp: 1714550000000
                    },
                    {
                        id: "act-2",
                        action: "ASSIGNED",
                        details: "Task assigned to Sarah Lim (STAFF)",
                        performedBy: "Admin User",
                        performedByRole: "ADMIN",
                        timestamp: 1714551000000
                    },
                    {
                        id: "act-3",
                        action: "STATUS_CHANGED",
                        details: "Status changed from PENDING to IN_PROGRESS",
                        performedBy: "Sarah Lim",
                        performedByRole: "STAFF",
                        timestamp: 1714553600000
                    }
                ],
                dueDate: "2026-09-20",
                slaHours: 24,
                createdAt: 1714550000000,
                updatedAt: 1714553700000
            },
            {
                id: "tsk-1002",
                ticketNumber: "TSK-1002",
                clientId: "C-1002",
                clientName: "Priya Sharma",
                clientEmail: "priya.s@merlion.com",
                companyId: "COMP-102",
                companyName: "Merlion Ventures Pte. Ltd.",
                title: "Corporate Income Tax (Form C-S) Estimation Query",
                description: "We would like to clarify if our recent cross-border SaaS subscription revenues qualify for Singapore tax exemption under the startup scheme.",
                type: "QUERY",
                category: "Tax & Accounting",
                priority: "MEDIUM",
                status: "ASSIGNED",
                assignedTo: {
                    id: "usr-admin",
                    name: "Admin User",
                    email: "admin@globalisor.com",
                    role: "ADMIN",
                    avatar: "AU"
                },
                createdBy: {
                    id: "C-1002",
                    name: "Priya Sharma",
                    role: "CLIENT"
                },
                attachments: [],
                comments: [],
                activityLog: [
                    {
                        id: "act-4",
                        action: "CREATED",
                        details: "Task created by Priya Sharma",
                        performedBy: "Priya Sharma",
                        performedByRole: "CLIENT",
                        timestamp: 1714600000000
                    },
                    {
                        id: "act-5",
                        action: "ASSIGNED",
                        details: "Task assigned directly to Admin User",
                        performedBy: "Admin User",
                        performedByRole: "ADMIN",
                        timestamp: 1714601000000
                    }
                ],
                dueDate: "2026-09-25",
                slaHours: 48,
                createdAt: 1714600000000,
                updatedAt: 1714601000000
            },
            {
                id: "tsk-1003",
                ticketNumber: "TSK-1003",
                clientId: "C-1007",
                clientName: "Ravi Kumar",
                clientEmail: "ravi.k@harbouredge.com",
                companyId: "COMP-103",
                companyName: "HarbourEdge Logistics Pte. Ltd.",
                title: "Appointment of Additional Resident Director",
                description: "Urgent request: We are onboarding a new local resident director Mr. Dennis Wong. Need draft consent to act Form 45 and register with ACRA.",
                type: "REQUEST",
                category: "Director / Shareholder Change",
                priority: "URGENT",
                status: "PENDING",
                assignedTo: null,
                createdBy: {
                    id: "C-1007",
                    name: "Ravi Kumar",
                    role: "CLIENT"
                },
                attachments: [
                    {
                        id: "att-2",
                        name: "Dennis_Wong_NRIC_Passport.pdf",
                        url: "#",
                        type: "application/pdf",
                        size: 1820000,
                        uploadedAt: 1714650000000
                    }
                ],
                comments: [],
                activityLog: [
                    {
                        id: "act-6",
                        action: "CREATED",
                        details: "Task created by Ravi Kumar",
                        performedBy: "Ravi Kumar",
                        performedByRole: "CLIENT",
                        timestamp: 1714650000000
                    }
                ],
                dueDate: "2026-09-15",
                slaHours: 12,
                createdAt: 1714650000000,
                updatedAt: 1714650000000
            },
            {
                id: "tsk-1004",
                ticketNumber: "TSK-1004",
                clientId: "C-1001",
                clientName: "Ethan Tan",
                clientEmail: "ethan.tan@lionpath.com",
                companyId: "COMP-101",
                companyName: "LionPath Technologies Pte. Ltd.",
                title: "Allotment of 50,000 Ordinary Shares to Seed Investor",
                description: "Please issue and lodge 50,000 new ordinary shares at SGD 1.00 per share to Nexus Ventures.",
                type: "CHANGE",
                category: "Share Capital & Allotment",
                priority: "MEDIUM",
                status: "COMPLETED",
                assignedTo: {
                    id: "usr-staff",
                    name: "Sarah Lim",
                    email: "staff@globalisor.com",
                    role: "STAFF",
                    avatar: "SL"
                },
                createdBy: {
                    id: "C-1001",
                    name: "Ethan Tan",
                    role: "CLIENT"
                },
                attachments: [],
                comments: [],
                activityLog: [
                    {
                        id: "act-7",
                        action: "CREATED",
                        details: "Task created",
                        performedBy: "Ethan Tan",
                        performedByRole: "CLIENT",
                        timestamp: 1714400000000
                    },
                    {
                        id: "act-8",
                        action: "STATUS_CHANGED",
                        details: "Status changed to COMPLETED. Lodgement reference ACRA-2026-98124",
                        performedBy: "Sarah Lim",
                        performedByRole: "STAFF",
                        timestamp: 1714480000000
                    }
                ],
                dueDate: "2026-09-10",
                slaHours: 48,
                resolutionNotes: "ACRA Return of Allotment successfully lodged. Updated Electronic Register of Members (EROM) provided to client.",
                createdAt: 1714400000000,
                updatedAt: 1714480000000,
                resolvedAt: 1714480000000
            }
        ];
    }
    if (!db.users) {
        db.users = [
            {
                id: "usr-admin",
                email: "admin@globalisor.com",
                password: "password123",
                firstName: "Admin",
                lastName: "User",
                role: "ADMIN"
            },
            {
                id: "usr-staff",
                email: "staff@globalisor.com",
                password: "password123",
                firstName: "Sarah",
                lastName: "Lim",
                role: "STAFF"
            }
        ];
        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }
    if (!db.countries) {
        db.countries = [
            { id: "CNTRY-singapore", name: "Singapore", code: "SG", uen: "9-character alphanumeric", tax: "17% (flat rate)", compliance: "99.5%", status: "ACTIVE", basePrice: 1315, priceSecretary: 900, priceDirector: 3000, priceAddress: 600, priceTax: 1500, priceBank: 500, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], published: true, orderIndex: 0, customPrices: {}, publishedData: { name: "Singapore", code: "SG", uen: "9-character alphanumeric", tax: "17% (flat rate)", compliance: "99.5%", basePrice: 1315, priceSecretary: 900, priceDirector: 3000, priceAddress: 600, priceTax: 1500, priceBank: 500, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], customPrices: {} } },
            { id: "CNTRY-hong-kong", name: "Hong Kong", code: "HK", uen: "8-digit registration no.", tax: "16.5% (two-tier)", compliance: "98.8%", status: "ACTIVE", basePrice: 1650, priceSecretary: 800, priceDirector: 2500, priceAddress: 500, priceTax: 1200, priceBank: 400, services: ["Company Incorporation", "Corporate Secretary", "Office Address", "Tax & Compliance"], published: true, orderIndex: 1, customPrices: {}, publishedData: { name: "Hong Kong", code: "HK", uen: "8-digit registration no.", tax: "16.5% (two-tier)", compliance: "98.8%", basePrice: 1650, priceSecretary: 800, priceDirector: 2500, priceAddress: 500, priceTax: 1200, priceBank: 400, services: ["Company Incorporation", "Corporate Secretary", "Office Address", "Tax & Compliance"], customPrices: {} } },
            { id: "CNTRY-united-states", name: "United States", code: "USA", uen: "9-digit EIN number", tax: "21% (federal flat)", compliance: "97.2%", status: "ACTIVE", basePrice: 1200, priceSecretary: 1000, priceDirector: 3000, priceAddress: 700, priceTax: 1500, priceBank: 500, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], published: true, orderIndex: 2, customPrices: {}, publishedData: { name: "United States", code: "USA", uen: "9-digit EIN number", tax: "21% (federal flat)", compliance: "97.2%", basePrice: 1200, priceSecretary: 1000, priceDirector: 3000, priceAddress: 700, priceTax: 1500, priceBank: 500, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], customPrices: {} } },
            { id: "CNTRY-dubai", name: "Dubai", code: "UAE", uen: "Varies by Free Zone", tax: "9% (above 375k AED)", compliance: "99.1%", status: "ACTIVE", basePrice: 2500, priceSecretary: 1200, priceDirector: 4000, priceAddress: 900, priceTax: 1800, priceBank: 600, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], published: true, orderIndex: 3, customPrices: {}, publishedData: { name: "Dubai", code: "UAE", uen: "Varies by Free Zone", tax: "9% (above 375k AED)", compliance: "99.1%", basePrice: 2500, priceSecretary: 1200, priceDirector: 4000, priceAddress: 900, priceTax: 1800, priceBank: 600, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], customPrices: {} } },
            { id: "CNTRY-australia", name: "Australia", code: "AUS", uen: "9-digit ACN number", tax: "25% - 30%", compliance: "96.8%", status: "ACTIVE", basePrice: 1400, priceSecretary: 950, priceDirector: 3100, priceAddress: 650, priceTax: 1600, priceBank: 550, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], published: true, orderIndex: 4, customPrices: {}, publishedData: { name: "Australia", code: "AUS", uen: "9-digit ACN number", tax: "25% - 30%", compliance: "96.8%", basePrice: 1400, priceSecretary: 950, priceDirector: 3100, priceAddress: 650, priceTax: 1600, priceBank: 550, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], customPrices: {} } },
            { id: "CNTRY-united-kingdom", name: "United Kingdom", code: "UK", uen: "8-digit CRN number", tax: "19% - 25%", compliance: "98.5%", status: "ACTIVE", basePrice: 1300, priceSecretary: 850, priceDirector: 2800, priceAddress: 550, priceTax: 1400, priceBank: 450, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], published: true, orderIndex: 5, customPrices: {}, publishedData: { name: "United Kingdom", code: "UK", uen: "8-digit CRN number", tax: "19% - 25%", compliance: "98.5%", basePrice: 1300, priceSecretary: 850, priceDirector: 2800, priceAddress: 550, priceTax: 1400, priceBank: 450, services: ["Company Incorporation", "Corporate Secretary", "Nominee Director", "Office Address", "Tax & Compliance"], customPrices: {} } }
        ];
        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }
    if (!db.ssicActivities) {
        db.ssicActivities = [
            {
                id: "ssic-62011",
                code: "62011",
                name: "Development of software for interactive digital media",
                category: "Information and Communications",
                description: "Development of mobile apps, games, e-commerce platforms and interactive digital products.",
                sectionCode: "J",
                sectionName: "Information and Communications",
                divisionCode: "62",
                divisionName: "Computer programming, consultancy and related activities",
                groupCode: "620",
                groupName: "Computer programming, consultancy and related activities",
                classCode: "6201",
                className: "Computer programming activities",
                keywords: "software, programming, development, app",
                synonyms: "software dev, mobile apps, games",
                abbreviations: "dev, app",
                version: 1,
                history: [],
                isArchived: false,
                orderIndex: 0,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now()
            },
            {
                id: "ssic-62021",
                code: "62021",
                name: "Information technology consultancy",
                category: "Information and Communications",
                description: "Consultancy services for computer systems, network designs, and IT systems integration.",
                sectionCode: "J",
                sectionName: "Information and Communications",
                divisionCode: "62",
                divisionName: "Computer programming, consultancy and related activities",
                groupCode: "620",
                groupName: "Computer programming, consultancy and related activities",
                classCode: "6202",
                className: "Computer consultancy activities",
                keywords: "it, consultancy, system integration",
                synonyms: "tech consulting, it support, network design",
                abbreviations: "it, consulting",
                version: 1,
                history: [],
                isArchived: false,
                orderIndex: 1,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now()
            },
            {
                id: "ssic-46900",
                code: "46900",
                name: "General wholesale trade (including general importers and exporters)",
                category: "Wholesale Trade",
                description: "Import, export, and wholesale of a wide variety of goods without a dominant product line.",
                sectionCode: "G",
                sectionName: "Wholesale and Retail Trade",
                divisionCode: "46",
                divisionName: "Wholesale trade",
                groupCode: "469",
                groupName: "General wholesale trade",
                classCode: "4690",
                className: "General wholesale trade",
                keywords: "trading, import, export, general trade",
                synonyms: "importer, exporter, wholesale",
                abbreviations: "general, trade",
                version: 1,
                history: [],
                isArchived: false,
                orderIndex: 2,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now()
            },
            {
                id: "ssic-70201",
                code: "70201",
                name: "Management consultancy services",
                category: "Professional, Scientific and Technical Activities",
                description: "Providing advisory and operational assistance to businesses on management, strategy, and logistics.",
                sectionCode: "M",
                sectionName: "Professional, Scientific and Technical Activities",
                divisionCode: "70",
                divisionName: "Activities of head offices; management consultancy activities",
                groupCode: "702",
                groupName: "Management consultancy activities",
                classCode: "7020",
                className: "Management consultancy activities",
                keywords: "consulting, business advisory, management",
                synonyms: "business consultant, management advisor, corporate advisor",
                abbreviations: "mc, consulting",
                version: 1,
                history: [],
                isArchived: false,
                orderIndex: 3,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now()
            },
            {
                id: "ssic-64201",
                code: "64201",
                name: "Holding companies",
                category: "Financial and Insurance Activities",
                description: "Investment holding companies that hold shares in subsidiary companies.",
                sectionCode: "K",
                sectionName: "Financial and Insurance Activities",
                divisionCode: "64",
                divisionName: "Financial service activities, except insurance and pension funding",
                groupCode: "642",
                groupName: "Activities of holding companies",
                classCode: "6420",
                className: "Activities of holding companies",
                keywords: "holding, investment, shares, asset management",
                synonyms: "investment holding, parent company, shares holder",
                abbreviations: "holding, inv",
                version: 1,
                history: [],
                isArchived: false,
                orderIndex: 4,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now()
            }
        ];
        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }
    if (!db.preregSections) {
        db.preregSections = [
            {
                id: "sec-names",
                key: "names",
                title: "SSIC & Industry Name",
                description: "Proposed names and activities for ACRA verification",
                type: "form",
                sortOrder: 1,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now(),
                fields: [
                    { key: "names[0]", label: "Proposed Name Option 1", type: "text", required: true, placeholder: "Primary preferred name" },
                    { key: "names[1]", label: "Proposed Name Option 2", type: "text", required: true, placeholder: "Backup name if Option 1 is unavailable" },
                    { key: "names[2]", label: "Proposed Name Option 3", type: "text", required: false, placeholder: "Alternative name or enter NA" },
                    { key: "activities.primary", label: "Primary Business Activity (SSIC Code)", type: "ssic-single", required: true, placeholder: "Search by SSIC code or activity name" },
                    { key: "activities.secondary", label: "Secondary Business Activity (SSIC Code)", type: "ssic-single", required: false, placeholder: "Search by SSIC code or activity name" },
                    { key: "names[3]", label: "Proposed Name Option 4", type: "text", required: false, placeholder: "" }
                ],
                documents: [],
                checklists: [],
                attachments: [],
                faqs: [],
                publishedData: null
            },
            {
                id: "sec-directors-shareholders",
                key: "directors-shareholders",
                title: "Directors & Shareholders",
                description: "Details of company directors and shareholders",
                type: "form",
                sortOrder: 2,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now(),
                fields: [
                    { key: "secretary.required", label: "Corporate secretary", type: "switch", required: false, placeholder: "$720 per year", hint: "Required within 6 months. Handles annual filings and board minutes." }
                ],
                documents: [],
                checklists: [],
                attachments: [],
                faqs: [],
                publishedData: null
            },
            {
                id: "sec-addons",
                key: "addons",
                title: "Add-on Services",
                description: "Select additional corporate and compliance services",
                type: "form",
                sortOrder: 3,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now(),
                fields: [
                    { key: "addons.bankIntro", label: "Bank account introduction", type: "switch", required: false, placeholder: "$350 one-time", hint: "Warm intros to DBS, OCBC, HSBC, Aspire, Wio, Mashreq. We prepare KYC and stay on the call." },
                    { key: "addons.statCompliance", label: "Statutory & compliance package", type: "switch", required: false, placeholder: "$480 per year", hint: "Annual filings, AGM resolutions, statutory registers maintained, ESOP support when needed." },
                    { key: "addons.accounting", label: "Accounting & bookkeeping", type: "switch", required: false, placeholder: "$220 per month", hint: "Monthly bookkeeping in Xero, financial statements compiled to standards, payroll with CPF processing." },
                    { key: "addons.taxCompliance", label: "Tax compliance package", type: "switch", required: false, placeholder: "$720 per year", hint: "Compilation of corporate tax returns (Form C-S), filing of ECI, GST advisory and filings." },
                    { key: "addons.crossBorderTax", label: "Cross-Border Tax Structuring", type: "switch", required: false, placeholder: "$4,500 one-time", hint: "Advisory on IP holding, transfer pricing policy documentation, setup of offshore corporate wrappers." },
                    { key: "addons.apostille", label: "Apostille + Notarisation", type: "switch", required: false, placeholder: "$280 one-time", hint: "Legalisation of incorporation files for use in foreign countries. Includes courier fees." }
                ],
                documents: [],
                checklists: [],
                attachments: [],
                faqs: [],
                publishedData: null
            },
            {
                id: "sec-office",
                key: "office",
                title: "Registered Office",
                description: "Singapore registered office details",
                type: "form",
                sortOrder: 4,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now(),
                fields: [
                    { key: "office.useService", label: "Registered office address", type: "switch", required: false, placeholder: "$480 per year", hint: "Statutorily required. Real address in Singapore, mail scanned weekly." },
                    { key: "office.address", label: "Office Address", type: "textarea", required: true, placeholder: "Enter your own address if not using Globalisor service", condKey: "office.useService", condOperator: "equals", condValue: "false", hint: "Please enter full address details." }
                ],
                documents: [],
                checklists: [],
                attachments: [],
                faqs: [],
                publishedData: null
            },
            {
                id: "sec-package-next",
                key: "contact",
                title: "Your package is up Next",
                description: "Provide your contact information for package processing",
                type: "form",
                sortOrder: 5,
                status: "PUBLISHED",
                lastUpdatedBy: "System",
                lastUpdatedAt: Date.now(),
                fields: [
                    { key: "contact.firstName", label: "First Name", type: "text", required: true, placeholder: "First name" },
                    { key: "contact.lastName", label: "Last Name", type: "text", required: true, placeholder: "Last name" },
                    { key: "contact.phone", label: "Contact Number", type: "text", required: true, placeholder: "1234 5678" },
                    { key: "contact.email", label: "Email ID", type: "text", required: true, placeholder: "email@example.com" }
                ],
                documents: [],
                checklists: [],
                attachments: [],
                faqs: [],
                publishedData: null
            }
        ];

        if (Array.isArray(db.preregSections)) {
            db.preregSections = db.preregSections.filter(s => s.id !== 'sec-checkout' && s.id !== 'sec-checkout-foreigner' && s.key !== 'checkout');
        }

        db.preregSections.forEach(s => {
            s.publishedData = {
                id: s.id,
                key: s.key,
                title: s.title,
                description: s.description,
                type: s.type,
                sortOrder: s.sortOrder,
                fields: s.fields,
                applicableServices: "All",
                checklists: s.checklists,
                faqs: s.faqs,
                attachments: s.attachments,
                documents: s.documents
            };
        });

        fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
    }
    return db;
};
const saveDb = (data) => fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));

// --- AUTH ENDPOINTS ---
app.post('/api/auth/signup', (req, res) => {
    const db = getDb();
    const { firstName, lastName, email, password, role } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const normalizedEmail = email.trim().toLowerCase();
    if (db.users.some(u => u.email.toLowerCase() === normalizedEmail)) {
        return res.status(400).json({ message: 'User already exists' });
    }
    
    const newUser = {
        id: 'usr-' + Date.now(),
        firstName: firstName || '',
        lastName: lastName || '',
        email: normalizedEmail,
        password: password,
        role: role || 'CLIENT'
    };
    
    db.users.push(newUser);
    saveDb(db);
    
    res.status(201).json({ message: 'Signup successful' });
});

app.post('/api/auth/signin', (req, res) => {
    const db = getDb();
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }
    
    const normalizedEmail = email.trim().toLowerCase();
    const user = db.users.find(u => u.email.toLowerCase() === normalizedEmail && u.password === password);
    
    if (!user) {
        return res.status(401).json({ message: 'Invalid credentials or unauthorized access.' });
    }
    
    const token = 'mock-jwt-token-' + Math.random().toString(36).substring(2) + '-' + user.id;
    
    res.json({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        token: token
    });
});


// POST /api/clients/request → create submission (find/create client + create service)
app.post('/api/clients/request', (req, res) => {
    const db = getDb();
    if (!db.services) db.services = [];
    
    const payload = req.body;
    let client = db.clients.find(c => c.email === payload.email);
    
    if (!client) {
        client = {
            clientId: 'C-' + (1000 + db.clients.length + 1),
            name: payload.clientName,
            email: payload.email,
            phone: payload.details?.directors?.[0]?.phone || '',
            createdAt: Date.now()
        };
        db.clients.push(client);
    }
    
    const newService = {
        serviceId: 'SRV-' + (5000 + db.services.length + 1),
        clientId: client.clientId,
        serviceType: payload.services || 'Incorporation',
        status: 'pending',
        date: new Date().toISOString().split('T')[0],
        totalPrice: payload.totalPrice || 'SGD 0',
        details: payload.details,
        companyName: payload.companyName,
        timestamp: Date.now()
    };
    
    db.services.unshift(newService);
    saveDb(db);
    res.status(201).json({ client, service: newService });
});

// GET /api/dashboard → get aggregate dashboard data
app.get('/api/dashboard', (req, res) => {
    const db = getDb();
    if (!db.services) db.services = [];
    if (!db.onboarding) db.onboarding = [];
    
    // Aggregate clients with their service counts
    const clientsWithStats = db.clients.map(c => {
        const clientServices = db.services.filter(s => s.clientId === c.clientId);
        
        // Find matching onboarding record
        const onboarding = db.onboarding.find(o => 
            o.clientId === c.clientId || 
            (c.email && o.clientEmail === c.email) ||
            o.clientId === `usr-${c.clientId}` ||
            (c.clientId.startsWith('C-') && o.clientId === 'usr-' + c.clientId.substring(2))
        );
        
        const directorNames = [];
        const nomineeDirectors = [];
        const shareholderNames = [];
        const corporateRepNames = [];
        const uens = [];
        const contactNumbers = [];

        if (c.uen) uens.push(c.uen);
        if (c.phone) contactNumbers.push(c.phone);

        // 1. Onboarding
        if (onboarding) {
            if (onboarding.step2DirectorDetails && onboarding.step2DirectorDetails.data && Array.isArray(onboarding.step2DirectorDetails.data.list)) {
                onboarding.step2DirectorDetails.data.list.forEach(d => {
                    if (d) {
                        if (d.fullName) directorNames.push(d.fullName);
                        if (d.contactNumber) contactNumbers.push(d.contactNumber);
                    }
                });
            }
            if (onboarding.step3IndividualShareholder && onboarding.step3IndividualShareholder.data && Array.isArray(onboarding.step3IndividualShareholder.data.list)) {
                onboarding.step3IndividualShareholder.data.list.forEach(s => {
                    if (s) {
                        if (s.fullName) shareholderNames.push(s.fullName);
                        if (s.contactNumber) contactNumbers.push(s.contactNumber);
                    }
                });
            }
            if (onboarding.step4CorporateShareholder && onboarding.step4CorporateShareholder.data && Array.isArray(onboarding.step4CorporateShareholder.data.list)) {
                onboarding.step4CorporateShareholder.data.list.forEach(s => {
                    if (s) {
                        if (s.companyName) shareholderNames.push(s.companyName);
                        if (s.regNum) uens.push(s.regNum);
                        if (s.contactNumber) contactNumbers.push(s.contactNumber);
                    }
                });
            }
            if (onboarding.step6CorporateRep && onboarding.step6CorporateRep.data && Array.isArray(onboarding.step6CorporateRep.data.list)) {
                onboarding.step6CorporateRep.data.list.forEach(r => {
                    if (r) {
                        if (r.fullName) corporateRepNames.push(r.fullName);
                        if (r.contactNumber) contactNumbers.push(r.contactNumber);
                    }
                });
            }
        }

        // 2. Services / Excel
        clientServices.forEach(s => {
            if (s.details) {
                if (s.details.uen) uens.push(s.details.uen);
                if (s.details.excelData) {
                    const ex = s.details.excelData;
                    if (ex.uen) uens.push(ex.uen);
                    if (Array.isArray(ex.directors)) {
                        ex.directors.forEach(d => {
                            if (d && d.name) {
                                directorNames.push(d.name);
                                if (d.type === 'Nominee Director' || d.type === 'Nominee') {
                                    nomineeDirectors.push(d.name);
                                }
                            }
                        });
                    }
                    if (Array.isArray(ex.members)) {
                        ex.members.forEach(m => {
                            if (m && m.name) shareholderNames.push(m.name);
                        });
                    }
                    if (Array.isArray(ex.shareholders)) {
                        ex.shareholders.forEach(sh => {
                            if (sh && sh.name) shareholderNames.push(sh.name);
                        });
                    }
                }
                if (Array.isArray(s.details.nomineeDirectors)) {
                    s.details.nomineeDirectors.forEach(name => {
                        if (name) {
                            directorNames.push(name);
                            nomineeDirectors.push(name);
                        }
                    });
                }
            }
        });
        
        const uniqueDirectorNames = [...new Set(directorNames)].filter(Boolean);
        const uniqueNomineeDirectors = [...new Set(nomineeDirectors)].filter(Boolean);
        const uniqueServiceTypes = [...new Set(clientServices.map(s => s.serviceName || s.type || 'Company Incorporation'))];
        
        let pendingCount = 0, approvedCount = 0, rejectedCount = 0;
        clientServices.forEach(s => {
            const st = (s.status || '').toLowerCase();
            if (st === 'approved' || st === 'verified' || st === 'completed') approvedCount++;
            else if (st === 'rejected') rejectedCount++;
            else pendingCount++;
        });

        return {
            clientId: c.clientId,
            name: c.name,
            email: c.email,
            companyNames: clientServices.map(s => s.companyName).filter(Boolean),
            nomineeDirectors: uniqueNomineeDirectors,
            serviceTypes: uniqueServiceTypes,
            serviceCount: clientServices.length,
            pendingCount,
            approvedCount,
            rejectedCount,
            latestStatus: clientServices.length > 0 ? clientServices[0].status : 'pending',
            latestActivity: clientServices.length > 0 ? clientServices[0].date : 'Joined',
            assignedStaffId: c.assignedStaffId || '',
            assignedStaffName: c.assignedStaffName || 'Unassigned',
            isOnline: Boolean(c.isOnline),
            lastSeenTime: c.lastSeenTime || 0
        };
    }).sort((a, b) => (b.lastSeenTime || 0) - (a.lastSeenTime || 0));

    let filtered = clientsWithStats;
    const { page, size, search, status, staff } = req.query;

    if (search && search.trim()) {
        const s = search.trim().toLowerCase();
        filtered = filtered.filter(c => 
            (c.name && c.name.toLowerCase().includes(s)) ||
            (c.email && c.email.toLowerCase().includes(s)) ||
            (c.companyNames && c.companyNames.some(cn => cn.toLowerCase().includes(s))) ||
            (c.nomineeDirectors && c.nomineeDirectors.some(nd => nd.toLowerCase().includes(s)))
        );
    }

    if (status && status.trim() && status.toUpperCase() !== 'ALL') {
        const st = status.trim().toLowerCase();
        filtered = filtered.filter(c => {
            const ls = (c.latestStatus || '').toLowerCase();
            if (st === 'review') return ls === 'review' || ls === 'under review';
            if (st === 'approved') return ls === 'approved' || ls === 'verified' || ls === 'completed';
            return ls === st;
        });
    }

    if (staff && staff.trim() && staff.toUpperCase() !== 'ALL') {
        const stf = staff.trim().toLowerCase();
        filtered = filtered.filter(c => {
            const as = (c.assignedStaffName || '').toLowerCase();
            if (stf === 'unassigned') return !as || as === 'unassigned';
            return as.includes(stf);
        });
    }

    const totalElements = filtered.length;
    const safePage = page ? Math.max(1, parseInt(page, 10)) : 1;
    const safeSize = size ? parseInt(size, 10) : totalElements;
    const totalPages = safeSize > 0 ? Math.ceil(totalElements / safeSize) : 1;

    let pagedList = filtered;
    if (size && parseInt(size, 10) > 0) {
        const fromIndex = (safePage - 1) * safeSize;
        const toIndex = fromIndex + safeSize;
        pagedList = filtered.slice(fromIndex, toIndex);
    }
    
    res.json({
        clients: pagedList,
        stats: {
            totalClients: db.clients.length,
            totalServices: db.services.length,
            pending: db.services.filter(s => s.status === 'pending').length,
            approved: db.services.filter(s => s.status === 'approved').length,
            rejected: db.services.filter(s => s.status === 'rejected').length
        },
        page: safePage,
        size: safeSize,
        totalElements,
        totalPages
    });
});

const overlayOnboardingKycOnData = (db, reqDoc, baseData) => {
    const d = { ...(baseData || {}) };
    if (!reqDoc) return d;
    const usrEmail = String(d.contact?.email || '').trim().toLowerCase();
    const ob = (db.onboarding || []).find(o =>
        (reqDoc.userId && o.clientId === reqDoc.userId) ||
        (usrEmail && o.clientEmail && String(o.clientEmail).trim().toLowerCase() === usrEmail)
    );
    const kyc = ob?.dynamicSteps?.kyc_v2?.data;
    if (kyc && typeof kyc === 'object') {
        const kycTs = Number(ob.updatedAt || 0);
        const reqTs = Number(reqDoc.updatedAt || 0);
        if (kyc._structureEditedInPortal || kycTs >= reqTs) {
            const keys = [
                'localDirectors', 'foreignDirectors', 'individualShareholders', 'corporateShareholders',
                'needNomineeDirector', 'directorKycRecords', 'shareholderKycRecords',
                'shareCapital', 'financialYearEnd', 'financialYearEndLabel', 'fyeRecurringLabel', 'firstFinancialPeriod', 'progressPercent',
                'hasNomineeShareholders', 'nomineeShareholderEntries',
                'hasAdditionalControllers', 'additionalControllers', 'alternativeCompanyName1', 'alternativeCompanyName2',
                '_structureEditedInPortal', 'kycSubmissionRef', 'kycSubmittedAt'
            ];
            keys.forEach(k => {
                if (kyc[k] !== undefined) d[k] = kyc[k];
            });
            if (kyc.financialYearEnd) d.fye = kyc.financialYearEnd;
            if (kyc.contact && typeof kyc.contact === 'object') d.contact = { ...(d.contact || {}), ...kyc.contact };
            if (Array.isArray(kyc.directorKycRecords)) d.directors = kyc.directorKycRecords;
            if (Array.isArray(kyc.shareholderKycRecords)) d.shareholders = kyc.shareholderKycRecords;
        }
    }
    return d;
};

const syncKycStateToDb = (db, ob, kycData, opts = {}) => {
    if (!db || !kycData || typeof kycData !== 'object') return;
    const nowTs = Date.now();
    const obEmail = String(ob?.clientEmail || kycData?.contact?.email || '').trim().toLowerCase();
    const obClientId = ob?.clientId || '';

    if (ob) {
        if (!ob.dynamicSteps) ob.dynamicSteps = {};
        ob.dynamicSteps.kyc_v2 = {
            key: 'kyc_v2',
            title: 'KYC V2',
            status: opts.status || ob.dynamicSteps?.kyc_v2?.status || 'in_progress',
            data: kycData,
            documents: ob.dynamicSteps?.kyc_v2?.documents || []
        };
        if (Array.isArray(kycData.directorKycRecords)) {
            if (!ob.step2DirectorDetails) ob.step2DirectorDetails = { key: 'director_details', title: 'Director Details', status: 'in_progress', data: {}, documents: [] };
            ob.step2DirectorDetails.data = { list: kycData.directorKycRecords };
            if (opts.status) ob.step2DirectorDetails.status = opts.status;
        }
        if (kycData.shareCapital) {
            const cap = kycData.shareCapital;
            if (!ob.stepShareCapital) ob.stepShareCapital = { key: 'share_capital', title: 'Share Capital Details', status: 'in_progress', data: {}, documents: [] };
            ob.stepShareCapital.data = {
                ...ob.stepShareCapital.data,
                currencies: [{
                    currency: cap.currency || 'SGD',
                    shareClass: cap.shareClass || 'Ordinary',
                    numberOfShares: String((Number(cap.totalShares) || 0) + (Number(cap.preferenceShares) || 0)),
                    shareCapitalAmount: String((Number(cap.totalAmount) || 0) + (Number(cap.preferenceAmount) || 0)),
                    paidUpShareCapital: String((Number(cap.totalAmount) || 0) + (Number(cap.preferenceAmount) || 0))
                }]
            };
            if (opts.status) ob.stepShareCapital.status = opts.status;
        }
        if (Array.isArray(kycData.shareholderKycRecords)) {
            const indList = kycData.shareholderKycRecords.filter(s => s.slotType !== 'corporate_shareholder' && s.type !== 'corporate');
            const corpList = kycData.shareholderKycRecords.filter(s => s.slotType === 'corporate_shareholder' || s.type === 'corporate');
            if (!ob.step3IndividualShareholder) ob.step3IndividualShareholder = { key: 'individual_shareholder', title: 'Individual Shareholder Details', status: 'in_progress', data: {}, documents: [] };
            ob.step3IndividualShareholder.data = { list: indList };
            if (!ob.step4CorporateShareholder) ob.step4CorporateShareholder = { key: 'corporate_shareholder', title: 'Corporate Shareholder Details', status: 'in_progress', data: {}, documents: [] };
            ob.step4CorporateShareholder.data = { list: corpList };
            if (opts.status) {
                ob.step3IndividualShareholder.status = opts.status;
                ob.step4CorporateShareholder.status = opts.status;
            }
        }
        if (kycData.financialYearEnd !== undefined || kycData.declarationConfirmed !== undefined) {
            if (!ob.step7FinalDeclaration) ob.step7FinalDeclaration = { key: 'final_declaration', title: 'Final Declaration & Consent', status: 'in_progress', data: {}, documents: [] };
            ob.step7FinalDeclaration.data = {
                ...ob.step7FinalDeclaration.data,
                fyeDate: kycData.financialYearEnd,
                confirmed: !!kycData.declarationConfirmed,
                hasNomineeShareholders: !!kycData.hasNomineeShareholders,
                nomineeShareholderEntries: kycData.nomineeShareholderEntries || [],
                hasAdditionalControllers: !!kycData.hasAdditionalControllers,
                additionalControllers: kycData.additionalControllers || []
            };
            if (opts.status) ob.step7FinalDeclaration.status = opts.status;
        }
        if (kycData.contact?.firstName || kycData.contact?.lastName) {
            ob.clientName = [kycData.contact.firstName, kycData.contact.lastName].filter(Boolean).join(' ').trim() || ob.clientName;
        }
        if (kycData.contact?.email) {
            ob.clientEmail = kycData.contact.email;
        }
    }

    const matchReqs = (db.requirements || []).filter(r =>
        (opts.requirementId && (r.id === opts.requirementId || r.id === String(opts.requirementId).replace(/^APP-/, 'SRV-') || r.applicationReferenceNo === opts.requirementId)) ||
        (obClientId && r.userId === obClientId) ||
        (obEmail && r.data?.contact?.email && String(r.data.contact.email).trim().toLowerCase() === obEmail)
    ).sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0));
    const reqDoc = matchReqs[0] || null;
    let structureChangedDesc = '';
    if (reqDoc) {
        if (!reqDoc.data) reqDoc.data = {};
        const prevCounts = `${reqDoc.data.localDirectors ?? 1}/${reqDoc.data.foreignDirectors ?? 0}/${reqDoc.data.individualShareholders ?? 1}/${reqDoc.data.corporateShareholders ?? 0}`;
        const syncKeys = [
            'localDirectors', 'foreignDirectors', 'individualShareholders', 'corporateShareholders',
            'needNomineeDirector', 'directorKycRecords', 'shareholderKycRecords',
            'shareCapital', 'financialYearEnd', 'financialYearEndLabel', 'fyeRecurringLabel', 'firstFinancialPeriod', 'progressPercent',
            'hasNomineeShareholders', 'nomineeShareholderEntries',
            'hasAdditionalControllers', 'additionalControllers', 'alternativeCompanyName1', 'alternativeCompanyName2',
            '_structureEditedInPortal', 'kycSubmissionRef', 'kycSubmittedAt'
        ];
        syncKeys.forEach(k => {
            if (kycData[k] !== undefined) reqDoc.data[k] = kycData[k];
        });
        if (kycData.financialYearEnd) reqDoc.data.fye = kycData.financialYearEnd;
        if (kycData.contact && typeof kycData.contact === 'object') {
            reqDoc.data.contact = { ...(reqDoc.data.contact || {}), ...kycData.contact };
        }
        if (Array.isArray(kycData.directorKycRecords)) reqDoc.data.directors = kycData.directorKycRecords;
        if (Array.isArray(kycData.shareholderKycRecords)) reqDoc.data.shareholders = kycData.shareholderKycRecords;
        reqDoc.updatedAt = nowTs;
        (db.applications || []).forEach(appEntry => {
            if (
                appEntry.rawId === reqDoc.id ||
                appEntry.id === reqDoc.id ||
                (obClientId && appEntry.clientId === obClientId) ||
                (obEmail && appEntry.clientEmail && String(appEntry.clientEmail).trim().toLowerCase() === obEmail)
            ) {
                appEntry.data = overlayOnboardingKycOnData(db, reqDoc, { ...(appEntry.data || {}), ...reqDoc.data });
                appEntry.updatedAt = nowTs;
            }
        });

        const nextCounts = `${reqDoc.data.localDirectors ?? 1}/${reqDoc.data.foreignDirectors ?? 0}/${reqDoc.data.individualShareholders ?? 1}/${reqDoc.data.corporateShareholders ?? 0}`;
        if (prevCounts !== nextCounts) {
            structureChangedDesc = `Shareholders/Directors updated (${reqDoc.data.localDirectors ?? 0} Local, ${reqDoc.data.foreignDirectors ?? 0} Foreign Directors · ${reqDoc.data.individualShareholders ?? 0} Individual, ${reqDoc.data.corporateShareholders ?? 0} Corporate Shareholders).`;
        }
    }

    const appRec = (db.applications || []).find(a =>
        (reqDoc && (a.id === reqDoc.id || a.rawId === reqDoc.id)) ||
        (obClientId && a.clientId === obClientId)
    );
    if (appRec && reqDoc) {
        appRec.data = { ...reqDoc.data };
        appRec.clientFirstName = reqDoc.data?.contact?.firstName || appRec.clientFirstName;
        appRec.clientLastName = reqDoc.data?.contact?.lastName || appRec.clientLastName;
        appRec.clientEmail = reqDoc.data?.contact?.email || appRec.clientEmail;
        appRec.clientPhone = reqDoc.data?.contact?.phone || appRec.clientPhone;
        appRec.client = [appRec.clientFirstName, appRec.clientLastName].filter(Boolean).join(' ').trim() || appRec.client;
        appRec.timestamp = nowTs;
    }

    if (structureChangedDesc) {
        if (!db.notifications) db.notifications = [];
        const coName = reqDoc?.data?.companyName || (Array.isArray(reqDoc?.data?.names) && reqDoc.data.names[0]) || ob?.clientName || 'Company';
        db.notifications.unshift({
            id: `notif-${nowTs}-${Math.random().toString(36).slice(2, 6)}-struct`,
            clientId: 'admin',
            targetRole: 'admin',
            title: `Structure Updated: ${coName}`,
            message: `${ob?.clientName || obEmail || 'Client'} updated structure during onboarding — ${structureChangedDesc}`,
            type: 'ONBOARDING_UPDATED',
            relatedId: reqDoc?.id || ob?.id || '',
            link: reqDoc?.id ? `/admin/application-detail.html?id=${encodeURIComponent(reqDoc.id)}` : '/admin/applications.html',
            priority: 'Info',
            timestamp: nowTs,
            readBy: []
        });
    }

    // 5. Upsert KYC uploaded documents into db.documents WITHOUT duplicating Same-As links
    if (!db.documents) db.documents = [];
    const docClientId = obClientId || reqDoc?.userId || '';
    const coNameForDocs = reqDoc?.data?.companyName || (Array.isArray(reqDoc?.data?.names) && reqDoc.data.names[0]) || ob?.clientName || 'Company';
    const upsertPartyDoc = (rec, roleTag) => {
        if (!rec || !docClientId) return;
        if (rec.sameAsDirectorId) return; // Same As reuses source document; do not duplicate
        const personName = rec.fullName || rec.name || roleTag;
        const fields = [
            ['id', rec.idDocFileName, rec.idDocPreviewUrl || rec.idDocumentUrl, 'ID / Passport'],
            ['addr', rec.addressDocFileName, rec.addressDocPreviewUrl || rec.addressProofUrl, 'Address Proof'],
            ['ma', rec.maDocFileName, rec.maDocPreviewUrl || rec.maUrl, 'M&A / Constitution'],
            ['chart', rec.ownershipChartFileName, rec.ownershipChartPreviewUrl || rec.ownershipChartUrl, 'Ownership Chart']
        ];
        fields.forEach(([fk, fName, fUrl, fLabel]) => {
            if (!fName) return;
            const docId = `kyc-doc-${docClientId}-${rec.id || roleTag}-${fk}`;
            const existingIdx = db.documents.findIndex(x => x.id === docId);
            const docObj = {
                id: docId,
                clientId: docClientId,
                companyName: coNameForDocs,
                title: `${personName} - ${fLabel} (${fName})`,
                name: `${personName} - ${fLabel} (${fName})`,
                fileName: fName,
                category: 'KYC & Identity',
                subFolder: roleTag,
                status: 'Pending Review',
                file: fUrl && !String(fUrl).startsWith('data:') ? fUrl : '',
                uploadDate: new Date(nowTs).toISOString().split('T')[0],
                sourcePartyId: rec.id || ''
            };
            if (existingIdx >= 0) db.documents[existingIdx] = { ...db.documents[existingIdx], ...docObj };
            else db.documents.unshift(docObj);
        });
    };
    (kycData.directorKycRecords || []).forEach(r => upsertPartyDoc(r, 'Directors'));
    (kycData.shareholderKycRecords || []).forEach(r => {
        upsertPartyDoc(r, 'Shareholders');
        (r.authorizedReps || []).forEach(rep => upsertPartyDoc(rep, 'Authorised Reps'));
        (r.ubos || []).forEach(ubo => upsertPartyDoc(ubo, 'UBOs'));
    });
};

const buildMergedApplications = (db) => {
    const out = [];
    const seenKeys = new Set();

    (db.requirements || []).forEach(r => {
        const d = overlayOnboardingKycOnData(db, r, r.data || {});
        const co = (d.companyName && String(d.companyName).trim()) || (Array.isArray(d.names) && d.names[0]) || d.proposedCompanyName || '';
        if (!co && !d.contact?.email) return;
        const srv = (db.services || []).find(s => s.serviceId === r.id && (!co || s.companyName === co))
            || (db.services || []).find(s => s.serviceId === r.id);
        const usr = (db.users || []).find(u => u.id === r.userId || (d.contact?.email && u.email && u.email.toLowerCase() === String(d.contact.email).toLowerCase()));
        const c = d.contact || {};
        const clientName = [c.firstName, c.lastName].filter(Boolean).join(' ').trim()
            || (usr ? [usr.firstName, usr.lastName].filter(Boolean).join(' ').trim() : '')
            || 'Applicant';
        const appId = r.id || ('SRV-' + (r.createdAt || Date.now()));
        const uniqKey = `${appId}::${r.userId || ''}::${co}`;
        if (seenKeys.has(uniqKey)) return;
        seenKeys.add(uniqKey);

        out.push({
            id: appId,
            rawId: appId,
            userId: r.userId,
            business: co || 'Proposed Singapore Company',
            client: clientName,
            clientId: r.userId || (srv && srv.clientId) || '',
            clientFirstName: c.firstName || (usr && usr.firstName) || '',
            clientLastName: c.lastName || (usr && usr.lastName) || '',
            clientEmail: c.email || (usr && usr.email) || '',
            clientPhone: c.phone || '',
            staff: (usr && usr.assignedStaffName) || (srv && srv.assignedStaff) || 'Unassigned',
            assignedStaffName: (usr && usr.assignedStaffName) || (srv && srv.assignedStaff) || 'Unassigned',
            status: r.status || 'under review',
            priority: (srv && srv.priority) || 'Normal',
            date: new Date(r.updatedAt || r.createdAt || Date.now()).toISOString().split('T')[0],
            timestamp: r.updatedAt || r.createdAt || Date.now(),
            applicationType: 'INCORPORATION',
            isMigrated: false,
            paymentDecision: r.paymentDecision || 'NOT_SET',
            paymentStatus: r.paymentStatus || 'NOT_REQUIRED',
            acraFilingStatus: r.acraFilingStatus || 'PENDING_REVIEW',
            paymentCurrency: r.paymentCurrency || 'SGD',
            paymentOriginalAmount: r.paymentOriginalAmount ?? r.paymentTotalAmount ?? 0,
            paymentDiscountType: r.paymentDiscountType || 'none',
            paymentDiscountValue: r.paymentDiscountValue ?? 0,
            paymentDiscountAmount: r.paymentDiscountAmount ?? 0,
            paymentDiscountLabel: r.paymentDiscountLabel || '',
            paymentTotalAmount: r.paymentTotalAmount ?? 0,
            paymentItems: r.paymentItems || [],
            paymentInvoiceId: r.paymentInvoiceId || null,
            paymentNotes: r.paymentNotes || '',
            paymentDecidedBy: r.paymentDecidedBy || '',
            paymentMethod: r.paymentMethod || '',
            paymentReference: r.paymentReference || '',
            data: {
                ...d,
                names: Array.isArray(d.names) && d.names.length > 0 ? d.names : (co ? [co] : [])
            }
        });
    });

    (db.applications || []).forEach(a => {
        const key = `${a.id || a.rawId}::${a.clientId || ''}::${a.business || ''}`;
        if (!seenKeys.has(key)) {
            seenKeys.add(key);
            out.push({ ...a, timestamp: a.timestamp || 0 });
        }
    });

    out.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    return out;
};

// GET /api/applications/counts → return application status counts for tabs
app.get('/api/applications/counts', (req, res) => {
    const db = getDb();
    const allApps = buildMergedApplications(db);
    let pending = 0;
    let rejected = 0;
    allApps.forEach(a => {
        const s = (a.status || 'pending').toLowerCase();
        if (s.includes('approved') || s.includes('completed')) return;
        if (s.includes('rejected') || s.includes('revision')) rejected++;
        else pending++;
    });
    res.json({ pending, rejected, all: allApps.length });
});

// GET /api/applications → return merged list of incorporation applications for admin portal
app.get('/api/applications', (req, res) => {
    const db = getDb();
    let apps = buildMergedApplications(db);
    const tab = String(req.query.tab || '').toLowerCase();
    if (tab === 'pending') {
        apps = apps.filter(a => {
            const s = (a.status || 'pending').toLowerCase();
            return !s.includes('approved') && !s.includes('completed') && !s.includes('rejected') && !s.includes('revision');
        });
    } else if (tab === 'rejected') {
        apps = apps.filter(a => {
            const s = (a.status || 'pending').toLowerCase();
            return s.includes('rejected') || s.includes('revision');
        });
    }
    res.json(apps);
});

app.get('/api/applications/all', (req, res) => {
    const db = getDb();
    res.json(buildMergedApplications(db));
});

app.get('/api/applications/:id', (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const srvId = rawId.replace(/^APP-/, 'SRV-');
    const found = buildMergedApplications(db).find(a =>
        String(a.id) === rawId || String(a.rawId) === rawId || String(a.id) === srvId
    );
    if (!found) return res.status(404).json({ error: 'Application not found' });
    res.json(found);
});

// GET /api/admin/applications/:id → return detailed application record
app.get('/api/admin/applications/:id', (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const srvId = rawId.replace(/^APP-/, 'SRV-');
    const reqMatches = (db.requirements || [])
        .filter(r => r.id === rawId || r.id === srvId || r.applicationReferenceNo === rawId)
        .sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0));
    const latestMatchedReq = reqMatches[0] || null;
    let appRecord = (db.applications || []).find(a => String(a.id || a.rawId) === rawId);
    if (appRecord) {
        const refReq = latestMatchedReq || (appRecord.clientId ? (db.requirements || []).filter(r => r.userId === appRecord.clientId).sort((a, b) => Number(b.updatedAt || 0) - Number(a.updatedAt || 0))[0] : null);
        const payExtra = {};
        if (refReq && refReq.paymentDecision && refReq.paymentDecision !== 'NOT_SET') {
            ['paymentDecision','paymentStatus','acraFilingStatus','paymentCurrency','paymentOriginalAmount','paymentDiscountType','paymentDiscountValue','paymentDiscountAmount','paymentDiscountLabel','paymentTotalAmount','paymentAmount','paymentItems','paymentInvoiceId','paymentNotes','paymentDecidedBy','paymentDecidedAt','paymentPaidAt'].forEach(k => {
                if (refReq[k] !== undefined) payExtra[k] = refReq[k];
            });
        }
        appRecord = { ...appRecord, ...payExtra, data: overlayOnboardingKycOnData(db, refReq || { userId: appRecord.clientId, updatedAt: appRecord.updatedAt || 0 }, { ...(refReq?.data || {}), ...(appRecord.data || {}) }) };
    }
    if (!appRecord) {
        const reqDoc = latestMatchedReq;
        const srv = (db.services || []).find(s => s.serviceId === rawId || s.serviceId === srvId);
        if (reqDoc || srv) {
            const d = (reqDoc && reqDoc.data) || {};
            const c = d.contact || {};
            const matchedUser = reqDoc && (db.users || []).find(u => u.id === reqDoc.userId);
            const fullName = [c.firstName, c.lastName].filter(Boolean).join(' ').trim()
                || (matchedUser ? [matchedUser.firstName, matchedUser.lastName].filter(Boolean).join(' ').trim() : '')
                || 'Client';
            appRecord = {
                id: rawId,
                rawId: reqDoc ? reqDoc.id : srv.serviceId,
                business: d.companyName || (Array.isArray(d.names) && d.names[0]) || (srv && srv.companyName) || 'N/A',
                client: fullName,
                clientId: reqDoc ? reqDoc.userId : (srv ? srv.clientId : ''),
                clientFirstName: c.firstName || (matchedUser && matchedUser.firstName) || '',
                clientLastName: c.lastName || (matchedUser && matchedUser.lastName) || '',
                clientEmail: c.email || (matchedUser && matchedUser.email) || '',
                clientPhone: c.phone || '',
                assignedStaffName: (srv && srv.assignedStaff) || 'Unassigned',
                status: (reqDoc && reqDoc.status) || (srv && srv.status) || 'under review',
                priority: (srv && srv.priority) || 'Normal',
                paymentDecision: reqDoc?.paymentDecision || 'NOT_SET',
                paymentStatus: reqDoc?.paymentStatus || 'NOT_REQUIRED',
                acraFilingStatus: reqDoc?.acraFilingStatus || 'PENDING_REVIEW',
                paymentCurrency: reqDoc?.paymentCurrency || 'SGD',
                paymentOriginalAmount: reqDoc?.paymentOriginalAmount ?? reqDoc?.paymentTotalAmount ?? 0,
                paymentDiscountType: reqDoc?.paymentDiscountType || 'none',
                paymentDiscountValue: reqDoc?.paymentDiscountValue ?? 0,
                paymentDiscountAmount: reqDoc?.paymentDiscountAmount ?? 0,
                paymentDiscountLabel: reqDoc?.paymentDiscountLabel || '',
                paymentTotalAmount: reqDoc?.paymentTotalAmount ?? 0,
                paymentItems: reqDoc?.paymentItems || [],
                paymentInvoiceId: reqDoc?.paymentInvoiceId || null,
                paymentNotes: reqDoc?.paymentNotes || '',
                paymentDecidedBy: reqDoc?.paymentDecidedBy || '',
                paymentMethod: reqDoc?.paymentMethod || '',
                paymentReference: reqDoc?.paymentReference || '',
                data: overlayOnboardingKycOnData(db, reqDoc, d)
            };
        }
    }
    if (!appRecord) return res.status(404).json({ error: 'Application not found' });
    res.json(appRecord);
});

// POST /api/admin/applications/:id/approve → approve incorporation & enable client portal login for onboarding
app.post('/api/admin/applications/:id/approve', (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const srvId = rawId.replace(/^APP-/, 'SRV-');
    const body = req.body || {};

    const appRecord = (db.applications || []).find(a => String(a.id || a.rawId) === rawId);
    if (appRecord) {
        appRecord.status = 'approved';
        if (body.staffName) appRecord.assignedStaffName = body.staffName;
        if (body.priority) appRecord.priority = body.priority;
        appRecord.reviewedAt = Date.now();
    }

    const reqDoc = (db.requirements || []).find(r => r.id === rawId || r.id === srvId);
    if (reqDoc) {
        reqDoc.status = 'approved';
        reqDoc.updatedAt = Date.now();
    }

    const srv = (db.services || []).find(s => s.serviceId === rawId || s.serviceId === srvId);
    if (srv) {
        srv.status = 'approved';
        if (body.staffName) srv.assignedStaff = body.staffName;
        if (body.priority) srv.priority = body.priority;
        srv.timestamp = Date.now();
    }

    const userId = (reqDoc && reqDoc.userId) || (appRecord && appRecord.clientId) || '';
    const clientEmail = (reqDoc && reqDoc.data?.contact?.email) || (appRecord && appRecord.clientEmail) || '';
    const matchedUser = (db.users || []).find(u => (userId && u.id === userId) || (clientEmail && u.email && u.email.toLowerCase() === clientEmail.toLowerCase()));
    if (matchedUser) {
        matchedUser.status = 'ACTIVE';
        if (body.staffId) matchedUser.assignedStaffId = body.staffId;
        if (body.staffName) matchedUser.assignedStaffName = body.staffName;
    }

    if (matchedUser || clientEmail) {
        const companyName = (reqDoc && (reqDoc.data?.companyName || reqDoc.data?.names?.[0])) || (srv && srv.companyName) || (appRecord && appRecord.business) || 'Company';
        if (!db.notifications) db.notifications = [];
        const ts = Date.now();
        db.notifications.unshift({
            id: `notif-${ts}-app-approved`,
            clientId: matchedUser ? matchedUser.id : userId,
            clientEmail: clientEmail.toLowerCase(),
            title: `Application Approved: ${companyName}`,
            message: `Your incorporation enquiry has been approved. Please complete your Onboarding Journey in the Client Portal.`,
            type: 'APPLICATION_APPROVED',
            relatedId: rawId,
            link: '/client/portal.html?tab=onboarding',
            priority: 'Info',
            timestamp: ts,
            readBy: []
        });
    }

    saveDb(db);
    res.json({ success: true, status: 'approved', applicationId: rawId });
});

// POST /api/admin/applications/:id/reject → reject/return application with reason
app.post('/api/admin/applications/:id/reject', (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const srvId = rawId.replace(/^APP-/, 'SRV-');
    const body = req.body || {};

    const appRecord = (db.applications || []).find(a => String(a.id || a.rawId) === rawId);
    if (appRecord) {
        appRecord.status = 'rejected';
        appRecord.rejectionReason = body.reason || body.notes || '';
    }
    const reqDoc = (db.requirements || []).find(r => r.id === rawId || r.id === srvId);
    if (reqDoc) {
        reqDoc.status = 'rejected';
        reqDoc.updatedAt = Date.now();
    }
    const srv = (db.services || []).find(s => s.serviceId === rawId || s.serviceId === srvId);
    if (srv) {
        srv.status = 'rejected';
        srv.timestamp = Date.now();
    }
    saveDb(db);
    res.json({ success: true, status: 'rejected', applicationId: rawId });
});

// GET /api/clients/:id/services → get client and all their services
app.get('/api/clients/:id/services', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    const matchedUser = (db.users || []).find(u => u.id === id);
    const client = (db.clients || []).find(c =>
        c.clientId === id ||
        c.id === id ||
        (matchedUser && c.email && matchedUser.email && c.email.toLowerCase() === matchedUser.email.toLowerCase())
    );
    if (!client) return res.status(404).json({ error: 'Client not found' });

    const clientServices = (db.services || []).filter(s => s.clientId === client.clientId || s.clientId === id);
    res.json({ client, services: clientServices });
});

// GET /api/clients/:id/company → get company details & register data for client
app.get('/api/clients/:id/company', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    const reqEmail = req.query.email ? String(req.query.email).trim().toLowerCase() : '';
    const matchedUser = (db.users || []).find(u => u.id === id) || (reqEmail ? (db.users || []).find(u => u.email && u.email.toLowerCase() === reqEmail) : null);
    const userEmail = (matchedUser && matchedUser.email ? matchedUser.email.toLowerCase() : reqEmail);

    let client = (db.clients || []).find(c =>
        c.clientId === id ||
        c.id === id ||
        (userEmail && c.email && c.email.toLowerCase() === userEmail)
    );
    if (!client && db.credentials) {
        const cred = db.credentials.find(cr => cr.clientId === id || cr.id === id || (userEmail && cr.email && cr.email.toLowerCase() === userEmail));
        if (cred) {
            client = (db.clients || []).find(c => c.clientId === cred.clientId || (c.email && cred.email && c.email.toLowerCase() === cred.email.toLowerCase()));
        }
    }

    const reqDoc = (db.requirements || []).find(r =>
        r.userId === id ||
        (matchedUser && r.userId === matchedUser.id) ||
        (userEmail && r.data?.contact?.email && String(r.data.contact.email).trim().toLowerCase() === userEmail)
    );
    if (!client && !matchedUser && !reqDoc) return res.status(404).json({ error: 'Client not found' });

    const reqData = (reqDoc && reqDoc.data) || {};
    let details = (reqData && Object.keys(reqData).length > 0 ? reqData : null) || (client && (client.details || client.excelData)) || {};
    if ((!details || Object.keys(details).length === 0) && client && db.excelDataMap && db.excelDataMap[client.clientId]) {
        details = db.excelDataMap[client.clientId];
    }

    const contactName = reqData.contact
        ? [reqData.contact.firstName, reqData.contact.lastName].filter(Boolean).join(' ').trim()
        : '';
    const userFullName = matchedUser
        ? [matchedUser.firstName, matchedUser.lastName].filter(Boolean).join(' ').trim()
        : '';
    const resolvedName = userFullName || contactName || (client && client.name) || '';
    const resolvedCompany = (reqData.companyName && String(reqData.companyName).trim())
        || (Array.isArray(reqData.names) && reqData.names[0])
        || (client && (client.companyName || client.company))
        || 'Pending Company Registration';

    res.json({
        serviceId: reqDoc ? reqDoc.id : undefined,
        companyName: resolvedCompany,
        name: resolvedName,
        email: (matchedUser && matchedUser.email) || (client && client.email) || reqEmail,
        details: details || {}
    });
});

// POST /api/applications/:id/sync-compliancebox & /api/integrations/compliancebox/sync/:id
app.post(['/api/applications/:id/sync-compliancebox', '/api/integrations/compliancebox/sync/:id'], async (req, res) => {
    try {
        const { id } = req.params;
        const bodyOverrides = req.body || {};
        const db = getDb();
        const cleanId = (id || '').replace('APP-', '').trim();
        const appRecord = (db.requirements || []).find(r => r.id === id || r.id === cleanId || (r.id && r.id.replace('APP-', '') === cleanId));
        let clientData = {};
        if (appRecord) {
            const d = appRecord.data || {};
            const contact = d.contact || {};
            const names = Array.isArray(d.names) ? d.names : (d.companyName ? [d.companyName] : [d.proposedName1 || '']);
            const applicantName = `${contact.firstName || appRecord.clientFirstName || ''} ${contact.lastName || appRecord.clientLastName || ''}`.trim() || appRecord.client || '';

            const compName = bodyOverrides.clientName || bodyOverrides.name || bodyOverrides.companyName || d.companyName || (names && names[0]) || d.proposedName1 || appRecord.business || `Client ${id}`;
            const contactPerson = bodyOverrides.contactPerson || d.contactPerson || applicantName || appRecord.client || 'Contact Person';
            const email = bodyOverrides.email || contact.email || d.email || d.applicantEmail || appRecord.clientEmail || '';
            const phone = bodyOverrides.phone || (contact.phone ? `${contact.countryCode || ''} ${contact.phone}`.trim() : '') || d.phone || d.applicantPhone || appRecord.clientPhone || '';
            const country = bodyOverrides.country || d.country || d.incorporationCountry || appRecord.country || 'Singapore';
            const registeredAddress = bodyOverrides.registeredAddress || d.registeredAddress || (d.address ? (typeof d.address === 'object' ? `${d.address.street || ''} ${d.address.postalCode || ''}`.trim() : d.address) : '');
            const natureOfBusiness = bodyOverrides.natureOfBusiness || d.customPrimaryActivity || (d.primarySsic ? d.primarySsic.name || d.primarySsic.description : '') || d.natureOfBusiness || '';

            clientData = {
                name: compName,
                contactPerson: contactPerson,
                email: email,
                phone: phone,
                country: country,
                registeredAddress: registeredAddress,
                natureOfBusiness: natureOfBusiness
            };
        } else {
            clientData = {
                name: bodyOverrides.clientName || bodyOverrides.name || `Client Application ${id}`,
                contactPerson: bodyOverrides.contactPerson || 'Client Contact',
                email: bodyOverrides.email || 'client@globalisor.com',
                phone: bodyOverrides.phone || '+65 9123 4567',
                country: bodyOverrides.country || 'Singapore',
                registeredAddress: bodyOverrides.registeredAddress || '',
                natureOfBusiness: bodyOverrides.natureOfBusiness || ''
            };
        }
        let result;
        try {
            const syncModule = await import('../scripts/compliancebox_sync.js');
            result = await syncModule.syncClient(clientData);
        } catch (importErr) {
            // Direct HTTPS fallback if script file is not accessible
            result = await new Promise((resolve) => {
                const https = require('https');
                const crypto = require('crypto');
                const token = process.env.COMPLIANCEBOX_TOKEN || '4d3693b0-201c-4204-9729-e7d779a613b6';
                const companyId = process.env.COMPLIANCEBOX_COMPANY_ID || '629dbca7374a1ac76b559ee7';
                const payload = JSON.stringify({
                    clientType: 2,
                    name: clientData.name,
                    contactPerson: clientData.contactPerson || clientData.name,
                    email: clientData.email || '',
                    phone: clientData.phone || '',
                    country: clientData.country || 'Singapore',
                    countryOfIncorporation: clientData.country || 'Singapore',
                    registeredAddress: clientData.registeredAddress || '',
                    address: clientData.registeredAddress || '',
                    natureOfBusiness: clientData.natureOfBusiness || '',
                    industry: clientData.natureOfBusiness || '',
                    servicesSought: [],
                    access: [],
                    companyId: companyId,
                    id: crypto.randomBytes(12).toString('hex')
                });

                const syncReq = https.request({
                    hostname: 'api.compliancebox.co',
                    port: 443,
                    path: '/api/clients',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'Origin': 'https://app.compliancebox.co',
                        'Referer': 'https://app.compliancebox.co/',
                        'token': token,
                        'Access-Control-Allow-Origin': 'https://app.compliancebox.co|https://api.compliancebox.co',
                        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36',
                        'Content-Length': Buffer.byteLength(payload)
                    }
                }, (syncRes) => {
                    let body = '';
                    syncRes.on('data', chunk => body += chunk);
                    syncRes.on('end', () => {
                        if (syncRes.statusCode >= 200 && syncRes.statusCode < 300) {
                            resolve({
                                success: true,
                                statusCode: syncRes.statusCode,
                                clientName: clientData.name,
                                contactPerson: clientData.contactPerson,
                                country: clientData.country
                            });
                        } else {
                            resolve({
                                success: false,
                                statusCode: syncRes.statusCode,
                                error: `ComplianceBox API HTTP ${syncRes.statusCode}: ${body}`
                            });
                        }
                    });
                });

                syncReq.on('error', (e) => resolve({ success: false, error: e.message }));
                syncReq.write(payload);
                syncReq.end();
            });
        }
        if (result && result.success && appRecord) {
            if (!appRecord.data) appRecord.data = {};
            appRecord.data.complianceBoxSynced = true;
            appRecord.data.complianceBoxSyncedAt = new Date().toISOString();
            appRecord.complianceBoxSynced = true;
            appRecord.complianceBoxSyncedAt = new Date().toISOString();
            saveDb(db);
        }
        if (result && result.success) {
            result.complianceBoxSynced = true;
        }
        res.json(result);
    } catch(err) {
        console.error('ComplianceBox sync error:', err);
        res.status(500).json({ success: false, error: err.message });
    }
});

// PATCH /api/services/:id → update status of a service
app.patch('/api/services/:id', (req, res) => {
    const db = getDb();
    const index = db.services.findIndex(s => s.serviceId === req.params.id);
    if (index !== -1) {
        db.services[index] = { ...db.services[index], ...req.body, lastUpdated: Date.now() };
        saveDb(db);
        res.json(db.services[index]);
    } else {
        res.status(404).json({ error: 'Service not found' });
    }
});

// POST /api/admin/applications/:id/name-check → save ACRA name check status
app.post('/api/admin/applications/:id/name-check', (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const srvId = rawId.replace(/^APP-/, 'SRV-');
    const body = req.body || {};
    const { index, nameKey, name, status, notes, manuallyVerified, verifiedBy, message, suffix, similarEntity, similarUen, matchedEntityName, matchedUen } = body;

    const appRec = (db.applications || []).find(a => String(a.id || '') === rawId || String(a.rawId || '') === rawId || String(a.rawId || '') === srvId);
    const reqDoc = (db.requirements || []).find(r => r.id === rawId || r.id === srvId || r.applicationReferenceNo === rawId || (appRec && r.id === appRec.rawId));
    const resolvedKey = nameKey || (index !== undefined && index !== null ? `names[${index}]` : '') || name || 'names[0]';
    const entry = {
        index,
        name: name || '',
        suffix: suffix || '',
        status: status || 'available',
        notes: notes || '',
        manuallyVerified: !!manuallyVerified,
        verifiedBy: verifiedBy || '',
        message: message || '',
        similarEntity: similarEntity || '',
        similarUen: similarUen || '',
        matchedEntityName: matchedEntityName || '',
        matchedUen: matchedUen || '',
        checkedAt: Date.now()
    };

    if (reqDoc) {
        if (!reqDoc.data) reqDoc.data = {};
        if (!reqDoc.data.nameChecks) reqDoc.data.nameChecks = {};
        reqDoc.data.nameChecks[resolvedKey] = entry;
        if (name) reqDoc.data.nameChecks[name] = entry;
        reqDoc.updatedAt = Date.now();
    }
    if (appRec) {
        if (!appRec.data) appRec.data = {};
        if (!appRec.data.nameChecks) appRec.data.nameChecks = {};
        appRec.data.nameChecks[resolvedKey] = entry;
        if (name) appRec.data.nameChecks[name] = entry;
    }
    saveDb(db);
    res.json({ success: true, entry });
});

// POST /api/admin/applications/:id/resend-approval-email → log/simulate approval email resend
app.post('/api/admin/applications/:id/resend-approval-email', (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const appRec = buildMergedApplications(db).find(a => String(a.id) === rawId || String(a.rawId) === rawId);
    if (!appRec) return res.status(404).json({ error: 'Application not found' });
    if (!db.emailLogs) db.emailLogs = [];
    db.emailLogs.unshift({
        id: `EMAIL-${Date.now()}`,
        recipient: appRec.clientEmail || '',
        clientName: appRec.client || '',
        subject: `Onboarding Portal Access - ${appRec.business}`,
        emailType: 'APPROVAL_RESEND',
        applicationReferenceNo: rawId,
        status: 'MOCK_QUEUED',
        sentAt: new Date().toISOString()
    });
    saveDb(db);
    res.json({ success: true, message: 'Approval email queued (mock mode)' });
});

// GET /api/kyc → get KYC records with client details
app.get('/api/kyc', (req, res) => {
    const db = getDb();
    const kycRecords = db.kyc.map(k => {
        const client = db.clients.find(c => c.clientId === k.clientId);
        return { ...k, clientName: client ? client.name : 'Unknown' };
    });
    res.json(kycRecords);
});

// GET /api/compliance → get compliance records with client details
app.get('/api/compliance', (req, res) => {
    const db = getDb();
    const complianceRecords = db.compliance.map(c => {
        const client = db.clients.find(cl => cl.clientId === c.clientId);
        return { ...c, clientName: client ? client.name : 'Unknown' };
    });
    res.json(complianceRecords);
});

// GET /api/reports → analytics data
app.get('/api/reports', (req, res) => {
    const db = getDb();
    const totalRevenue = db.services
        .filter(s => s.status === 'approved')
        .reduce((sum, s) => {
            const price = parseInt(s.totalPrice.replace(/[^0-9]/g, '')) || 0;
            return sum + price;
        }, 0);

    res.json({
        totalApplications: db.services.length,
        approved: db.services.filter(s => s.status === 'approved').length,
        rejected: db.services.filter(s => s.status === 'rejected').length,
        pendingKYC: db.kyc.filter(k => k.status === 'pending').length,
        revenue: totalRevenue,
        byService: db.services.reduce((acc, s) => {
            acc[s.serviceType] = (acc[s.serviceType] || 0) + 1;
            return acc;
        }, {})
    });
});

// PATCH /api/kyc/:id
app.patch('/api/kyc/:id', (req, res) => {
    const db = getDb();
    const index = db.kyc.findIndex(k => k.kycId === req.params.id);
    if (index !== -1) {
        db.kyc[index] = { ...db.kyc[index], ...req.body, lastUpdated: Date.now() };
        saveDb(db);
        res.json(db.kyc[index]);
    } else {
        res.status(404).json({ error: 'KYC record not found' });
    }
});

// PATCH /api/compliance/:id
app.patch('/api/compliance/:id', (req, res) => {
    const db = getDb();
    const index = db.compliance.findIndex(c => c.complianceId === req.params.id);
    if (index !== -1) {
        db.compliance[index] = { ...db.compliance[index], ...req.body, lastUpdated: Date.now() };
        saveDb(db);
        res.json(db.compliance[index]);
    } else {
        res.status(404).json({ error: 'Compliance record not found' });
    }
});

// --- BLOG ENDPOINTS ---
app.get('/api/blogs', (req, res) => {
    const db = getDb();
    res.json(db.blogs || []);
});

app.post('/api/blogs', (req, res) => {
    const db = getDb();
    const newBlog = {
        id: 'BLG-' + Date.now(),
        ...req.body,
        published: req.body.published !== undefined ? req.body.published : true,
        createdAt: Date.now()
    };
    db.blogs.unshift(newBlog);
    
    // Create notification for all clients if published
    if (newBlog.published) {
        const newNotif = {
            id: 'notif-' + Date.now(),
            clientId: 'all',
            title: 'New update from Globalisor',
            message: `${newBlog.title} has been published.`,
            type: 'blog',
            relatedId: newBlog.id,
            timestamp: Date.now(),
            readBy: []
        };
        db.notifications.unshift(newNotif);
    }
    
    saveDb(db);
    res.status(201).json(newBlog);
});

app.patch('/api/blogs/:id', (req, res) => {
    const db = getDb();
    const index = db.blogs.findIndex(b => b.id === req.params.id);
    if (index !== -1) {
        db.blogs[index] = { ...db.blogs[index], ...req.body, updatedAt: Date.now() };
        saveDb(db);
        res.json(db.blogs[index]);
    } else {
        res.status(404).json({ error: 'Blog not found' });
    }
});

app.delete('/api/blogs/:id', (req, res) => {
    const db = getDb();
    db.blogs = db.blogs.filter(b => b.id !== req.params.id);
    saveDb(db);
    res.status(204).send();
});

// --- NOTIFICATION ENDPOINTS ---
app.get('/api/notifications', (req, res) => {
    const db = getDb();
    const clientId = req.query.clientId;
    const email = req.query.email ? String(req.query.email).trim().toLowerCase() : '';
    const role = req.query.role ? String(req.query.role).trim().toLowerCase() : '';
    let filtered = db.notifications || [];
    if (role === 'admin' || role === 'staff') {
        filtered = filtered.filter(n =>
            n.clientId === 'admin' ||
            n.clientId === 'staff' ||
            n.clientId === 'staff-admin' ||
            n.clientId === 'all' ||
            n.targetRole === 'admin' ||
            n.targetRole === 'staff'
        );
    } else if (clientId) {
        const matchedUser = (db.users || []).find(u => u.id === clientId || (email && u.email && u.email.toLowerCase() === email));
        const userEmail = (matchedUser && matchedUser.email ? matchedUser.email.toLowerCase() : email);
        const matchedClient = (db.clients || []).find(c => c.clientId === clientId || (userEmail && c.email && c.email.toLowerCase() === userEmail));
        const allowedIds = new Set([clientId, 'all']);
        if (matchedUser?.id) allowedIds.add(matchedUser.id);
        if (matchedClient?.clientId) allowedIds.add(matchedClient.clientId);
        filtered = filtered.filter(n =>
            allowedIds.has(n.clientId) ||
            (userEmail && n.clientEmail && String(n.clientEmail).trim().toLowerCase() === userEmail)
        );
    }
    filtered = [...filtered].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
    res.json(filtered);
});

app.post('/api/notifications', (req, res) => {
    const db = getDb();
    const body = req.body || {};
    if (!db.notifications) db.notifications = [];
    const nowTs = Date.now();
    const notif = {
        id: body.id || `notif-${nowTs}-${Math.random().toString(36).slice(2, 6)}`,
        clientId: body.clientId || 'admin',
        clientEmail: body.clientEmail || '',
        targetRole: body.targetRole || ((body.clientId === 'admin' || body.clientId === 'staff-admin') ? 'admin' : ''),
        title: body.title || 'Notification',
        message: body.message || '',
        type: body.type || 'info',
        relatedId: body.relatedId || '',
        link: body.link || '',
        priority: body.priority || 'Info',
        timestamp: body.timestamp || nowTs,
        readBy: Array.isArray(body.readBy) ? body.readBy : []
    };
    db.notifications.unshift(notif);
    saveDb(db);
    res.status(201).json(notif);
});

app.post('/api/notifications/read', (req, res) => {
    const db = getDb();
    const { notifId, clientId } = req.body;
    const index = (db.notifications || []).findIndex(n => n.id === notifId);
    if (index !== -1) {
        if (!Array.isArray(db.notifications[index].readBy)) db.notifications[index].readBy = [];
        if (clientId && !db.notifications[index].readBy.includes(clientId)) {
            db.notifications[index].readBy.push(clientId);
            saveDb(db);
        }
        res.json({ success: true });
    } else {
        res.status(404).json({ error: 'Notification not found' });
    }
});

app.post('/api/notifications/read-all', (req, res) => {
    const db = getDb();
    const clientId = req.query.clientId || req.body?.clientId || '';
    if (clientId && Array.isArray(db.notifications)) {
        let changed = false;
        db.notifications.forEach(n => {
            if (!Array.isArray(n.readBy)) n.readBy = [];
            if (!n.readBy.includes(clientId)) {
                n.readBy.push(clientId);
                changed = true;
            }
        });
        if (changed) saveDb(db);
    }
    res.json({ success: true });
});

// GET /api/clients/:id/invoices
app.get('/api/clients/:id/invoices', (req, res) => {
    const db = getDb();
    const id = String(req.params.id || '').trim();
    const matchedUser = (db.users || []).find(u => u.id === id);
    const matchedClient = (db.clients || []).find(c => c.clientId === id || c.id === id || (matchedUser && c.email && matchedUser.email && c.email.toLowerCase() === matchedUser.email.toLowerCase()));
    const allowedIds = new Set([id]);
    if (matchedUser?.id) allowedIds.add(matchedUser.id);
    if (matchedClient?.clientId) allowedIds.add(matchedClient.clientId);
    const userReqs = new Set((db.requirements || []).filter(r => allowedIds.has(String(r.userId || '')) || (matchedUser?.email && String(r.data?.contact?.email || '').toLowerCase() === matchedUser.email.toLowerCase())).map(r => r.id));
    const userObs = new Set((db.onboarding || []).filter(o => allowedIds.has(String(o.clientId || '')) || (matchedUser?.email && String(o.clientEmail || '').toLowerCase() === matchedUser.email.toLowerCase())).map(o => o.id));
    const clientInvoices = (db.invoices || []).filter(i => allowedIds.has(String(i.clientId || '')) || (i.requirementId && userReqs.has(i.requirementId)) || (i.onboardingId && userObs.has(i.onboardingId)));
    res.json(clientInvoices);
});

const applyMockPaymentDecision = (db, reqDoc, ob, body) => {
    const decision = String(body.decision || '').trim().toUpperCase();
    if (decision !== 'COLLECT_NOW' && decision !== 'COLLECT_LATER') {
        return { error: 'decision must be COLLECT_NOW or COLLECT_LATER', status: 400 };
    }
    const now = Date.now();
    const decidedBy = body.decidedBy || 'Management';
    const notes = body.notes || '';
    const applyFields = (target, fields) => { if (target) Object.assign(target, fields); };

    if (decision === 'COLLECT_LATER') {
        const fields = {
            paymentDecision: 'COLLECT_LATER',
            paymentStatus: 'DEFERRED',
            acraFilingStatus: 'READY_FOR_ACRA',
            paymentNotes: notes,
            paymentDecidedBy: decidedBy,
            paymentDecidedAt: now,
            updatedAt: now
        };
        applyFields(reqDoc, fields);
        applyFields(ob, fields);
        return { ok: true, payload: reqDoc || ob };
    }

    const currency = String(body.currency || 'SGD').trim() || 'SGD';
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items = rawItems
        .map(it => ({
            id: 'pi-' + Math.random().toString(36).slice(2, 8),
            serviceName: String(it.serviceName || '').trim(),
            description: String(it.description || '').trim(),
            amount: Math.max(0, Number(it.amount) || 0)
        }))
        .filter(it => it.serviceName && it.amount > 0);

    if (!items.length) return { error: 'Please configure at least one service with a positive amount.', status: 400 };

    const round2 = n => Math.round(n * 100) / 100;
    const originalAmount = round2(items.reduce((s, it) => s + it.amount, 0));
    let discountType = String(body.discountType || 'none').trim().toLowerCase();
    if (discountType !== 'percentage' && discountType !== 'fixed') discountType = 'none';
    let discountValue = Math.max(0, Number(body.discountValue) || 0);
    const discountLabel = String(body.discountLabel || '').trim();
    let discountAmount = 0;
    if (discountType === 'percentage') {
        discountValue = Math.min(100, discountValue);
        discountAmount = round2(originalAmount * (discountValue / 100));
    } else if (discountType === 'fixed') {
        discountAmount = round2(Math.min(originalAmount, discountValue));
    }
    discountAmount = Math.max(0, Math.min(originalAmount, discountAmount));
    const finalPayable = round2(Math.max(0, originalAmount - discountAmount));

    if (!db.invoices) db.invoices = [];
    const existingInvId = reqDoc?.paymentInvoiceId || ob?.paymentInvoiceId;
    let inv = existingInvId ? db.invoices.find(i => i.id === existingInvId) : null;
    if (!inv || String(inv.status || '').toLowerCase() === 'paid') {
        inv = { id: 'INV-' + now.toString().slice(-6) };
        db.invoices.unshift(inv);
    }
    const clientId = reqDoc?.userId || ob?.clientId || '';
    Object.assign(inv, {
        clientId,
        requirementId: reqDoc?.id || '',
        onboardingId: ob?.id || '',
        currency,
        originalAmount,
        discountType,
        discountValue,
        discountAmount,
        discountLabel,
        totalAmount: finalPayable,
        amount: `${currency} ${finalPayable.toFixed(2)}`,
        status: 'Pending',
        date: new Date(now).toISOString().split('T')[0],
        dueDate: body.dueDate || new Date(now + 7 * 86400000).toISOString().split('T')[0],
        description: items.map(it => it.serviceName).join(', '),
        items,
        notes,
        createdBy: decidedBy
    });

    const fields = {
        paymentDecision: 'COLLECT_NOW',
        paymentStatus: 'PENDING',
        acraFilingStatus: 'AWAITING_PAYMENT',
        paymentCurrency: currency,
        paymentOriginalAmount: originalAmount,
        paymentDiscountType: discountType,
        paymentDiscountValue: discountValue,
        paymentDiscountAmount: discountAmount,
        paymentDiscountLabel: discountLabel,
        paymentTotalAmount: finalPayable,
        paymentAmount: finalPayable,
        paymentItems: items,
        paymentInvoiceId: inv.id,
        paymentNotes: notes,
        paymentDecidedBy: decidedBy,
        paymentDecidedAt: now,
        updatedAt: now
    };
    applyFields(reqDoc, fields);
    applyFields(ob, fields);

    if (clientId) {
        if (!db.notifications) db.notifications = [];
        const discPart = discountAmount > 0 ? ` (Original: ${currency} ${originalAmount.toFixed(2)}, Discount: -${currency} ${discountAmount.toFixed(2)})` : '';
        db.notifications.unshift({
            id: `notif-${now}-${Math.random().toString(36).slice(2, 6)}-pay`,
            clientId,
            title: 'Payment Required Before ACRA Registration',
            message: `Please complete payment of ${currency} ${finalPayable.toFixed(2)}${discPart} in Billing & Invoices.`,
            type: 'billing',
            relatedId: inv.id,
            link: '/client/portal.html?tab=billing',
            priority: 'Action Required',
            timestamp: now,
            readBy: []
        });
    }

    return { ok: true, payload: reqDoc || ob, invoice: inv };
};

app.post(['/api/admin/applications/:id/payment-decision', '/api/applications/:id/payment-decision'], (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const srvId = rawId.replace(/^APP-/, 'SRV-');
    const appRec = (db.applications || []).find(a => String(a.id || '') === rawId || String(a.rawId || '') === rawId || String(a.rawId || '') === srvId);
    const reqDoc = (db.requirements || [])
        .filter(r => r.id === rawId || r.id === srvId || r.applicationReferenceNo === rawId || (appRec && (r.id === appRec.rawId || (appRec.clientId && r.userId === appRec.clientId))))
        .sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0))[0] || null;
    if (!reqDoc && !appRec) return res.status(404).json({ error: 'Application not found' });
    const uid = reqDoc?.userId || appRec?.clientId || '';
    const uEmail = String(reqDoc?.data?.contact?.email || appRec?.clientEmail || '').trim().toLowerCase();
    const matchingObs = (db.onboarding || []).filter(o =>
        (uid && o.clientId === uid) ||
        (uEmail && o.clientEmail && String(o.clientEmail).trim().toLowerCase() === uEmail)
    );
    const ob = matchingObs[0] || null;
    const result = applyMockPaymentDecision(db, reqDoc || appRec, ob, req.body || {});
    if (result.error) return res.status(result.status || 400).json({ error: result.error });
    const srcPayload = result.payload;
    const payKeys = [
        'paymentDecision', 'paymentStatus', 'acraFilingStatus', 'paymentCurrency',
        'paymentOriginalAmount', 'paymentDiscountType', 'paymentDiscountValue',
        'paymentDiscountAmount', 'paymentDiscountLabel', 'paymentTotalAmount',
        'paymentAmount', 'paymentItems', 'paymentInvoiceId', 'paymentNotes',
        'paymentDecidedBy', 'paymentDecidedAt', 'paymentPaidAt'
    ];
    if (srcPayload) {
        if (appRec && appRec !== srcPayload) {
            payKeys.forEach(k => { if (srcPayload[k] !== undefined) appRec[k] = srcPayload[k]; });
        }
        matchingObs.forEach(mOb => {
            if (mOb !== ob) payKeys.forEach(k => { if (srcPayload[k] !== undefined) mOb[k] = srcPayload[k]; });
        });
        (db.requirements || []).forEach(r => {
            if (r !== reqDoc && ((uid && r.userId === uid) || (uEmail && String(r.data?.contact?.email || '').trim().toLowerCase() === uEmail))) {
                payKeys.forEach(k => { if (srcPayload[k] !== undefined) r[k] = srcPayload[k]; });
            }
        });
    }
    saveDb(db);
    res.json(result.payload);
});

app.post('/api/onboarding/:id/payment-decision', (req, res) => {
    const db = getDb();
    const ob = (db.onboarding || []).find(o => o.id === req.params.id);
    if (!ob) return res.status(404).json({ error: 'Onboarding record not found' });
    const obEmail = String(ob.clientEmail || '').trim().toLowerCase();
    const reqDoc = (db.requirements || [])
        .filter(r => (ob.clientId && r.userId === ob.clientId) || (obEmail && String(r.data?.contact?.email || '').trim().toLowerCase() === obEmail))
        .sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0))[0] || null;
    const result = applyMockPaymentDecision(db, reqDoc, ob, req.body || {});
    if (result.error) return res.status(result.status || 400).json({ error: result.error });
    const payKeys = [
        'paymentDecision', 'paymentStatus', 'acraFilingStatus', 'paymentCurrency',
        'paymentOriginalAmount', 'paymentDiscountType', 'paymentDiscountValue',
        'paymentDiscountAmount', 'paymentDiscountLabel', 'paymentTotalAmount',
        'paymentAmount', 'paymentItems', 'paymentInvoiceId', 'paymentNotes',
        'paymentDecidedBy', 'paymentDecidedAt', 'paymentPaidAt'
    ];
    (db.applications || []).forEach(a => {
        if ((ob.clientId && a.clientId === ob.clientId) || (obEmail && String(a.clientEmail || '').trim().toLowerCase() === obEmail)) {
            payKeys.forEach(k => { if (ob[k] !== undefined) a[k] = ob[k]; });
        }
    });
    saveDb(db);
    res.json(ob);
});

app.post(['/api/admin/applications/:id/payment-confirm', '/api/applications/:id/payment-confirm', '/api/onboarding/:id/payment-confirm'], (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const srvId = rawId.replace(/^APP-/, 'SRV-');
    const isOb = req.path.includes('/api/onboarding/');
    const ob = isOb ? (db.onboarding || []).find(o => o.id === rawId) : null;
    const reqDoc = isOb
        ? (ob ? (db.requirements || []).find(r => r.userId === ob.clientId) : null)
        : (db.requirements || []).find(r => r.id === rawId || r.id === srvId);
    const linkedOb = ob || (reqDoc ? (db.onboarding || []).find(o => o.clientId === reqDoc.userId) : null);
    if (!reqDoc && !linkedOb) return res.status(404).json({ error: 'Record not found' });

    const now = Date.now();
    const body = req.body || {};
    const fields = {
        paymentStatus: 'PAID',
        paymentPaidAt: now,
        paymentMethod: body.paymentMethod || 'Confirmed',
        paymentReference: body.paymentReference || '',
        acraFilingStatus: 'READY_FOR_ACRA',
        updatedAt: now
    };
    if (reqDoc) Object.assign(reqDoc, fields);
    if (linkedOb) Object.assign(linkedOb, fields);

    const invId = reqDoc?.paymentInvoiceId || linkedOb?.paymentInvoiceId;
    if (invId && Array.isArray(db.invoices)) {
        const inv = db.invoices.find(i => i.id === invId);
        if (inv) {
            inv.status = 'Paid';
            inv.paidAt = now;
            inv.paymentMethod = fields.paymentMethod;
            inv.paymentReference = fields.paymentReference;
        }
    }
    if (!db.notifications) db.notifications = [];
    db.notifications.unshift({
        id: `notif-${now}-${Math.random().toString(36).slice(2, 6)}-paid`,
        clientId: 'admin',
        targetRole: 'admin',
        title: 'Payment Confirmed',
        message: `${linkedOb?.clientName || 'Client'} completed payment (${fields.paymentMethod}). Ready for ACRA filing.`,
        type: 'billing',
        relatedId: reqDoc?.id || linkedOb?.id || '',
        link: '/admin/applications.html',
        priority: 'Info',
        timestamp: now,
        readBy: []
    });
    saveDb(db);
    res.json(isOb ? linkedOb : reqDoc);
});

// GET /api/catalog
app.get('/api/catalog', (req, res) => {
    const db = getDb();
    res.json(db.catalog || []);
});

// --- DOCUMENT ENDPOINTS ---
app.get('/api/documents', (req, res) => {
    const db = getDb();
    const qClientId = req.query.clientId ? String(req.query.clientId).trim() : '';
    const qCompany = req.query.companyName ? String(req.query.companyName).trim().toLowerCase() : '';
    let list = db.documents || [];
    if (qClientId) {
        list = list.filter(d => String(d.clientId || '') === qClientId);
    } else if (qCompany) {
        list = list.filter(d => String(d.companyName || '').trim().toLowerCase() === qCompany);
    }
    const docsRaw = list.map(d => {
        const cid = String(d.clientId || '');
        const client = (db.clients || []).find(c => c.clientId === cid || c.id === cid);
        return {
            ...d,
            clientName: d.clientName || (client ? client.name : 'Unknown'),
            client: `${client ? client.name : 'Unknown'} - ${cid.replace('C-', 'APP-')}`,
            company: d.companyName || (client && (db.services || []).find(s => s.clientId === client.clientId)
                ? (db.services || []).find(s => s.clientId === client.clientId).companyName
                : 'Unknown')
        };
    });
    const normDocKey = (d) => {
        let fn = String(d.fileName || d.originalPath || '').trim();
        const parenM = (fn || String(d.name || d.title || '')).match(/\(([^()]+\.[a-z0-9]{2,6})\)/i);
        if (parenM) fn = parenM[1];
        if (!fn) {
            const m = String(d.name || d.title || '').match(/\(([^()]+\.[a-z0-9]{2,6})\)/i);
            if (m) fn = m[1];
        }
        const keyName = (fn || String(d.name || d.title || '')).trim().toLowerCase();
        return keyName ? `${String(d.clientId || '').toLowerCase()}::${keyName}` : String(d.id || Math.random());
    };
    const seenDocMap = new Map();
    docsRaw.forEach(d => {
        const k = normDocKey(d);
        const existing = seenDocMap.get(k);
        if (!existing) {
            seenDocMap.set(k, d);
        } else {
            const existingNamed = existing.name && !String(existing.name).startsWith('-');
            const currentNamed = d.name && !String(d.name).startsWith('-');
            if ((!existingNamed && currentNamed) || (!existing.sourcePartyId && d.sourcePartyId)) {
                seenDocMap.set(k, d);
            }
        }
    });
    res.json(Array.from(seenDocMap.values()));
});

// --- STATIC CONTENT ENDPOINTS ---
app.get('/api/static-content', (req, res) => {
    const db = getDb();
    const { portal, category } = req.query;
    let filtered = db.staticContent || [];
    if (portal) filtered = filtered.filter(c => c.portal === portal);
    if (category) filtered = filtered.filter(c => c.category === category);
    res.json(filtered);
});

app.post('/api/static-content', (req, res) => {
    const db = getDb();
    const newItem = {
        id: 'sc-' + Date.now(),
        ...req.body,
        createdAt: Date.now(),
        updatedAt: Date.now()
    };
    db.staticContent.unshift(newItem);
    saveDb(db);
    res.status(201).json(newItem);
});

app.patch('/api/static-content/:id', (req, res) => {
    const db = getDb();
    const index = db.staticContent.findIndex(c => c.id === req.params.id);
    if (index !== -1) {
        db.staticContent[index] = { 
            ...db.staticContent[index], 
            ...req.body, 
            updatedAt: Date.now() 
        };
        saveDb(db);
        res.json(db.staticContent[index]);
    } else {
        res.status(404).json({ error: 'Content not found' });
    }
});

app.delete('/api/static-content/:id', (req, res) => {
    const db = getDb();
    db.staticContent = db.staticContent.filter(c => c.id !== req.params.id);
    saveDb(db);
    res.status(204).send();
});

// POST /api/requirements/pay → mock payment and email dispatch
app.post('/api/requirements/pay', (req, res) => {
    const data = req.body;
    const email = data.contact?.email || 'customer@example.com';
    const name = `${data.contact?.firstName || ''} ${data.contact?.lastName || ''}`.trim() || 'Valued Customer';
    
    console.log(`\n==================================================`);
    console.log(`[Email Dispatch Simulation] Sending receipt & summary to: ${email}`);
    console.log(`--------------------------------------------------`);
    console.log(`Dear ${name},`);
    console.log(`Thank you for choosing Globalisor! We have received your payment.`);
    console.log(`Here is a summary of your company setup details:`);
    console.log(`- Company Type: ${data.companyType || 'Pte Ltd'}`);
    console.log(`- Proposed Name 1: ${data.names?.[0] || 'N/A'}`);
    console.log(`- Proposed Name 2: ${data.names?.[1] || 'N/A'}`);
    console.log(`- Primary Activity: ${data.activities?.primary || 'N/A'}`);
    console.log(`- Registered Office: ${data.office?.useService ? 'Registered Office Address (#16-04, International Plaza, 10 Anson Road, Singapore 079903)' : (data.office?.address || 'Own Address')}`);
    
    const selectedServices = [];
    if (data.office?.useService) selectedServices.push('Registered Office Address (#16-04, International Plaza, 10 Anson Road, Singapore 079903)');
    if (data.secretary?.required) selectedServices.push('Corporate Secretary Service ($720/yr)');
    if (data.addons?.bankIntro) selectedServices.push('Bank Account Introduction ($350)');
    if (data.addons?.statCompliance) selectedServices.push('Statutory & Compliance ($480/yr)');
    if (data.addons?.accounting) selectedServices.push('Accounting & Bookkeeping ($220/mo)');
    if (data.addons?.taxCompliance) selectedServices.push('Tax Compliance Package ($720/yr)');
    if (data.addons?.crossBorderTax) selectedServices.push('Cross-Border Tax Structuring ($4,500)');
    if (data.addons?.apostille) selectedServices.push('Apostille + Notarisation ($280)');
    
    console.log(`- Selected Add-on Services (${selectedServices.length}):`);
    selectedServices.forEach(srv => console.log(`  * ${srv}`));
    console.log(`\nPlease complete the remaining details (Share Capital & Secretary fields) in the portal.`);
    console.log(`Best regards,\nThe Globalisor Team`);
    console.log(`==================================================\n`);
    
    res.json({ success: true, message: 'Payment registered, email sent.' });
});

// GET /api/requirements → retrieve requirement draft
app.get('/api/requirements', (req, res) => {
    const db = getDb();
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    let userId = parts[parts.length - 1];
    if (parts.length >= 2 && parts[parts.length - 2] === 'usr') {
        userId = 'usr-' + userId;
    }

    const qEmail = req.query.email ? String(req.query.email).trim().toLowerCase() : '';
    const matchedUser = (db.users || []).find(u => u.id === userId);
    const resolvedEmail = qEmail || (matchedUser && matchedUser.email ? matchedUser.email.toLowerCase() : '');

    let requirement = (db.requirements || []).find(r => r.userId === userId)
        || (resolvedEmail ? (db.requirements || []).find(r => r.data?.contact?.email && String(r.data.contact.email).trim().toLowerCase() === resolvedEmail) : null);
    if (!requirement) {
        requirement = {
            id: 'SRV-' + Date.now().toString().slice(-6) + Math.floor(10 + Math.random() * 89),
            userId: userId,
            status: 'pending',
            data: {},
            sectionStatuses: {},
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        if (!db.requirements) db.requirements = [];
        db.requirements.push(requirement);
        saveDb(db);
    }

    const pTot = requirement.paymentTotalAmount ?? 0;
    const pOrig = (requirement.paymentOriginalAmount != null && Number(requirement.paymentOriginalAmount) > 0) ? requirement.paymentOriginalAmount : pTot;
    res.json({
        id: requirement.id,
        status: requirement.status,
        data: requirement.data,
        sectionStatuses: requirement.sectionStatuses,
        applicationId: requirement.id,
        applicationReferenceNo: requirement.applicationReferenceNo,
        paymentDecision: requirement.paymentDecision || 'NOT_SET',
        paymentStatus: requirement.paymentStatus || 'NOT_REQUIRED',
        acraFilingStatus: requirement.acraFilingStatus || 'PENDING_REVIEW',
        paymentCurrency: requirement.paymentCurrency || 'SGD',
        paymentOriginalAmount: pOrig,
        paymentDiscountType: requirement.paymentDiscountType || 'none',
        paymentDiscountValue: requirement.paymentDiscountValue ?? 0,
        paymentDiscountAmount: requirement.paymentDiscountAmount ?? 0,
        paymentDiscountLabel: requirement.paymentDiscountLabel || '',
        paymentTotalAmount: pTot,
        paymentAmount: requirement.paymentAmount ?? pTot,
        paymentItems: requirement.paymentItems || [],
        paymentInvoiceId: requirement.paymentInvoiceId || null,
        paymentNotes: requirement.paymentNotes || '',
        paymentDecidedAt: requirement.paymentDecidedAt || null,
        paymentPaidAt: requirement.paymentPaidAt || null
    });
});

// POST /api/requirements → save requirement draft
app.post('/api/requirements', (req, res) => {
    const db = getDb();
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    let userId = parts[parts.length - 1];
    if (parts.length >= 2 && parts[parts.length - 2] === 'usr') {
        userId = 'usr-' + userId;
    }

    const qEmail = req.query.email ? String(req.query.email).trim().toLowerCase() : '';
    const matchedUser = (db.users || []).find(u => u.id === userId);
    const resolvedEmail = qEmail || (matchedUser && matchedUser.email ? matchedUser.email.toLowerCase() : '');

    let requirement = (db.requirements || []).find(r => r.userId === userId)
        || (resolvedEmail ? (db.requirements || []).find(r => r.data?.contact?.email && String(r.data.contact.email).trim().toLowerCase() === resolvedEmail) : null);
    if (!requirement) {
        requirement = {
            id: 'SRV-' + Date.now().toString().slice(-6) + Math.floor(10 + Math.random() * 89),
            userId: userId,
            status: 'pending',
            data: req.body || {},
            sectionStatuses: {},
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        if (!db.requirements) db.requirements = [];
        db.requirements.push(requirement);
    } else {
        requirement.data = req.body || {};
        requirement.updatedAt = Date.now();
    }
    if (!db.notifications) db.notifications = [];
    const subCompanyName = requirement.data?.companyName || requirement.data?.names?.[0] || 'Company Incorporation';
    const subName = matchedUser ? ([matchedUser.firstName, matchedUser.lastName].filter(Boolean).join(' ').trim() || matchedUser.email) : 'Client';
    const nowSubTs = Date.now();
    db.notifications.unshift({
        id: `notif-${nowSubTs}-${Math.random().toString(36).slice(2, 6)}-incorp-admin`,
        clientId: 'admin',
        targetRole: 'admin',
        title: `New Incorporation: ${subCompanyName}`,
        message: `${subName} submitted incorporation request (${requirement.id}).`,
        type: 'INCORPORATION_SUBMITTED',
        relatedId: requirement.id,
        link: `/admin/application-detail.html?id=${encodeURIComponent(requirement.id)}`,
        priority: 'Info',
        timestamp: nowSubTs,
        readBy: []
    });

    saveDb(db);

    const pTot = requirement.paymentTotalAmount ?? 0;
    const pOrig = (requirement.paymentOriginalAmount != null && Number(requirement.paymentOriginalAmount) > 0) ? requirement.paymentOriginalAmount : pTot;
    res.json({
        id: requirement.id,
        status: requirement.status,
        data: requirement.data,
        sectionStatuses: requirement.sectionStatuses,
        applicationId: requirement.id,
        applicationReferenceNo: requirement.applicationReferenceNo,
        paymentDecision: requirement.paymentDecision || 'NOT_SET',
        paymentStatus: requirement.paymentStatus || 'NOT_REQUIRED',
        acraFilingStatus: requirement.acraFilingStatus || 'PENDING_REVIEW',
        paymentCurrency: requirement.paymentCurrency || 'SGD',
        paymentOriginalAmount: pOrig,
        paymentDiscountType: requirement.paymentDiscountType || 'none',
        paymentDiscountValue: requirement.paymentDiscountValue ?? 0,
        paymentDiscountAmount: requirement.paymentDiscountAmount ?? 0,
        paymentDiscountLabel: requirement.paymentDiscountLabel || '',
        paymentTotalAmount: pTot,
        paymentAmount: requirement.paymentAmount ?? pTot,
        paymentItems: requirement.paymentItems || [],
        paymentInvoiceId: requirement.paymentInvoiceId || null,
        paymentNotes: requirement.paymentNotes || '',
        paymentDecidedAt: requirement.paymentDecidedAt || null,
        paymentPaidAt: requirement.paymentPaidAt || null
    });
});

// POST /api/requirements/submit → submit requirement
app.post('/api/requirements/submit', (req, res) => {
    const db = getDb();
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    let userId = parts[parts.length - 1];
    if (parts.length >= 2 && parts[parts.length - 2] === 'usr') {
        userId = 'usr-' + userId;
    }

    const qEmail = req.query.email ? String(req.query.email).trim().toLowerCase() : '';
    const matchedUser = (db.users || []).find(u => u.id === userId);
    const resolvedEmail = qEmail || (matchedUser && matchedUser.email ? matchedUser.email.toLowerCase() : '');

    let requirement = (db.requirements || []).find(r => r.userId === userId)
        || (resolvedEmail ? (db.requirements || []).find(r => r.data?.contact?.email && String(r.data.contact.email).trim().toLowerCase() === resolvedEmail) : null);
    if (!requirement) {
        return res.status(400).json({ message: 'No requirement found to submit' });
    }

    requirement.status = 'under review';
    requirement.updatedAt = Date.now();

    // Create client/service in db if they don't exist
    const user = db.users.find(u => u.id === userId);
    if (user) {
        let client = db.clients.find(c => c.email === user.email);
        if (!client) {
            client = {
                clientId: 'C-' + (1000 + db.clients.length + 1),
                name: (user.firstName + ' ' + user.lastName).trim(),
                email: user.email,
                phone: requirement.data?.contact?.phone || '',
                createdAt: Date.now()
            };
            db.clients.push(client);
        }

        const existingService = db.services.find(s => s.clientId === client.clientId && s.serviceId === requirement.id);
        if (!existingService) {
            const newService = {
                serviceId: requirement.id,
                clientId: client.clientId,
                serviceType: requirement.data?.companyType || 'Incorporation',
                status: 'In Progress',
                companyName: requirement.data?.names?.[0] || 'Unknown',
                assignedStaff: 'Sarah Lim',
                priority: 'Normal',
                kycStatus: 'Pending',
                docsStatus: { pending: 1, ok: 0 },
                date: new Date().toISOString().split('T')[0],
                timestamp: Date.now()
            };
            db.services.unshift(newService);
        } else {
            existingService.status = 'In Progress';
            existingService.companyName = requirement.data?.names?.[0] || existingService.companyName;
        }
    }

    if (!db.notifications) db.notifications = [];
    const subCompanyName = requirement.data?.companyName || requirement.data?.names?.[0] || 'Company Incorporation';
    const subName = matchedUser ? ([matchedUser.firstName, matchedUser.lastName].filter(Boolean).join(' ').trim() || matchedUser.email) : 'Client';
    const nowSubTs = Date.now();
    db.notifications.unshift({
        id: `notif-${nowSubTs}-${Math.random().toString(36).slice(2, 6)}-incorp-admin`,
        clientId: 'admin',
        targetRole: 'admin',
        title: `New Incorporation: ${subCompanyName}`,
        message: `${subName} submitted incorporation request (${requirement.id}).`,
        type: 'INCORPORATION_SUBMITTED',
        relatedId: requirement.id,
        link: `/admin/application-detail.html?id=${encodeURIComponent(requirement.id)}`,
        priority: 'Info',
        timestamp: nowSubTs,
        readBy: []
    });

    saveDb(db);

    const pTot = requirement.paymentTotalAmount ?? 0;
    const pOrig = (requirement.paymentOriginalAmount != null && Number(requirement.paymentOriginalAmount) > 0) ? requirement.paymentOriginalAmount : pTot;
    res.json({
        id: requirement.id,
        status: requirement.status,
        data: requirement.data,
        sectionStatuses: requirement.sectionStatuses,
        applicationId: requirement.id,
        applicationReferenceNo: requirement.applicationReferenceNo,
        paymentDecision: requirement.paymentDecision || 'NOT_SET',
        paymentStatus: requirement.paymentStatus || 'NOT_REQUIRED',
        acraFilingStatus: requirement.acraFilingStatus || 'PENDING_REVIEW',
        paymentCurrency: requirement.paymentCurrency || 'SGD',
        paymentOriginalAmount: pOrig,
        paymentDiscountType: requirement.paymentDiscountType || 'none',
        paymentDiscountValue: requirement.paymentDiscountValue ?? 0,
        paymentDiscountAmount: requirement.paymentDiscountAmount ?? 0,
        paymentDiscountLabel: requirement.paymentDiscountLabel || '',
        paymentTotalAmount: pTot,
        paymentAmount: requirement.paymentAmount ?? pTot,
        paymentItems: requirement.paymentItems || [],
        paymentInvoiceId: requirement.paymentInvoiceId || null,
        paymentNotes: requirement.paymentNotes || '',
        paymentDecidedAt: requirement.paymentDecidedAt || null,
        paymentPaidAt: requirement.paymentPaidAt || null
    });
});

// POST /api/requirements/public/submit → submit requirement as guest (and auto-create user/client)
app.post('/api/requirements/public/submit', (req, res) => {
    const db = getDb();
    const data = req.body || {};
    const contact = data.contact || {};
    const email = contact.email;
    let firstName = contact.firstName || '';
    let lastName = contact.lastName || '';

    if (!email || !email.trim()) {
        return res.status(400).json({ message: 'Contact email is required' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    let user = db.users.find(u => u.email.toLowerCase() === normalizedEmail);
    let rawPassword = '';

    if (user) {
        rawPassword = user.password || 'password123';
    } else {
        const randomNum = Math.floor(Math.random() * 9000) + 1000;
        rawPassword = 'Glob-' + randomNum;
        user = {
            id: 'usr-' + Date.now(),
            firstName: firstName,
            lastName: lastName,
            email: normalizedEmail,
            password: rawPassword,
            role: 'CLIENT'
        };
        db.users.push(user);

        // Auto-initialize KYC
        if (!db.kyc) db.kyc = [];
        db.kyc.push({
            id: 'KYC-' + Date.now(),
            clientId: user.id,
            name: (firstName + ' ' + lastName).trim(),
            idType: 'N/A',
            idNum: 'N/A',
            nation: 'N/A',
            status: 'pending',
            risk: 'Low',
            lastUpdated: Date.now(),
            auditLogs: ['KYC profile initialized on user registration.']
        });

        // Auto-initialize Compliance
        if (!db.compliance) db.compliance = [];
        db.compliance.push({
            id: 'COMP-' + Date.now(),
            clientId: user.id,
            name: (firstName + ' ' + lastName).trim(),
            type: 'AML Screening',
            status: 'pending',
            risk: 'Low',
            lastUpdated: Date.now(),
            auditLogs: ['AML compliance monitoring initialized on registration.']
        });
    }

    // Ensure client record exists
    if (!db.clients) db.clients = [];
    let client = db.clients.find(c => c.email === normalizedEmail);
    if (!client) {
        client = {
            clientId: 'C-' + (1000 + db.clients.length + 1),
            name: (firstName + ' ' + lastName).trim(),
            email: normalizedEmail,
            phone: contact.phone || '',
            createdAt: Date.now()
        };
        db.clients.push(client);
    }

    // Ensure requirement record exists
    if (!db.requirements) db.requirements = [];
    let requirement = db.requirements.find(r => r.userId === user.id);
    if (requirement) {
        requirement.data = data;
        requirement.status = 'under review';
        requirement.updatedAt = Date.now();
    } else {
        requirement = {
            id: 'SRV-' + Date.now().toString().slice(-6),
            userId: user.id,
            status: 'under review',
            data: data,
            sectionStatuses: {},
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        db.requirements.push(requirement);
    }

    // Ensure service record exists & stay synced with latest company name
    if (!db.services) db.services = [];
    let service = db.services.find(s => s.clientId === client.clientId && s.serviceId === requirement.id);
    const submittedCompanyName = data.companyName || data.names?.[0] || 'Unknown';
    if (!service) {
        service = {
            serviceId: requirement.id,
            clientId: client.clientId,
            serviceType: data.companyType || 'Incorporation',
            status: 'In Progress',
            companyName: submittedCompanyName,
            assignedStaff: 'Sarah Lim',
            priority: 'Normal',
            kycStatus: 'Pending',
            docsStatus: { pending: 1, ok: 0 },
            date: new Date().toISOString().split('T')[0],
            timestamp: Date.now()
        };
        db.services.unshift(service);
    } else {
        service.companyName = submittedCompanyName;
        service.timestamp = Date.now();
    }

    // Create notifications for client and admin
    if (!db.notifications) db.notifications = [];
    const nowTs = Date.now();
    db.notifications.unshift({
        id: `notif-${nowTs}-incorp-client`,
        clientId: user.id,
        clientEmail: normalizedEmail,
        title: `Application Received: ${submittedCompanyName}`,
        message: `Your incorporation request (${requirement.id}) is received. Complete your Onboarding Journey next.`,
        type: 'INCORPORATION_SUBMITTED',
        relatedId: requirement.id,
        link: '/client/portal.html?tab=onboarding',
        priority: 'Info',
        timestamp: nowTs,
        readBy: []
    });
    db.notifications.unshift({
        id: `notif-${nowTs}-incorp-admin`,
        clientId: 'admin',
        targetRole: 'admin',
        title: `New Incorporation: ${submittedCompanyName}`,
        message: `${(firstName + ' ' + lastName).trim() || normalizedEmail} submitted incorporation request (${requirement.id}).`,
        type: 'INCORPORATION_SUBMITTED',
        relatedId: requirement.id,
        link: '/admin/applications.html',
        priority: 'Info',
        timestamp: nowTs,
        readBy: []
    });

    if (!db.emailLogs) db.emailLogs = [];
    db.emailLogs.unshift({
        id: `EMAIL-${nowTs}`,
        recipient: normalizedEmail,
        clientName: (firstName + ' ' + lastName).trim() || normalizedEmail,
        subject: `Application Received - ${submittedCompanyName} (${requirement.id})`,
        emailType: 'APPLICATION_ACKNOWLEDGEMENT',
        applicationReferenceNo: requirement.id,
        status: 'MOCK_QUEUED',
        sentAt: new Date(nowTs).toISOString()
    });
    console.log(`[Mock Email Acknowledgement] To: ${normalizedEmail} | Company: ${submittedCompanyName} | Ref: ${requirement.id}`);

    saveDb(db);

    res.json({
        status: requirement.status,
        data: requirement.data,
        applicationId: requirement.id,
        email: email,
        password: rawPassword,
        firstName: firstName,
        lastName: lastName,
        clientId: user.id
    });
});

// GET /api/onboarding-config/published → get published onboarding steps configuration
app.get('/api/onboarding-config/published', (req, res) => {
    const journeyType = req.query.journeyType || 'LOCAL';
    if (journeyType === 'FOREIGNER') {
        res.json([
            {
                key: 'document_checklist',
                field: 'stepDocumentChecklist',
                title: 'Document Checklist',
                icon: 'clipboard-list',
                description: 'Please review the document checklist based on foreign incorporation selections before starting onboarding.',
                sortOrder: 0,
                status: 'PUBLISHED',
                manualFields: [],
                requiredDocs: []
            },
            {
                key: 'director_details',
                field: 'step2DirectorDetails',
                title: 'Director Details',
                icon: 'briefcase',
                description: 'Please verify director details and upload passport/NRIC copies.',
                sortOrder: 1,
                status: 'PUBLISHED',
                dynamicSection: true,
                dynamicCountKey: 'directorCount',
                manualFields: [
                    { key: 'fullName', label: 'Full Legal Name', type: 'text' },
                    { key: 'idNumber', label: 'NRIC / Passport / ID Number', type: 'text' },
                    { key: 'nationality', label: 'Nationality', type: 'nationality' },
                    { key: 'gender', label: 'Gender', type: 'select', options: ['Select', 'Male', 'Female', 'Other'] },
                    { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                    { key: 'email', label: 'Email', type: 'email' },
                    { key: 'mobile', label: 'Mobile Number', type: 'phone' },
                    { key: 'residentialAddress', label: 'Residential Address', type: 'text' },
                    { key: 'useDifferentAddress', label: 'I want to provide a different residential address', type: 'checkbox' },
                    { key: 'alternativeAddress', label: 'Alternative Residential Address', type: 'text', conditionalOn: 'useDifferentAddress', conditionalValue: 'true' },
                    { key: 'disqualificationAcknowledge', label: 'I confirm that I am not disqualified from acting as a director under the laws of Singapore.', type: 'checkbox', mandatory: true }
                ],
                requiredDocs: [
                    { type: 'nric', label: 'NRIC / Passport Copy' },
                    { type: 'address_proof', label: 'Utility Bill / Bank Statement' }
                ]
            },
            {
                key: 'share_capital',
                field: 'stepShareCapital',
                title: 'Share Capital Details',
                icon: 'coins',
                description: 'Configure corporate share capital structure and allocate shares to shareholders.',
                sortOrder: 2,
                status: 'PUBLISHED',
                manualFields: [],
                requiredDocs: []
            },
            {
                key: 'shareholder_details',
                field: 'stepShareholderDetails',
                title: 'Shareholder Details',
                icon: 'users',
                description: 'Collect tabular details for all company shareholders.',
                sortOrder: 3,
                status: 'PUBLISHED',
                manualFields: [],
                requiredDocs: []
            },
            {
                key: 'individual_shareholder',
                field: 'step3IndividualShareholder',
                title: 'Individual Shareholder Details',
                icon: 'user-check',
                description: 'Capture individual shareholder information. Ownership ≥ 25% will automatically trigger UBO and AML/KYC screening.',
                sortOrder: 4,
                status: 'PUBLISHED',
                dynamicSection: true,
                dynamicCountKey: 'individualShareholderCount',
                manualFields: [
                    { key: 'shareholderType', label: 'Shareholder Type', type: 'select', options: ['Select', 'Local', 'Foreigner'] },
                    { key: 'sameAsDirector', label: 'Is individual shareholder same as director?', type: 'checkbox' },
                    { key: 'fullName', label: 'Full Name', type: 'text' },
                    { key: 'idNumber', label: 'NRIC / ID Number', type: 'text' },
                    { key: 'nationality', label: 'Nationality', type: 'nationality' },
                    { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                    { key: 'email', label: 'Email', type: 'email' },
                    { key: 'mobile', label: 'Mobile Number', type: 'phone' },
                    { key: 'residentialAddress', label: 'Residential Address', type: 'text' },
                    { key: 'useDifferentAddress', label: 'I want to provide a different residential address', type: 'checkbox' },
                    { key: 'alternativeAddress', label: 'Alternative Residential Address', type: 'text', conditionalOn: 'useDifferentAddress', conditionalValue: 'true' },
                    { key: 'currency', label: 'Currency', type: 'select', options: ['Select', 'SGD', 'USD'] },
                    { key: 'shareClass', label: 'Share Class', type: 'select', options: ['Select', 'Ordinary', 'Preference'] },
                    { key: 'numberOfSharesPct', label: 'Number of Shares (%)', type: 'number' },
                    { key: 'shareCapitalAmountPct', label: 'Share Capital Amount (%)', type: 'number' },
                    { key: 'numberOfShares', label: 'Number of Shares', type: 'number', readonly: true },
                    { key: 'shareCapitalAmount', label: 'Share Capital Amount', type: 'number', readonly: true },
                    { key: 'ownershipPercentage', label: 'Ownership % (auto-calculated)', type: 'number', readonly: true },
                    { key: 'uboDeclaration', label: 'Is the Shareholder the Ultimate Beneficial Owner?', type: 'select', options: ['Select', 'No', 'Yes'] }
                ],
                requiredDocs: [
                    { type: 'nric', label: 'NRIC / Passport Copy' },
                    { type: 'address_proof', label: 'Address Proof' }
                ]
            },
            {
                key: 'corporate_shareholder',
                field: 'step4CorporateShareholder',
                title: 'Corporate Shareholder Details',
                icon: 'building-2',
                description: 'Upload Bizfile and supporting documents for corporate shareholders.',
                sortOrder: 5,
                status: 'PUBLISHED',
                dynamicSection: true,
                dynamicCountKey: 'corporateShareholderCount',
                manualFields: [
                    { key: 'companyName', label: 'Company Name', type: 'text' },
                    { key: 'uen', label: 'UEN / Reg Number', type: 'text' },
                    { key: 'dateOfIncorporation', label: 'Date of Incorporation', type: 'date' },
                    { key: 'registeredAddress', label: 'Registered Address', type: 'text' },
                    { key: 'countryOfIncorporation', label: 'Country of Incorporation', type: 'text' },
                    { key: 'currency', label: 'Currency', type: 'select', options: ['SGD', 'USD'] },
                    { key: 'shareClass', label: 'Share Class', type: 'select', options: ['Select', 'Ordinary', 'Preference'] },
                    { key: 'numberOfSharesPct', label: 'Number of Shares (%)', type: 'number' },
                    { key: 'shareCapitalAmountPct', label: 'Share Capital Amount (%)', type: 'number' },
                    { key: 'numberOfShares', label: 'Number of Shares', type: 'number', readonly: true },
                    { key: 'shareCapitalAmount', label: 'Share Capital Amount', type: 'number', readonly: true },
                    { key: 'ownershipPercentage', label: 'Ownership % (auto-calculated)', type: 'number', readonly: true },
                    { key: 'uboDeclaration', label: 'Is the Shareholder the Ultimate Beneficial Owner?', type: 'select', options: ['No', 'Yes'] }
                ],
                requiredDocs: [
                    { type: 'bizfile', label: 'Bizfile (ACRA)' },
                    { type: 'constitution', label: 'Constitution / Shareholding Structure' },
                    { type: 'cert_incorporation', label: 'Certificate of Incorporation', required: false },
                    { type: 'supporting_docs', label: 'Supporting Corporate Documents', required: false }
                ]
            },
            {
                key: 'ubo',
                field: 'step5UBO',
                title: 'Ultimate Beneficial Owner (UBO)',
                icon: 'key',
                description: 'Provide details and documents for Ultimate Beneficial Owners.',
                sortOrder: 6,
                status: 'PUBLISHED',
                manualFields: [
                    { key: 'fullName', label: 'Full Legal Name', type: 'text' },
                    { key: 'idNumber', label: 'NRIC / Passport Number', type: 'text' },
                    { key: 'nationality', label: 'Nationality', type: 'nationality' },
                    { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                    { key: 'residentialAddress', label: 'Residential Address', type: 'text' }
                ],
                requiredDocs: [
                    { type: 'ubo_nric', label: 'NRIC / Passport Copy' },
                    { type: 'ubo_address_proof', label: 'Address Proof' }
                ]
            },
            {
                key: 'corporate_rep',
                field: 'step6CorporateRep',
                title: 'Corporate Representative',
                icon: 'user-cog',
                description: 'Capture details and authorization documents for corporate representatives.',
                sortOrder: 7,
                status: 'PUBLISHED',
                dynamicSection: true,
                dynamicCountKey: 'corporateRepCount',
                manualFields: [
                    { key: 'fullName', label: 'Full Name', type: 'text' },
                    { key: 'idNumber', label: 'Passport / ID Number', type: 'text' },
                    { key: 'nationality', label: 'Nationality', type: 'nationality' },
                    { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                    { key: 'residentialAddress', label: 'Residential Address', type: 'text' },
                    { key: 'email', label: 'Email Address', type: 'email' },
                    { key: 'mobile', label: 'Mobile Number', type: 'phone' },
                    { key: 'corporateShareholderUen', label: 'Select Corporate Shareholder Representative For', type: 'select', options: ['Select'] }
                ],
                requiredDocs: [
                    { type: 'nric', label: 'Passport Copy' },
                    { type: 'address_proof', label: 'Address Proof' }
                ]
            },
            {
                key: 'rons',
                field: 'stepRons',
                title: 'Register of Nominee Shareholders (RONS)',
                icon: 'users-cog',
                description: 'Declare nominee shareholders and capture their details and required documents.',
                sortOrder: 8,
                status: 'PUBLISHED',
                manualFields: [],
                requiredDocs: []
            },
            {
                key: 'final_declaration',
                field: 'step7FinalDeclaration',
                title: 'Final Declaration & Consent',
                icon: 'file-signature',
                description: 'Please review all details and declare final consent before submitting your application.',
                sortOrder: 9,
                status: 'PUBLISHED',
                manualFields: [
                    { key: 'declarationAgreed', label: 'I confirm that all the details provided are true and accurate to the best of my knowledge.', type: 'checkbox' },
                    { key: 'consentAgreed', label: 'I consent to Globalisor conducting compliance, AML/KYC screening, and verification checks.', type: 'checkbox' },
                    { key: 'fye', label: 'Financial Year End (FYE)', type: 'date' }
                ],
                requiredDocs: []
            }
        ]);
        return;
    }

    res.json([
        {
            key: 'document_checklist',
            field: 'stepDocumentChecklist',
            title: 'Document Checklist',
            icon: 'clipboard-list',
            description: 'Please review the document checklist based on pre-registration selections before starting onboarding.',
            sortOrder: 0,
            status: 'PUBLISHED',
            manualFields: [],
            requiredDocs: []
        },
        {
            key: 'director_details',
            field: 'step2DirectorDetails',
            title: 'Director Details',
            icon: 'briefcase',
            description: 'Please upload NRIC/FIN and Address Proof, verify and confirm details.',
            sortOrder: 1,
            status: 'PUBLISHED',
            dynamicSection: true,
            dynamicCountKey: 'directorCount',
            manualFields: [
                { key: 'fullName', label: 'Full Legal Name', type: 'text' },
                { key: 'idNumber', label: 'NRIC / FIN', type: 'text' },
                { key: 'nationality', label: 'Nationality', type: 'nationality' },
                { key: 'gender', label: 'Gender', type: 'select', options: ['Select', 'Male', 'Female', 'Other'] },
                { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                { key: 'residentialAddress', label: 'Residential Address', type: 'text' },
                { key: 'email', label: 'Email', type: 'email' },
                { key: 'mobile', label: 'Mobile Number', type: 'phone' },
                { key: 'disqualificationAcknowledge', label: 'I confirm that I am not disqualified from acting as a director under the laws of Singapore.', type: 'checkbox', mandatory: true }
            ],
            requiredDocs: [
                { type: 'nric', label: 'NRIC / FIN' },
                { type: 'address_proof', label: 'Utility Bill / Bank Statement / Mobile Bill' }
            ]
        },
        {
            key: 'share_capital',
            field: 'stepShareCapital',
            title: 'Share Capital Details',
            icon: 'coins',
            description: 'Configure corporate share capital structure and allocate shares to shareholders.',
            sortOrder: 2,
            status: 'PUBLISHED',
            manualFields: [],
            requiredDocs: []
        },
        {
            key: 'shareholder_details',
            field: 'stepShareholderDetails',
            title: 'Shareholder Details',
            icon: 'users',
            description: 'Collect tabular details for all company shareholders.',
            sortOrder: 3,
            status: 'PUBLISHED',
            manualFields: [],
            requiredDocs: []
        },
        {
            key: 'individual_shareholder',
            field: 'step3IndividualShareholder',
            title: 'Individual Shareholder Details',
            icon: 'user-check',
            description: 'Capture individual shareholder information. Ownership ≥ 25% will automatically trigger UBO and AML/KYC screening.',
            sortOrder: 4,
            status: 'PUBLISHED',
            dynamicSection: true,
            dynamicCountKey: 'individualShareholderCount',
            manualFields: [
                { key: 'sameAsDirector', label: 'Is individual shareholder same as director?', type: 'checkbox' },
                { key: 'fullName', label: 'Full Name', type: 'text' },
                { key: 'idNumber', label: 'NRIC / FIN', type: 'text' },
                { key: 'nationality', label: 'Nationality', type: 'nationality' },
                { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                { key: 'residentialAddress', label: 'Residential Address', type: 'text' },
                { key: 'email', label: 'Email', type: 'email' },
                { key: 'mobile', label: 'Mobile Number', type: 'phone' },
                { key: 'totalShares', label: 'Total Number of Shares of the Company', type: 'number' },
                { key: 'totalShareCapital', label: 'Total Share Capital Amount of the Company', type: 'number' },
                { key: 'currency', label: 'Currency', type: 'select', options: ['Select', 'SGD', 'USD'] },
                { key: 'shareClass', label: 'Share Class', type: 'select', options: ['Select', 'Ordinary', 'Preference'] },
                { key: 'numberOfShares', label: 'Number of Shares', type: 'number' },
                { key: 'shareCapitalAmount', label: 'Share Capital Amount', type: 'number' },
                { key: 'ownershipPercentage', label: 'Ownership % (auto-calculated)', type: 'number', readonly: true },
                { key: 'uboDeclaration', label: 'UBO Declaration', type: 'select', options: ['Select', 'Yes', 'No'] }
            ],
            requiredDocs: [
                { type: 'nric', label: 'NRIC / FIN' },
                { type: 'address_proof', label: 'Utility Bill / Bank Statement / Mobile Bill' }
            ]
        },
        {
            key: 'corporate_shareholder',
            field: 'step4CorporateShareholder',
            title: 'Corporate Shareholder Details',
            icon: 'building',
            description: 'Capture corporate shareholder details, including UEN, corporate structure, and UBO declarations.',
            sortOrder: 5,
            status: 'PUBLISHED',
            dynamicSection: true,
            dynamicCountKey: 'corporateShareholderCount',
            manualFields: [
                { key: 'companyName', label: 'Company Name', type: 'text' },
                { key: 'uen', label: 'UEN / Registration Number', type: 'text' },
                { key: 'registeredAddress', label: 'Registered Address', type: 'text' },
                { key: 'countryOfIncorporation', label: 'Country of Incorporation', type: 'text' },
                { key: 'dateOfIncorporation', label: 'Date of Incorporation', type: 'date' },
                { key: 'totalShares', label: 'Total Number of Shares of the Company', type: 'number' },
                { key: 'totalShareCapital', label: 'Total Share Capital Amount of the Company', type: 'number' },
                { key: 'currency', label: 'Currency', type: 'select', options: ['Select', 'SGD', 'USD'] },
                { key: 'shareClass', label: 'Share Class', type: 'select', options: ['Select', 'Ordinary', 'Preference'] },
                { key: 'numberOfShares', label: 'Number of Shares', type: 'number' },
                { key: 'shareCapitalAmount', label: 'Share Capital Amount', type: 'number' },
                { key: 'ownershipPercentage', label: 'Ownership % (auto-calculated)', type: 'number', readonly: true },
                { key: 'uboDeclaration', label: 'UBO Declaration', type: 'select', options: ['Select', 'Yes', 'No'] }
            ],
            requiredDocs: [
                { type: 'bizfile', label: 'BizFile / Corporate Profile' },
                { type: 'constitution', label: 'Company Constitution' },
                { type: 'cert_incorporation', label: 'Certificate of Incorporation' },
                { type: 'supporting_docs', label: 'Supporting Documents' }
            ]
        },
        {
            key: 'ubo',
            field: 'step5UBO',
            title: 'Ultimate Beneficial Owner (UBO)',
            icon: 'key',
            description: 'Provide details and documents for Ultimate Beneficial Owners (individuals holding >= 25% ownership).',
            sortOrder: 6,
            status: 'PUBLISHED',
            manualFields: [
                { key: 'fullName', label: 'Full Legal Name', type: 'text' },
                { key: 'idNumber', label: 'NRIC / Passport Number', type: 'text' },
                { key: 'nationality', label: 'Nationality', type: 'nationality' },
                { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                { key: 'residentialAddress', label: 'Residential Address', type: 'text' }
            ],
            requiredDocs: [
                { type: 'ubo_nric', label: 'NRIC / Passport Copy' },
                { type: 'ubo_address_proof', label: 'Address Proof' }
            ]
        },
        {
            key: 'corporate_rep',
            field: 'step6CorporateRep',
            title: 'Corporate Representative',
            icon: 'user-tie',
            description: 'Capture details and authorization documents for the appointed corporate representative.',
            sortOrder: 7,
            status: 'PUBLISHED',
            manualFields: [
                { key: 'fullName', label: 'Full Name', type: 'text' },
                { key: 'idNumber', label: 'NRIC / Passport Number', type: 'text' },
                { key: 'nationality', label: 'Nationality', type: 'nationality' },
                { key: 'dateOfBirth', label: 'Date of Birth', type: 'date' },
                { key: 'residentialAddress', label: 'Residential Address', type: 'text' },
                { key: 'email', label: 'Email Address', type: 'email' },
                { key: 'mobile', label: 'Mobile Number', type: 'phone' },
                { key: 'corporateShareholderUen', label: 'Select Corporate Shareholder Representative For', type: 'select', options: ['Select'] }
            ],
            requiredDocs: [
                { type: 'nric', label: 'NRIC / Passport Copy' },
                { type: 'address_proof', label: 'Address Proof' },
                { type: 'auth_letter', label: 'Authorization Letter' }
            ]
        },
        {
            key: 'rons',
            field: 'stepRons',
            title: 'Register of Nominee Shareholders (RONS)',
            icon: 'users-cog',
            description: 'Declare nominee shareholders and capture their details and required documents.',
            sortOrder: 8,
            status: 'PUBLISHED',
            manualFields: [],
            requiredDocs: []
        },
        {
            key: 'final_declaration',
            field: 'step7FinalDeclaration',
            title: 'Final Declaration & Consent',
            icon: 'file-signature',
            description: 'Please review all details and declare final consent before submitting your application.',
            sortOrder: 9,
            status: 'PUBLISHED',
            manualFields: [
                { key: 'declarationAgreed', label: 'I confirm that all the details provided are true and accurate to the best of my knowledge.', type: 'checkbox' },
                { key: 'consentAgreed', label: 'I consent to Globalisor conducting compliance, AML/KYC screening, and verification checks.', type: 'checkbox' },
                { key: 'fye', label: 'Financial Year End (FYE)', type: 'date' }
            ]
        }
    ]);
});

const getMergedValue = (existing, existingKey, source, sourceKey) => {
    if (existing && existing[existingKey] !== undefined && existing[existingKey] !== null && String(existing[existingKey]).trim() !== '') {
        return existing[existingKey];
    }
    if (source && source[sourceKey] !== undefined && source[sourceKey] !== null) {
        return source[sourceKey];
    }
    return '';
};

const getMergedObject = (existing, existingKey, source, sourceKey, defaultVal) => {
    if (existing && existing[existingKey] !== undefined && existing[existingKey] !== null) {
        if (typeof existing[existingKey] === 'string' && String(existing[existingKey]).trim() === '') {
            // skip empty string fallback
        } else {
            return existing[existingKey];
        }
    }
    if (source && source[sourceKey] !== undefined && source[sourceKey] !== null) {
        return source[sourceKey];
    }
    return defaultVal;
};

// GET /api/onboarding/client/:clientId → get client onboarding progress and synchronize from pre-registration
app.get('/api/onboarding/client/:clientId', (req, res) => {
    const db = getDb();
    const { clientId } = req.params;

    let ob = db.onboarding.find(o => o.clientId === clientId);
    let isNew = false;
    if (!ob) {
        ob = {
            id: 'ob-' + Date.now(),
            clientId: clientId,
            clientEmail: '',
            clientName: '',
            portalActivated: false,
            status: 'in_progress',
            progressPercent: 0,
            stepDocumentChecklist: { key: 'document_checklist', title: 'Document Checklist', status: 'pending', data: {}, documents: [] },
            step2DirectorDetails: { key: 'director_details', title: 'Director Details', status: 'pending', data: { list: [] }, documents: [] },
            stepShareCapital: { key: 'share_capital', title: 'Share Capital Details', status: 'pending', data: { allocations: [], currencies: [] }, documents: [] },
            stepShareholderDetails: { key: 'shareholder_details', title: 'Shareholder Details', status: 'pending', data: {}, documents: [] },
            step3IndividualShareholder: { key: 'individual_shareholder', title: 'Individual Shareholder Details', status: 'pending', data: { list: [] }, documents: [] },
            step4CorporateShareholder: { key: 'corporate_shareholder', title: 'Corporate Shareholder Details', status: 'pending', data: { list: [] }, documents: [] },
            step5UBO: { key: 'ubo', title: 'Ultimate Beneficial Owner', status: 'pending', data: {}, documents: [] },
            step6CorporateRep: { key: 'corporate_rep', title: 'Corporate Representative', status: 'pending', data: {}, documents: [] },
            stepRons: { key: 'rons', title: 'Register of Nominee Shareholders (RONS)', status: 'pending', data: { hasNominee: 'No', nomineeList: [] }, documents: [] },
            step7FinalDeclaration: { key: 'final_declaration', title: 'Final Declaration & Consent', status: 'pending', data: {}, documents: [] },
            auditLogs: ['Onboarding initiated automatically at ' + new Date()],
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        const user = db.users.find(u => u.id === clientId);
        if (user) {
            ob.clientEmail = user.email;
            ob.clientName = (user.firstName + ' ' + user.lastName).trim();
        }
        db.onboarding.push(ob);
        isNew = true;
    }

    // Sync from latest matching requirement (by userId or email)
    const fallbackEmail = ob.clientEmail || (db.users || []).find(u => u.id === clientId)?.email || '';
    const requirement = (db.requirements || [])
        .filter(r => r.userId === clientId || (fallbackEmail && r.data?.contact?.email && String(r.data.contact.email).trim().toLowerCase() === String(fallbackEmail).trim().toLowerCase()))
        .sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0))[0];
    if (requirement) {
        const payKeys = [
            'paymentDecision', 'paymentStatus', 'acraFilingStatus', 'paymentCurrency',
            'paymentOriginalAmount', 'paymentDiscountType', 'paymentDiscountValue',
            'paymentDiscountAmount', 'paymentDiscountLabel', 'paymentTotalAmount',
            'paymentAmount', 'paymentItems', 'paymentInvoiceId', 'paymentNotes',
            'paymentDecidedBy', 'paymentDecidedAt', 'paymentPaidAt'
        ];
        if (requirement.paymentDecision && requirement.paymentDecision !== 'NOT_SET' && (!ob.paymentDecision || ob.paymentDecision === 'NOT_SET' || Number(requirement.paymentDecidedAt || 0) >= Number(ob.paymentDecidedAt || 0))) {
            payKeys.forEach(k => { if (requirement[k] !== undefined) ob[k] = requirement[k]; });
            if (ob.paymentTotalAmount != null && ob.paymentAmount == null) ob.paymentAmount = ob.paymentTotalAmount;
        }
    }
    if (requirement && requirement.data && !ob.dynamicSteps?.kyc_v2?.data) {
        const reqData = requirement.data;
        let changed = false;

        // --- Sync Directors ---
        const reqDirs = reqData.directors || [];
        const dirStep = ob.step2DirectorDetails;
        if (!dirStep.data) dirStep.data = { list: [] };
        if (!dirStep.data.list) dirStep.data.list = [];

        const newDirs = [];
        for (let i = 0; i < reqDirs.length; i++) {
            const existing = dirStep.data.list[i] || {};
            const rDir = reqDirs[i] || {};

            newDirs.push({
                fullName: getMergedValue(existing, 'fullName', rDir, 'name'),
                idNumber: getMergedValue(existing, 'idNumber', rDir, 'idNum'),
                nationality: getMergedValue(existing, 'nationality', rDir, 'nation'),
                dateOfBirth: getMergedValue(existing, 'dateOfBirth', rDir, 'dob'),
                residentialAddress: getMergedValue(existing, 'residentialAddress', rDir, 'addr'),
                email: getMergedValue(existing, 'email', rDir, 'email'),
                mobile: getMergedValue(existing, 'mobile', rDir, 'phone'),
                disqualificationAcknowledge: getMergedObject(existing, 'disqualificationAcknowledge', rDir, 'disqualificationAcknowledge', false)
            });
        }
        if (newDirs.length === 0) newDirs.push({});
        if (JSON.stringify(dirStep.data.list) !== JSON.stringify(newDirs)) {
            dirStep.data.list = newDirs;
            changed = true;
        }

        // --- Sync Shareholders ---
        const reqShs = reqData.shareholders || [];
        const reqInds = reqShs.filter(s => s.type === 'individual');
        const reqCorps = reqShs.filter(s => s.type === 'corporate');

        // Sync Individual Shareholders
        const indStep = ob.step3IndividualShareholder;
        if (!indStep.data) indStep.data = { list: [] };
        if (!indStep.data.list) indStep.data.list = [];

        const newInds = [];
        for (let i = 0; i < reqInds.length; i++) {
            const existing = indStep.data.list[i] || {};
            const rInd = reqInds[i] || {};

            newInds.push({
                sameAsDirector: getMergedObject(existing, 'sameAsDirector', rInd, 'sameAsDirector', false),
                selectedDirectorIdx: getMergedValue(existing, 'selectedDirectorIdx', rInd, 'selectedDirectorIdx'),
                fullName: getMergedValue(existing, 'fullName', rInd, 'name'),
                idNumber: getMergedValue(existing, 'idNumber', rInd, 'idNum'),
                nationality: getMergedValue(existing, 'nationality', rInd, 'nation'),
                dateOfBirth: getMergedValue(existing, 'dateOfBirth', rInd, 'dob'),
                residentialAddress: getMergedValue(existing, 'residentialAddress', rInd, 'addr'),
                email: getMergedValue(existing, 'email', rInd, 'email'),
                mobile: getMergedValue(existing, 'mobile', rInd, 'phone'),
                totalShares: getMergedValue(existing, 'totalShares', rInd, 'totalShares'),
                totalShareCapital: getMergedValue(existing, 'totalShareCapital', rInd, 'totalShareCapital'),
                currency: getMergedValue(existing, 'currency', rInd, 'currency') || 'Select',
                shareClass: getMergedValue(existing, 'shareClass', rInd, 'shareClass') || 'Select',
                numberOfShares: getMergedValue(existing, 'numberOfShares', rInd, 'shares'),
                shareCapitalAmount: getMergedValue(existing, 'shareCapitalAmount', rInd, 'percent'),
                numberOfSharesPct: getMergedValue(existing, 'numberOfSharesPct', rInd, 'numberOfSharesPct'),
                shareCapitalAmountPct: getMergedValue(existing, 'shareCapitalAmountPct', rInd, 'shareCapitalAmountPct'),
                ownershipPercentage: getMergedValue(existing, 'ownershipPercentage', rInd, 'ownershipPercentage'),
                uboDeclaration: getMergedValue(existing, 'uboDeclaration', rInd, 'uboDeclaration') || 'Select'
            });
        }
        if (newInds.length === 0) newInds.push({});
        if (JSON.stringify(indStep.data.list) !== JSON.stringify(newInds)) {
            indStep.data.list = newInds;
            changed = true;
        }

        // Sync Corporate Shareholders
        const corpStep = ob.step4CorporateShareholder;
        if (!corpStep.data) corpStep.data = { list: [] };
        if (!corpStep.data.list) corpStep.data.list = [];

        const newCorps = [];
        for (let i = 0; i < reqCorps.length; i++) {
            const existing = corpStep.data.list[i] || {};
            const rCorp = reqCorps[i] || {};

            newCorps.push({
                companyName: getMergedValue(existing, 'companyName', rCorp, 'name'),
                uen: getMergedValue(existing, 'uen', rCorp, 'regNum'),
                registeredAddress: getMergedValue(existing, 'registeredAddress', rCorp, 'addr'),
                countryOfIncorporation: getMergedValue(existing, 'countryOfIncorporation', rCorp, 'regPlace'),
                dateOfIncorporation: getMergedValue(existing, 'dateOfIncorporation', rCorp, 'regDate'),
                totalShares: getMergedValue(existing, 'totalShares', rCorp, 'totalShares'),
                totalShareCapital: getMergedValue(existing, 'totalShareCapital', rCorp, 'totalShareCapital'),
                currency: getMergedValue(existing, 'currency', rCorp, 'currency') || 'Select',
                shareClass: getMergedValue(existing, 'shareClass', rCorp, 'shareClass') || 'Select',
                numberOfShares: getMergedValue(existing, 'numberOfShares', rCorp, 'shares'),
                shareCapitalAmount: getMergedValue(existing, 'shareCapitalAmount', rCorp, 'percent'),
                numberOfSharesPct: getMergedValue(existing, 'numberOfSharesPct', rCorp, 'numberOfSharesPct'),
                shareCapitalAmountPct: getMergedValue(existing, 'shareCapitalAmountPct', rCorp, 'shareCapitalAmountPct'),
                ownershipPercentage: getMergedValue(existing, 'ownershipPercentage', rCorp, 'ownershipPercentage'),
                uboDeclaration: getMergedValue(existing, 'uboDeclaration', rCorp, 'uboDeclaration') || 'No'
            });
        }
        if (newCorps.length === 0) newCorps.push({});
        if (JSON.stringify(corpStep.data.list) !== JSON.stringify(newCorps)) {
            corpStep.data.list = newCorps;
            changed = true;
        }

        if (changed || isNew) {
            ob.updatedAt = Date.now();
            saveDb(db);
        }
    } else if (isNew) {
        saveDb(db);
    }

    res.json(ob);
});

// GET /api/onboarding/client/:clientId/status → get brief portal activation status
app.get('/api/onboarding/client/:clientId/status', (req, res) => {
    const db = getDb();
    const { clientId } = req.params;
    const ob = db.onboarding.find(o => o.clientId === clientId);
    if (ob) {
        res.json({
            portalActivated: ob.portalActivated,
            status: ob.status,
            progressPercent: ob.progressPercent,
            onboardingId: ob.id
        });
    } else {
        res.json({
            portalActivated: false,
            status: 'not_started',
            progressPercent: 0
        });
    }
});

// POST /api/onboarding/client/:clientId → create/update onboarding
app.post('/api/onboarding/client/:clientId', (req, res) => {
    const db = getDb();
    const { clientId } = req.params;
    const payload = req.body || {};

    let ob = db.onboarding.find(o => o.clientId === clientId);
    if (!ob) {
        ob = {
            id: 'ob-' + Date.now(),
            clientId: clientId,
            clientEmail: payload.clientEmail || '',
            clientName: payload.clientName || '',
            portalActivated: false,
            status: 'in_progress',
            progressPercent: 0,
            stepDocumentChecklist: { key: 'document_checklist', title: 'Document Checklist', status: 'pending', data: {}, documents: [] },
            step2DirectorDetails: { key: 'director_details', title: 'Director Details', status: 'pending', data: { list: [] }, documents: [] },
            stepShareCapital: { key: 'share_capital', title: 'Share Capital Details', status: 'pending', data: { allocations: [], currencies: [] }, documents: [] },
            stepShareholderDetails: { key: 'shareholder_details', title: 'Shareholder Details', status: 'pending', data: {}, documents: [] },
            step3IndividualShareholder: { key: 'individual_shareholder', title: 'Individual Shareholder Details', status: 'pending', data: { list: [] }, documents: [] },
            step4CorporateShareholder: { key: 'corporate_shareholder', title: 'Corporate Shareholder Details', status: 'pending', data: { list: [] }, documents: [] },
            step5UBO: { key: 'ubo', title: 'Ultimate Beneficial Owner', status: 'pending', data: {}, documents: [] },
            step6CorporateRep: { key: 'corporate_rep', title: 'Corporate Representative', status: 'pending', data: {}, documents: [] },
            stepRons: { key: 'rons', title: 'Register of Nominee Shareholders (RONS)', status: 'pending', data: { hasNominee: 'No', nomineeList: [] }, documents: [] },
            step7FinalDeclaration: { key: 'final_declaration', title: 'Final Declaration & Consent', status: 'pending', data: {}, documents: [] },
            auditLogs: ['Onboarding record created.'],
            createdAt: Date.now(),
            updatedAt: Date.now()
        };
        db.onboarding.push(ob);
    } else {
        if (payload.clientEmail) ob.clientEmail = payload.clientEmail;
        if (payload.clientName) ob.clientName = payload.clientName;
        ob.updatedAt = Date.now();
    }
    saveDb(db);
    res.json(ob);
});

// Helper for step retrieval in mock server
const getMockStep = (ob, stepKey) => {
    if (stepKey === 'rons' && !ob.stepRons) {
        ob.stepRons = { key: 'rons', title: 'Register of Nominee Shareholders (RONS)', status: 'pending', data: { hasNominee: 'No', nomineeList: [] }, documents: [] };
    }
    switch (stepKey) {
        case 'document_checklist': return ob.stepDocumentChecklist;
        case 'director_details': return ob.step2DirectorDetails;
        case 'share_capital': return ob.stepShareCapital;
        case 'shareholder_details':
            if (!ob.stepShareholderDetails) ob.stepShareholderDetails = { key: 'shareholder_details', title: 'Shareholder Details', status: 'pending', data: {}, documents: [] };
            return ob.stepShareholderDetails;
        case 'individual_shareholder': return ob.step3IndividualShareholder;
        case 'corporate_shareholder': return ob.step4CorporateShareholder;
        case 'ubo': return ob.step5UBO;
        case 'corporate_rep': return ob.step6CorporateRep;
        case 'rons': return ob.stepRons;
        case 'final_declaration': return ob.step7FinalDeclaration;
        case 'kyc_v2':
            if (!ob.dynamicSteps) ob.dynamicSteps = {};
            if (!ob.dynamicSteps.kyc_v2) ob.dynamicSteps.kyc_v2 = { key: 'kyc_v2', title: 'KYC V2', status: 'pending', data: {}, documents: [] };
            return ob.dynamicSteps.kyc_v2;
        default: return null;
    }
};

// Helper for progress calculation in mock server
const calculateMockProgress = (ob) => {
    const statuses = [
        ob.stepDocumentChecklist?.status || 'pending',
        ob.step2DirectorDetails?.status || 'pending',
        ob.stepShareCapital?.status || 'pending',
        ob.stepShareholderDetails?.status || 'pending',
        ob.step3IndividualShareholder?.status || 'pending',
        ob.step4CorporateShareholder?.status || 'pending',
        ob.step5UBO?.status || 'pending',
        ob.step6CorporateRep?.status || 'pending',
        ob.stepRons?.status || 'pending',
        ob.step7FinalDeclaration?.status || 'pending'
    ];
    const approved = statuses.filter(s => s === 'approved').length;
    const submitted = statuses.filter(s => s === 'submitted' || s === 'under_review').length;
    return Math.floor(((approved * 100) + (submitted * 50)) / statuses.length);
};

// GET /api/onboarding → get all onboarding records for admin/staff review
app.get('/api/onboarding', (req, res) => {
    const db = getDb();
    if (!db.onboarding) db.onboarding = [];
    
    let updated = false;
    (db.clients || []).forEach(client => {
        let ob = db.onboarding.find(o => o.clientId === client.clientId);
        if (!ob) {
            ob = {
                id: 'ob-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5),
                clientId: client.clientId,
                clientEmail: client.email || '',
                clientName: client.name || '',
                portalActivated: false,
                status: 'in_progress',
                progressPercent: 0,
                stepDocumentChecklist: { key: 'document_checklist', title: 'Document Checklist', status: 'pending', data: {}, documents: [] },
                step2DirectorDetails: { key: 'director_details', title: 'Director Details', status: 'pending', data: { list: [] }, documents: [] },
                stepShareCapital: { key: 'share_capital', title: 'Share Capital Details', status: 'pending', data: { allocations: [], currencies: [] }, documents: [] },
                stepShareholderDetails: { key: 'shareholder_details', title: 'Shareholder Details', status: 'pending', data: {}, documents: [] },
                step3IndividualShareholder: { key: 'individual_shareholder', title: 'Individual Shareholder Details', status: 'pending', data: { list: [] }, documents: [] },
                step4CorporateShareholder: { key: 'corporate_shareholder', title: 'Corporate Shareholder Details', status: 'pending', data: { list: [] }, documents: [] },
                step5UBO: { key: 'ubo', title: 'Ultimate Beneficial Owner', status: 'pending', data: {}, documents: [] },
                step6CorporateRep: { key: 'corporate_rep', title: 'Corporate Representative', status: 'pending', data: {}, documents: [] },
                stepRons: { key: 'rons', title: 'Register of Nominee Shareholders (RONS)', status: 'pending', data: { hasNominee: 'No', nomineeList: [] }, documents: [] },
                step7FinalDeclaration: { key: 'final_declaration', title: 'Final Declaration & Consent', status: 'pending', data: {}, documents: [] },
                auditLogs: ['Onboarding initiated automatically at ' + new Date()],
                createdAt: Date.now(),
                updatedAt: Date.now()
            };
            db.onboarding.push(ob);
            updated = true;
        } else {
            if (!ob.clientName && client.name) { ob.clientName = client.name; updated = true; }
            if (!ob.clientEmail && client.email) { ob.clientEmail = client.email; updated = true; }
        }
    });
    if (updated) {
        saveDb(db);
    }
    res.json(db.onboarding);
});

// PATCH /api/onboarding/:id/step/:stepKey → update onboarding step details/status
app.patch('/api/onboarding/:id/step/:stepKey', (req, res) => {
    const db = getDb();
    const { id, stepKey } = req.params;
    const payload = req.body || {};

    const ob = db.onboarding.find(o => o.id === id);
    if (!ob) return res.status(404).json({ message: 'Onboarding record not found' });

    const step = getMockStep(ob, stepKey);
    if (!step) return res.status(400).json({ message: 'Unknown step key: ' + stepKey });

    if (payload.data) {
        step.data = { ...step.data, ...payload.data };
    }
    if (payload.status) {
        step.status = payload.status;
    }
    if (payload.documents) {
        step.documents = payload.documents;
    }

    if (stepKey === 'kyc_v2' && payload.data) {
        syncKycStateToDb(db, ob, payload.data, { status: payload.status });
    }

    ob.progressPercent = (stepKey === 'kyc_v2' && typeof payload.data?.progressPercent === 'number')
        ? payload.data.progressPercent
        : calculateMockProgress(ob);
    ob.updatedAt = Date.now();

    if (payload.status === 'submitted' && stepKey !== 'kyc_v2') {
        if (!db.notifications) db.notifications = [];
        const tsStep = Date.now();
        db.notifications.unshift({
            id: `notif-${tsStep}-${Math.random().toString(36).slice(2, 6)}-step`,
            clientId: 'admin',
            targetRole: 'admin',
            title: `Onboarding Step Submitted: ${step.title}`,
            message: `${ob.clientName || ob.clientEmail || 'Client'} submitted ${step.title}.`,
            type: 'ONBOARDING_UPDATED',
            relatedId: ob.id,
            link: '/admin/onboarding.html',
            priority: 'Info',
            timestamp: tsStep,
            readBy: []
        });
    }

    saveDb(db);
    res.json(ob);
});

// POST /api/requirements/public/:id/kyc-submit → persist KYC & Onboarding updates onto Requirement + notify admin
app.post('/api/requirements/public/:id/kyc-submit', (req, res) => {
    const db = getDb();
    const rawId = String(req.params.id || '').trim();
    const srvId = rawId.replace(/^APP-/, 'SRV-');
    const body = req.body || {};
    const reqEmail = String(body?.contact?.email || '').trim().toLowerCase();
    const reqDoc = (db.requirements || []).filter(r =>
        r.id === rawId || r.id === srvId || r.applicationReferenceNo === rawId || r.userId === rawId ||
        (reqEmail && r.data?.contact?.email && String(r.data.contact.email).trim().toLowerCase() === reqEmail)
    ).sort((a, b) => Number(b.updatedAt || b.createdAt || 0) - Number(a.updatedAt || a.createdAt || 0))[0];
    if (!reqDoc) return res.status(404).json({ error: 'Application not found' });

    const ob = (db.onboarding || []).find(o =>
        (reqDoc.userId && o.clientId === reqDoc.userId) ||
        (reqDoc.data?.contact?.email && o.clientEmail && String(o.clientEmail).trim().toLowerCase() === String(reqDoc.data.contact.email).trim().toLowerCase())
    );
    syncKycStateToDb(db, ob, body, { requirementId: reqDoc.id, status: body.kycSubmittedAt ? 'submitted' : undefined });
    saveDb(db);
    res.json({
        success: true,
        applicationId: reqDoc.id,
        applicationReferenceNo: reqDoc.applicationReferenceNo || reqDoc.id
    });
});

// PATCH /api/onboarding/:id/step/:stepKey/review → admin/staff review of onboarding steps
app.patch('/api/onboarding/:id/step/:stepKey/review', (req, res) => {
    const db = getDb();
    const { id, stepKey } = req.params;
    const payload = req.body || {};

    const ob = db.onboarding.find(o => o.id === id);
    if (!ob) return res.status(404).json({ message: 'Onboarding record not found' });

    const step = getMockStep(ob, stepKey);
    if (!step) return res.status(400).json({ message: 'Unknown step key: ' + stepKey });

    if (payload.status) {
        step.status = payload.status;
    }
    step.reviewNotes = payload.notes || '';
    step.reviewedBy = payload.reviewedBy || 'Admin';
    step.reviewedAt = Date.now();

    ob.progressPercent = calculateMockProgress(ob);
    ob.updatedAt = Date.now();

    saveDb(db);
    res.json(ob);
});

// POST /api/onboarding/:id/submit → submit full onboarding journey, sync to Requirements, & notify client + admin
app.post('/api/onboarding/:id/submit', (req, res) => {
    const db = getDb();
    const { id } = req.params;
    const body = req.body || {};
    const ob = (db.onboarding || []).find(o => o.id === id);
    if (!ob) return res.status(404).json({ message: 'Onboarding record not found' });

    ob.status = 'submitted';
    ob.progressPercent = 100;
    ob.updatedAt = Date.now();
    if (!Array.isArray(ob.auditLogs)) ob.auditLogs = [];
    ob.auditLogs.push('Onboarding journey submitted at ' + new Date());

    const reqData = body.requirements || {};
    const kycData = body.kycFormData || {};
    syncKycStateToDb(db, ob, kycData, { status: 'submitted', requirementId: reqData.applicationReferenceNo || reqData.id });

    const companyName = reqData.companyName || (Array.isArray(reqData.names) && reqData.names[0]) || ob.clientName || 'Company';
    const refNo = kycData.kycSubmissionRef || ('APP-' + ob.id.slice(-6).toUpperCase());

    if (!db.notifications) db.notifications = [];
    const nowTs = Date.now();
    db.notifications.unshift({
        id: `notif-${nowTs}-sub-client`,
        clientId: ob.clientId,
        clientEmail: ob.clientEmail || '',
        title: `Onboarding Submitted: ${companyName}`,
        message: `Your KYC & Onboarding submission (${refNo}) has been received for compliance review.`,
        type: 'ONBOARDING_SUBMITTED',
        relatedId: ob.id,
        link: '/client/portal.html?tab=onboarding',
        priority: 'Info',
        timestamp: nowTs,
        readBy: []
    });
    db.notifications.unshift({
        id: `notif-${nowTs}-sub-admin`,
        clientId: 'admin',
        targetRole: 'admin',
        title: `Onboarding Submitted: ${companyName}`,
        message: `${ob.clientName || ob.clientEmail || 'Client'} submitted Onboarding & KYC (${refNo}) for review.`,
        type: 'ONBOARDING_SUBMITTED',
        relatedId: ob.id,
        link: '/admin/onboarding.html',
        priority: 'Info',
        timestamp: nowTs,
        readBy: []
    });

    saveDb(db);
    res.json({ success: true, emailDispatched: true, onboarding: ob });
});

// POST /api/onboarding/:id/activate → admin/staff portal activation
app.post('/api/onboarding/:id/activate', (req, res) => {
    const db = getDb();
    const { id } = req.params;
    const payload = req.body || {};

    const ob = db.onboarding.find(o => o.id === id);
    if (!ob) return res.status(404).json({ message: 'Onboarding record not found' });

    ob.portalActivated = true;
    ob.status = 'approved';
    ob.progressPercent = 100;
    ob.activatedBy = payload.activatedBy || 'Admin';
    ob.activatedAt = Date.now();
    ob.updatedAt = Date.now();

    if (!ob.auditLogs) ob.auditLogs = [];
    ob.auditLogs.push(`Client portal activated by ${ob.activatedBy} at ${new Date()}`);

    // Activate user if present
    if (db.users) {
        const user = db.users.find(u => u.id === ob.clientId || u.email === ob.clientEmail);
        if (user) {
            user.status = 'ACTIVE';
            console.log(`[EMAIL DISPATCH] Dispatched welcome email with portal link and credentials to: ${user.email} (Password: ${user.plainPassword || 'password123'})`);
        }
    }

    saveDb(db);
    res.json(ob);
});

// POST /api/onboarding/ocr-extract → simulate OCR extraction
app.post('/api/onboarding/ocr-extract', (req, res) => {
    const { type } = req.body || {};
    const extracted = {};
    if (type === 'nric' || type === 'fin') {
        const randomId = 1000000 + Math.floor(Math.random() * 9000000);
        Object.assign(extracted, {
            fullName: `MOCK NAME ${randomId}`,
            idNumber: `S${randomId}G`,
            nationality: "SINGAPOREAN",
            gender: "Male",
            dateOfBirth: "1980-01-01",
            residentialAddress: "BLK 123 Ang Mo Kio Ave 4 #05-67, Singapore 560123",
            email: "",
            mobile: ""
        });
    } else if (type === 'bizfile') {
        Object.assign(extracted, {
            companyName: "GRAAS PTE. LTD.",
            uen: "201538449N",
            dateOfIncorporation: "2015-10-22",
            registeredAddress: "8 CRAIG ROAD, #02-01, SINGAPORE 089668",
            principalActivity: "DEVELOPMENT OF SOFTWARE AND APPLICATIONS (EXCEPT GAMES AND CYBERSECURITY) (62011)",
            countryOfIncorporation: "Singapore",
            companyType: "PRIVATE COMPANY LIMITED BY SHARES",
            companyStatus: "LIVE COMPANY",
            formerName: "SELLINALL PTE. LTD.",
            dateOfChangeOfName: "2023-03-07",
            secondaryActivity: "WHOLESALE OF COMPUTER SOFTWARE (EXCEPT GAMES AND CYBERSECURITY SOFTWARE) (46512)",
            auditFirm: "GRANT THORNTON AUDIT LLP",
            numberOfShares: 1998815,
            shareCapitalAmount: 8297985.82,
            totalShares: 1998815,
            totalShareCapital: 8297985.82,
            fye: "31 DEC",
            currency: "SGD"
        });
    } else if (type === 'ubo_nric') {
        const randomId = 1000000 + Math.floor(Math.random() * 9000000);
        Object.assign(extracted, {
            uboName: `MOCK UBO ${randomId}`,
            uboIdNumber: `S${randomId}F`
        });
    } else if (type === 'ubo_address_proof') {
        Object.assign(extracted, {
            uboAddress: "12 MARINA BOULEVARD, #30-02, MBFC TOWER 3, SINGAPORE 018982",
            email: "client.representative@graas.ai",
            mobile: "+65 8765 4321"
        });
    }
    extracted.confidence = 0.94;
    extracted.extractedAt = Date.now();
    res.json(extracted);
});

app.post('/api/ocr/save', (req, res) => {
    const db = getDb();
    if (!db.ocrResults) db.ocrResults = [];
    const item = req.body || {};
    item.id = item.id || 'ocr-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
    item.createdAt = item.createdAt || Date.now();
    db.ocrResults.push(item);
    saveDb(db);
    res.json(item);
});

app.get('/api/ocr/all', (req, res) => {
    const db = getDb();
    res.json(db.ocrResults || []);
});

app.post('/api/ocr/:id/confirm', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    const item = (db.ocrResults || []).find(r => r.id === id);
    if (item) {
        item.reviewedByClient = true;
        item.status = 'COMPLETE';
        saveDb(db);
        res.json({ success: true, item });
    } else {
        res.status(404).json({ message: 'OCR result not found' });
    }
});

app.get('/api/requirements/all-drafts', (req, res) => {
    const db = getDb();
    res.json(db.requirements || []);
});

app.post('/api/ocr/save-corrected', (req, res) => {
    const db = getDb();
    const { id, fieldPath, userId, correctedFields } = req.body || {};
    
    // 1. Update OCR record
    const ocrItem = (db.ocrResults || []).find(r => r.id === id);
    if (ocrItem) {
        ocrItem.extractedFields = { ...ocrItem.extractedFields, ...correctedFields };
        ocrItem.status = 'COMPLETE';
        ocrItem.reviewedByClient = true;
    }
    
    // 2. Update Onboarding step if exist
    const onboardingItem = (db.onboarding || []).find(o => o.clientId === userId || o.id === userId || o.clientEmail === userId);
    if (onboardingItem) {
        const parts = fieldPath.split('.');
        let current = onboardingItem;
        for (let i = 0; i < parts.length - 1; i++) {
            if (current[parts[i]]) {
                current = current[parts[i]];
            }
        }
        const lastPart = parts[parts.length - 1];
        if (current && current[lastPart]) {
            Object.entries(correctedFields).forEach(([k, v]) => {
                current[lastPart][k] = v.value;
            });
            const stepKey = fieldPath.includes('step2DirectorDetails') ? 'director_details' : 
                            fieldPath.includes('step3IndividualShareholder') ? 'individual_shareholder' :
                            fieldPath.includes('step4CorporateShareholder') ? 'corporate_shareholder' :
                            fieldPath.includes('step6CorporateRep') ? 'corporate_rep' : '';
            if (stepKey) {
                const s = getMockStep(onboardingItem, stepKey);
                if (s) s.status = 'approved';
            }
        }
    }
    
    // 3. Update Pre-Reg requirements if exist
    const reqDraft = (db.requirements || []).find(r => r.userId === userId);
    if (reqDraft && reqDraft.data) {
        const parts = fieldPath.split('.');
        let current = reqDraft.data;
        for (let i = 0; i < parts.length - 1; i++) {
            if (current[parts[i]]) {
                current = current[parts[i]];
            }
        }
        const lastPart = parts[parts.length - 1];
        if (current && current[lastPart]) {
            Object.entries(correctedFields).forEach(([k, v]) => {
                current[lastPart][k] = v.value;
            });
        }
    }
    
    saveDb(db);
});

app.delete('/api/requirements', (req, res) => {
    const db = getDb();
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const token = authHeader.split(' ')[1];
    const parts = token.split('-');
    let userId = parts[parts.length - 1];
    if (parts.length >= 2 && parts[parts.length - 2] === 'usr') {
        userId = 'usr-' + userId;
    }

    const initialLength = (db.requirements || []).length;
    if (db.requirements) {
        db.requirements = db.requirements.filter(r => r.userId !== userId);
    }

    if ((db.requirements || []).length !== initialLength) {
        saveDb(db);
        res.json({ message: 'Requirement deleted successfully' });
    } else {
        res.status(404).json({ message: 'Requirement not found' });
    }
});

app.listen(port, () => {
    console.log(`Backend API running on http://localhost:${port}`);
});

// --- STAFF STICKY NOTES ENDPOINTS ---
app.get('/api/staff/sticky-notes', (req, res) => {
    const db = getDb();
    const email = req.query.email || '';
    if (!db.staffStickyNotes) db.staffStickyNotes = {};
    res.json({
        email: email,
        stickyNotesJson: db.staffStickyNotes[email.toLowerCase()] || null
    });
});

app.post('/api/staff/sticky-notes', (req, res) => {
    const db = getDb();
    const { email, stickyNotesJson } = req.body;
    if (!db.staffStickyNotes) db.staffStickyNotes = {};
    if (email) {
        db.staffStickyNotes[email.toLowerCase()] = stickyNotesJson;
        saveDb(db);
    }
    res.json({ success: true, message: 'Sticky notes saved' });
});

// --- MESSAGING ENDPOINTS ---
app.get('/api/messages', (req, res) => {
    const db = getDb();
    const { clientId } = req.query;
    let filtered = db.messages || [];
    if (clientId) {
        filtered = filtered.filter(m => m.clientId === clientId);
    }
    res.json(filtered);
});

app.post('/api/messages', (req, res) => {
    const db = getDb();
    const newMessage = {
        id: 'msg-' + Date.now(),
        isRead: false,
        ...req.body,
        timestamp: Date.now()
    };
    if (!db.messages) db.messages = [];
    db.messages.push(newMessage);
    saveDb(db);
    res.status(201).json(newMessage);
});

app.patch('/api/messages/:id', (req, res) => {
    const db = getDb();
    const { id } = req.params;
    const index = db.messages ? db.messages.findIndex(m => m.id === id) : -1;
    if (index !== -1) {
        db.messages[index] = { ...db.messages[index], ...req.body };
        saveDb(db);
        res.json(db.messages[index]);
    } else {
        res.status(404).json({ error: 'Message not found' });
    }
});

app.post('/api/messages/read-all', (req, res) => {
    const db = getDb();
    const { clientId, senderRole, userId } = req.query;
    
    if (!clientId) {
        return res.status(400).json({ error: 'clientId is required' });
    }
    
    let changed = false;
    if (db.messages && Array.isArray(db.messages)) {
        db.messages.forEach(m => {
            if (m.clientId === clientId) {
                if (userId) {
                    if (m.senderId !== userId && !m.isRead) {
                        m.isRead = true;
                        changed = true;
                    }
                } else if (senderRole) {
                    if (senderRole === 'client') {
                        if ((m.senderRole === 'admin' || m.senderRole === 'staff') && !m.isRead) {
                            m.isRead = true;
                            changed = true;
                        }
                    } else {
                        if (m.senderRole === 'client' && !m.isRead) {
                            m.isRead = true;
                            changed = true;
                        }
                    }
                } else {
                    if (!m.isRead) {
                        m.isRead = true;
                        changed = true;
                    }
                }
            }
        });
    }
    
    if (changed) {
        saveDb(db);
    }
    
    res.json({ success: true, changed });
});

// GET /api/messages/conversations - For Admin/Staff to see list of chats
app.get('/api/messages/conversations', (req, res) => {
    const db = getDb();
    const messages = db.messages || [];
    const conversations = {};
    
    messages.forEach(m => {
        if (!conversations[m.clientId] || m.timestamp > conversations[m.clientId].lastMessageTime) {
            const client = db.clients.find(c => c.clientId === m.clientId);
            const clientMsgs = messages.filter(msg => msg.clientId === m.clientId);
            const unreadCount = clientMsgs.filter(msg => msg.senderRole === 'client' && !msg.isRead).length;
            
            conversations[m.clientId] = {
                clientId: m.clientId,
                clientName: client ? client.name : 'Unknown',
                lastMessage: m.text,
                lastMessageTime: m.timestamp,
                unreadCount: unreadCount
            };
        }
    });
    
    res.json(Object.values(conversations).sort((a, b) => b.lastMessageTime - a.lastMessageTime));
});

// --- COUNTRIES ENDPOINTS ---
app.get('/api/countries', (req, res) => {
    const db = getDb();
    const sorted = [...db.countries].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
    res.json(sorted);
});

app.post('/api/countries', (req, res) => {
    const db = getDb();
    const newCountry = req.body;
    if (!newCountry.id) {
        newCountry.id = "CNTRY-" + Date.now();
    }
    if (newCountry.orderIndex === undefined) {
        newCountry.orderIndex = db.countries.length;
    }
    db.countries.push(newCountry);
    saveDb(db);
    res.status(201).json(newCountry);
});

app.put('/api/countries/reorder', (req, res) => {
    const db = getDb();
    const { orderedIds } = req.body;
    if (orderedIds && Array.isArray(orderedIds)) {
        orderedIds.forEach((id, index) => {
            const country = db.countries.find(c => c.id === id);
            if (country) {
                country.orderIndex = index;
            }
        });
        saveDb(db);
    }
    const sorted = [...db.countries].sort((a, b) => (a.orderIndex || 0) - (b.orderIndex || 0));
    res.json(sorted);
});

app.put('/api/countries/:id', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    const index = db.countries.findIndex(c => c.id === id);
    if (index !== -1) {
        db.countries[index] = { ...db.countries[index], ...req.body };
        saveDb(db);
        res.json(db.countries[index]);
    } else {
        res.status(404).json({ error: 'Country not found' });
    }
});

app.delete('/api/countries/:id', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    db.countries = db.countries.filter(c => c.id !== id);
    saveDb(db);
    res.status(204).send();
});

// --- SSIC ENDPOINTS ---
const REMOTE_SSIC_URL = 'https://www.smartcosec.com/api/ssic-activities';
const isFiveDigitSsicCode = (code) => /^\d{5}$/.test(String(code || '').trim());
let lastRemoteSsicSyncAt = 0;
let remoteSsicSyncPromise = null;

async function syncRemoteSsicActivities(force = false) {
    const now = Date.now();
    if (!force && now - lastRemoteSsicSyncAt < 30000) return;
    if (remoteSsicSyncPromise) return remoteSsicSyncPromise;

    remoteSsicSyncPromise = (async () => {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 3000);
            const res = await fetch(REMOTE_SSIC_URL, { signal: controller.signal, cache: 'no-store' });
            clearTimeout(timer);
            if (!res.ok) return;

            const remoteList = await res.json();
            if (!Array.isArray(remoteList) || remoteList.length === 0) return;

            const db = getDb();
            if (!db.ssicActivities) db.ssicActivities = [];

            const prevLen = db.ssicActivities.length;
            db.ssicActivities = db.ssicActivities.filter(a => isFiveDigitSsicCode(a && a.code));
            const pruned = prevLen - db.ssicActivities.length;

            const byCode = new Map();
            remoteList.forEach(item => {
                if (!item || item.isArchived || item.status === 'UNPUBLISHED' || item.status === 'ARCHIVED') return;
                const code = String(item.code || '').trim();
                if (!isFiveDigitSsicCode(code)) return;
                const prev = byCode.get(code);
                if (!prev || (prev.status !== 'PUBLISHED' && item.status === 'PUBLISHED')) {
                    byCode.set(code, item);
                }
            });

            const existingCodes = new Set(db.ssicActivities.map(a => String(a.code || '').trim()));
            let maxOrder = db.ssicActivities.reduce((max, a) => Math.max(max, a.orderIndex !== undefined ? a.orderIndex : 0), 0);
            let added = 0;

            for (const [code, item] of byCode.entries()) {
                if (existingCodes.has(code)) continue;
                existingCodes.add(code);
                maxOrder += 1;
                db.ssicActivities.push({
                    id: item.id || ('ssic-' + code + '-' + Date.now()),
                    code,
                    name: item.name || item.description || code,
                    category: item.category || 'Sub-class',
                    description: item.description || item.name || '',
                    sectionCode: item.sectionCode || '',
                    sectionName: item.sectionName || '',
                    divisionCode: item.divisionCode || '',
                    divisionName: item.divisionName || '',
                    groupCode: item.groupCode || '',
                    groupName: item.groupName || '',
                    classCode: item.classCode || '',
                    className: item.className || '',
                    keywords: item.keywords || '',
                    synonyms: item.synonyms || '',
                    abbreviations: item.abbreviations || '',
                    status: item.status || 'PUBLISHED',
                    version: item.version || 1,
                    history: Array.isArray(item.history) ? item.history : [],
                    isArchived: false,
                    orderIndex: maxOrder,
                    lastUpdatedBy: item.lastUpdatedBy || 'Admin',
                    lastUpdatedAt: item.lastUpdatedAt || Date.now()
                });
                added += 1;
            }

            if (added > 0 || pruned > 0) {
                saveDb(db);
                console.log(`[SSIC Sync] Synced ${added} new 5-digit SSIC code(s), pruned ${pruned} non-5-digit code(s)`);
            }
            lastRemoteSsicSyncAt = Date.now();
        } catch (err) {
            // Keep serving local db.ssicActivities if remote host is unreachable
            lastRemoteSsicSyncAt = Date.now();
        } finally {
            remoteSsicSyncPromise = null;
        }
    })();

    return remoteSsicSyncPromise;
}

app.get('/api/ssic-activities', async (req, res) => {
    await syncRemoteSsicActivities(req.query.refresh === '1');
    const db = getDb();
    let list = (db.ssicActivities || []).filter(a => isFiveDigitSsicCode(a && a.code));
    
    // Filter out archived unless explicitly requested
    if (req.query.includeArchived !== 'true') {
        list = list.filter(a => !a.isArchived);
    }
    
    // Sort by orderIndex ascending, fallback to code ascending
    const sorted = [...list].sort((a, b) => {
        const orderA = a.orderIndex !== undefined ? a.orderIndex : 999999;
        const orderB = b.orderIndex !== undefined ? b.orderIndex : 999999;
        if (orderA !== orderB) return orderA - orderB;
        return (a.code || '').localeCompare(b.code || '');
    });
    res.json(sorted);
});

app.get('/api/ssic-activities/published', (req, res) => {
    const db = getDb();
    const published = (db.ssicActivities || [])
        .filter(a => isFiveDigitSsicCode(a && a.code) && a.status === 'PUBLISHED' && !a.isArchived)
        .sort((a, b) => {
            const orderA = a.orderIndex !== undefined ? a.orderIndex : 999999;
            const orderB = b.orderIndex !== undefined ? b.orderIndex : 999999;
            if (orderA !== orderB) return orderA - orderB;
            return (a.code || '').localeCompare(b.code || '');
        });
    res.json(published);
});

app.post('/api/ssic-activities', (req, res) => {
    const db = getDb();
    if (!db.ssicActivities) db.ssicActivities = [];
    
    const code = String(req.body.code || '').trim();
    const { name } = req.body;
    if (!code || !name) {
        return res.status(400).json({ error: 'Code and name are required' });
    }
    if (!isFiveDigitSsicCode(code)) {
        return res.status(400).json({ error: 'SSIC code must be exactly 5 digits (e.g. 62011)' });
    }
    
    const maxOrder = db.ssicActivities.reduce((max, a) => Math.max(max, a.orderIndex !== undefined ? a.orderIndex : 0), 0);
    
    const newActivity = {
        id: "ssic-" + Date.now(),
        status: "DRAFT",
        version: 1,
        history: [],
        isArchived: false,
        orderIndex: maxOrder + 1,
        lastUpdatedBy: req.body.lastUpdatedBy || "Admin",
        lastUpdatedAt: Date.now(),
        ...req.body
    };
    
    db.ssicActivities.push(newActivity);
    saveDb(db);
    res.status(201).json(newActivity);
});

app.put('/api/ssic-activities/:id', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    if (req.body.code !== undefined && !isFiveDigitSsicCode(req.body.code)) {
        return res.status(400).json({ error: 'SSIC code must be exactly 5 digits (e.g. 62011)' });
    }
    const index = db.ssicActivities ? db.ssicActivities.findIndex(a => a.id === id) : -1;
    if (index !== -1) {
        const existing = db.ssicActivities[index];
        
        // Exclude auditing fields when checking for modifications
        const auditKeys = ['id', 'history', 'version', 'lastUpdatedBy', 'lastUpdatedAt', 'orderIndex', 'isArchived'];
        let hasChanges = false;
        for (const key of Object.keys(req.body)) {
            if (auditKeys.includes(key)) continue;
            if (req.body[key] !== existing[key]) {
                hasChanges = true;
                break;
            }
        }
        
        if (hasChanges) {
            const prevVersion = existing.version || 1;
            const historyEntry = {
                version: prevVersion,
                updatedBy: existing.lastUpdatedBy || "Admin",
                updatedAt: existing.lastUpdatedAt || Date.now(),
                state: {
                    code: existing.code,
                    name: existing.name,
                    category: existing.category,
                    description: existing.description,
                    sectionCode: existing.sectionCode,
                    sectionName: existing.sectionName,
                    divisionCode: existing.divisionCode,
                    divisionName: existing.divisionName,
                    groupCode: existing.groupCode,
                    groupName: existing.groupName,
                    classCode: existing.classCode,
                    className: existing.className,
                    keywords: existing.keywords,
                    synonyms: existing.synonyms,
                    abbreviations: existing.abbreviations,
                    status: existing.status
                }
            };
            if (!existing.history) existing.history = [];
            existing.history.push(historyEntry);
            
            db.ssicActivities[index] = {
                ...existing,
                ...req.body,
                version: prevVersion + 1,
                lastUpdatedBy: req.body.lastUpdatedBy || "Admin",
                lastUpdatedAt: Date.now()
            };
        } else {
            // Just update orderIndex or simple non-content field if sent
            db.ssicActivities[index] = {
                ...existing,
                ...req.body
            };
        }
        
        saveDb(db);
        res.json(db.ssicActivities[index]);
    } else {
        res.status(404).json({ error: 'SSIC Activity not found' });
    }
});

app.delete('/api/ssic-activities/:id', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    if (req.body.code !== undefined && !isFiveDigitSsicCode(req.body.code)) {
        return res.status(400).json({ error: 'SSIC code must be exactly 5 digits (e.g. 62011)' });
    }
    const index = db.ssicActivities ? db.ssicActivities.findIndex(a => a.id === id) : -1;
    if (index !== -1) {
        db.ssicActivities[index].isArchived = true;
        db.ssicActivities[index].status = 'ARCHIVED';
        db.ssicActivities[index].lastUpdatedBy = "Admin";
        db.ssicActivities[index].lastUpdatedAt = Date.now();
        saveDb(db);
        res.json(db.ssicActivities[index]);
    } else {
        res.status(404).json({ error: 'SSIC Activity not found' });
    }
});

app.post('/api/ssic-activities/:id/publish', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    if (req.body.code !== undefined && !isFiveDigitSsicCode(req.body.code)) {
        return res.status(400).json({ error: 'SSIC code must be exactly 5 digits (e.g. 62011)' });
    }
    const index = db.ssicActivities ? db.ssicActivities.findIndex(a => a.id === id) : -1;
    if (index !== -1) {
        db.ssicActivities[index].status = 'PUBLISHED';
        db.ssicActivities[index].lastUpdatedBy = "Admin";
        db.ssicActivities[index].lastUpdatedAt = Date.now();
        saveDb(db);
        res.json(db.ssicActivities[index]);
    } else {
        res.status(404).json({ error: 'SSIC Activity not found' });
    }
});

app.post('/api/ssic-activities/:id/unpublish', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    if (req.body.code !== undefined && !isFiveDigitSsicCode(req.body.code)) {
        return res.status(400).json({ error: 'SSIC code must be exactly 5 digits (e.g. 62011)' });
    }
    const index = db.ssicActivities ? db.ssicActivities.findIndex(a => a.id === id) : -1;
    if (index !== -1) {
        db.ssicActivities[index].status = 'UNPUBLISHED';
        db.ssicActivities[index].lastUpdatedBy = "Admin";
        db.ssicActivities[index].lastUpdatedAt = Date.now();
        saveDb(db);
        res.json(db.ssicActivities[index]);
    } else {
        res.status(404).json({ error: 'SSIC Activity not found' });
    }
});

// --- SSIC EXTENSIONS (IMPORT & REORDER) ---
app.post('/api/ssic-activities/import', (req, res) => {
    const db = getDb();
    const imported = req.body.activities;
    if (!Array.isArray(imported)) {
        return res.status(400).json({ error: 'Invalid payload: activities array required' });
    }
    if (!db.ssicActivities) db.ssicActivities = [];
    
    let addedCount = 0;
    let updatedCount = 0;
    
    imported.forEach(item => {
        const cleanCode = String(item?.code || '').trim();
        if (!isFiveDigitSsicCode(cleanCode)) return;
        item.code = cleanCode;
        const index = db.ssicActivities.findIndex(a => a.code === cleanCode);
        if (index !== -1) {
            // Update existing with draft version
            const existing = db.ssicActivities[index];
            const prevVersion = existing.version || 1;
            
            // Check for changes
            const auditKeys = ['id', 'history', 'version', 'lastUpdatedBy', 'lastUpdatedAt', 'orderIndex', 'isArchived'];
            let hasChanges = false;
            for (const key of Object.keys(item)) {
                if (auditKeys.includes(key)) continue;
                if (item[key] !== existing[key]) {
                    hasChanges = true;
                    break;
                }
            }
            
            if (hasChanges) {
                const historyEntry = {
                    version: prevVersion,
                    updatedBy: existing.lastUpdatedBy || "Admin",
                    updatedAt: existing.lastUpdatedAt || Date.now(),
                    state: {
                        code: existing.code,
                        name: existing.name,
                        category: existing.category,
                        description: existing.description,
                        sectionCode: existing.sectionCode,
                        sectionName: existing.sectionName,
                        divisionCode: existing.divisionCode,
                        divisionName: existing.divisionName,
                        groupCode: existing.groupCode,
                        groupName: existing.groupName,
                        classCode: existing.classCode,
                        className: existing.className,
                        keywords: existing.keywords,
                        synonyms: existing.synonyms,
                        abbreviations: existing.abbreviations,
                        status: existing.status
                    }
                };
                if (!existing.history) existing.history = [];
                existing.history.push(historyEntry);
                
                db.ssicActivities[index] = {
                    ...existing,
                    ...item,
                    version: prevVersion + 1,
                    status: 'DRAFT', // draft status for safety/review
                    isArchived: false,
                    lastUpdatedBy: "Import Utility",
                    lastUpdatedAt: Date.now()
                };
                updatedCount++;
            }
        } else {
            // Add new as Draft
            const maxOrder = db.ssicActivities.reduce((max, a) => Math.max(max, a.orderIndex !== undefined ? a.orderIndex : 0), 0);
            const newActivity = {
                id: "ssic-" + Date.now() + "-" + Math.random().toString(36).substr(2, 5),
                status: "DRAFT",
                version: 1,
                history: [],
                isArchived: false,
                orderIndex: maxOrder + 1,
                lastUpdatedBy: "Import Utility",
                lastUpdatedAt: Date.now(),
                ...item
            };
            db.ssicActivities.push(newActivity);
            addedCount++;
        }
    });
    
    saveDb(db);
    res.json({ success: true, added: addedCount, updated: updatedCount });
});

app.post('/api/ssic-activities/reorder', (req, res) => {
    const db = getDb();
    const orderedIds = req.body;
    if (orderedIds && Array.isArray(orderedIds)) {
        orderedIds.forEach((id, index) => {
            const aIdx = db.ssicActivities.findIndex(a => a.id === id);
            if (aIdx !== -1) {
                db.ssicActivities[aIdx].orderIndex = index;
            }
        });
        saveDb(db);
        res.status(200).send();
    } else {
        res.status(400).json({ error: 'Invalid payload' });
    }
});

app.get('/api/prereg-sections', (req, res) => {
    const db = getDb();
    const journey = req.query.journeyType || 'LOCAL';
    let filtered = (db.preregSections || []).filter(s => (s.journeyType || 'LOCAL') === journey);
    if (filtered.length === 0 && journey === 'FOREIGNER') {
        filtered = (db.preregSections || []).filter(s => (s.journeyType || 'LOCAL') === 'LOCAL');
    }
    const sorted = [...filtered].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    res.json(sorted);
});

app.get('/api/prereg-sections/published', (req, res) => {
    const db = getDb();
    const journey = req.query.journeyType || 'LOCAL';
    let filtered = (db.preregSections || []).filter(s => (s.journeyType || 'LOCAL') === journey);
    if (filtered.length === 0 && journey === 'FOREIGNER') {
        filtered = (db.preregSections || []).filter(s => (s.journeyType || 'LOCAL') === 'LOCAL');
    }
    const sorted = [...filtered].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    const published = sorted
        .filter(s => s.status === 'PUBLISHED' && s.publishedData)
        .map(s => s.publishedData);
    res.json(published);
});

app.get('/api/prereg-sections/preview', (req, res) => {
    const db = getDb();
    const journey = req.query.journeyType || 'LOCAL';
    let filtered = (db.preregSections || []).filter(s => (s.journeyType || 'LOCAL') === journey);
    if (filtered.length === 0 && journey === 'FOREIGNER') {
        filtered = (db.preregSections || []).filter(s => (s.journeyType || 'LOCAL') === 'LOCAL');
    }
    const sorted = [...filtered].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
    const preview = sorted.filter(s => s.status !== 'UNPUBLISHED');
    res.json(preview);
});

app.post('/api/prereg-sections', (req, res) => {
    const db = getDb();
    if (!db.preregSections) db.preregSections = [];
    const maxOrder = db.preregSections.reduce((max, s) => Math.max(max, s.sortOrder || 0), 0);
    
    const newSection = {
        id: "prereg-" + Date.now(),
        status: "DRAFT",
        sortOrder: maxOrder + 1,
        lastUpdatedBy: "Admin",
        lastUpdatedAt: Date.now(),
        fields: [],
        documents: [],
        checklists: [],
        attachments: [],
        faqs: [],
        publishedData: null,
        ...req.body
    };
    db.preregSections.push(newSection);
    saveDb(db);
    res.status(201).json(newSection);
});

app.put('/api/prereg-sections/:id', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    const index = db.preregSections ? db.preregSections.findIndex(s => s.id === id) : -1;
    if (index !== -1) {
        const existing = db.preregSections[index];
        const wasPublished = existing.status === 'PUBLISHED';
        
        const updates = { ...req.body };
        if (id.startsWith('sec-')) {
            delete updates.key;
        }

        db.preregSections[index] = {
            ...existing,
            ...updates,
            lastUpdatedBy: "Admin",
            lastUpdatedAt: Date.now()
        };

        if (wasPublished) {
            db.preregSections[index].status = 'PUBLISHED';
            db.preregSections[index].publishedData = {
                id: db.preregSections[index].id,
                key: db.preregSections[index].key,
                title: db.preregSections[index].title,
                description: db.preregSections[index].description,
                type: db.preregSections[index].type,
                sortOrder: db.preregSections[index].sortOrder,
                fields: db.preregSections[index].fields,
                applicableServices: db.preregSections[index].applicableServices || "All",
                checklists: db.preregSections[index].checklists || [],
                faqs: db.preregSections[index].faqs || [],
                attachments: db.preregSections[index].attachments || [],
                documents: db.preregSections[index].documents || []
            };
        } else {
            db.preregSections[index].status = 'DRAFT';
        }

        saveDb(db);
        res.json(db.preregSections[index]);
    } else {
        res.status(404).json({ error: 'Section not found' });
    }
});

app.delete('/api/prereg-sections/:id', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    if (db.preregSections) {
        db.preregSections = db.preregSections.filter(s => s.id !== id);
        saveDb(db);
        res.status(200).send();
    } else {
        res.status(404).json({ error: 'Section not found' });
    }
});

app.post('/api/prereg-sections/:id/publish', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    const index = db.preregSections ? db.preregSections.findIndex(s => s.id === id) : -1;
    if (index !== -1) {
        const s = db.preregSections[index];
        s.status = 'PUBLISHED';
        s.lastUpdatedBy = "Admin";
        s.lastUpdatedAt = Date.now();
        s.publishedData = {
            id: s.id,
            key: s.key,
            title: s.title,
            description: s.description,
            type: s.type,
            sortOrder: s.sortOrder,
            fields: s.fields || [],
            applicableServices: s.applicableServices || "All",
            checklists: s.checklists || [],
            faqs: s.faqs || [],
            attachments: s.attachments || [],
            documents: s.documents || []
        };
        saveDb(db);
        res.json(s);
    } else {
        res.status(404).json({ error: 'Section not found' });
    }
});

app.post('/api/prereg-sections/:id/unpublish', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    const index = db.preregSections ? db.preregSections.findIndex(s => s.id === id) : -1;
    if (index !== -1) {
        db.preregSections[index].status = 'UNPUBLISHED';
        db.preregSections[index].lastUpdatedBy = "Admin";
        db.preregSections[index].lastUpdatedAt = Date.now();
        saveDb(db);
        res.json(db.preregSections[index]);
    } else {
        res.status(404).json({ error: 'Section not found' });
    }
});

app.post('/api/prereg-sections/reorder', (req, res) => {
    const db = getDb();
    const orderIds = req.body;
    if (orderIds && Array.isArray(orderIds) && db.preregSections) {
        orderIds.forEach((id, index) => {
            const sIdx = db.preregSections.findIndex(s => s.id === id);
            if (sIdx !== -1) {
                db.preregSections[sIdx].sortOrder = index + 1;
                db.preregSections[sIdx].lastUpdatedBy = "Admin";
                db.preregSections[sIdx].lastUpdatedAt = Date.now();
                if (db.preregSections[sIdx].publishedData) {
                    db.preregSections[sIdx].publishedData.sortOrder = index + 1;
                }
            }
        });
        saveDb(db);
        res.status(200).send();
    } else {
        res.status(400).json({ error: 'Invalid payload' });
    }
});

// --- STAFF ENDPOINTS ---
app.get('/api/admin/staff', (req, res) => {
    const db = getDb();
    const staffList = (db.users || [])
        .filter(u => u.role === 'STAFF')
        .map(u => ({
            id: u.id,
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            password: u.password || 'password123',
            department: u.department || 'Corporate Secretarial & Incorporation',
            designation: u.designation || 'Senior Operations Specialist',
            onlineStatus: u.onlineStatus || 'ONLINE',
            phone: u.phone || '',
            lastLoginTime: u.lastLoginTime || u.lastSeenTime || (u.updatedAt ? new Date(u.updatedAt).getTime() : null),
            lastLoginAt: u.lastLoginAt
        }));
    res.json(staffList);
});

app.post('/api/admin/staff', (req, res) => {
    const db = getDb();
    const { firstName, lastName, department, designation, phone } = req.body;
    let email = (req.body.email || '').trim();
    let password = (req.body.password || '').trim();

    if (!email) {
        // Generate email: firstname.lastname@globalisor.com
        const baseEmail = ((firstName || '') + "." + (lastName || '')).toLowerCase().replace(/[^a-z0-9]/g, "") || "staff";
        email = baseEmail + "@globalisor.com";
        let suffix = 1;
        while ((db.users || []).some(u => u.email && u.email.toLowerCase() === email.toLowerCase())) {
            email = baseEmail + suffix + "@globalisor.com";
            suffix++;
        }
    } else {
        if ((db.users || []).some(u => u.email && u.email.toLowerCase() === email.toLowerCase())) {
            return res.status(400).json({ message: "Error: Email is already registered." });
        }
    }

    if (!password) {
        const randomNum = Math.floor(Math.random() * 9000) + 1000;
        password = "Glob-" + randomNum;
    }

    const newStaff = {
        id: "usr-" + Date.now(),
        firstName: firstName || '',
        lastName: lastName || '',
        email: email,
        password: password,
        department: department || 'Corporate Secretarial & Incorporation',
        designation: designation || 'Senior Operations Specialist',
        phone: phone || '',
        onlineStatus: 'ONLINE',
        cardStatus: 'ACTIVE',
        role: "STAFF"
    };

    if (!db.users) db.users = [];
    db.users.push(newStaff);
    saveDb(db);

    res.status(201).json({
        id: newStaff.id,
        email: newStaff.email,
        password: newStaff.password,
        firstName: newStaff.firstName,
        lastName: newStaff.lastName,
        department: newStaff.department,
        designation: newStaff.designation,
        onlineStatus: newStaff.onlineStatus,
        phone: newStaff.phone
    });
});

app.put('/api/admin/staff/update', (req, res) => {
    const db = getDb();
    const { id, origEmail, email, firstName, lastName, password, department, designation, onlineStatus, phone } = req.body;

    if (!db.users) db.users = [];
    let index = -1;
    if (id) {
        index = db.users.findIndex(u => u.id === id && u.role === 'STAFF');
    }
    if (index === -1 && origEmail) {
        index = db.users.findIndex(u => u.email && u.email.toLowerCase() === origEmail.toLowerCase() && u.role === 'STAFF');
    }
    if (index === -1 && email) {
        index = db.users.findIndex(u => u.email && u.email.toLowerCase() === email.toLowerCase() && u.role === 'STAFF');
    }

    if (index !== -1) {
        if (firstName !== undefined) db.users[index].firstName = firstName;
        if (lastName !== undefined) db.users[index].lastName = lastName;
        if (department !== undefined) db.users[index].department = department;
        if (designation !== undefined) db.users[index].designation = designation;
        if (onlineStatus !== undefined) db.users[index].onlineStatus = onlineStatus;
        if (phone !== undefined) db.users[index].phone = phone;
        if (password) db.users[index].password = password;
        if (email && email.toLowerCase() !== db.users[index].email.toLowerCase()) {
            const conflict = db.users.some(u => u.id !== db.users[index].id && u.email && u.email.toLowerCase() === email.toLowerCase());
            if (conflict) {
                return res.status(400).json({ message: "Error: Email already in use." });
            }
            db.users[index].email = email;
        }

        saveDb(db);
        res.json({
            id: db.users[index].id,
            email: db.users[index].email,
            firstName: db.users[index].firstName,
            lastName: db.users[index].lastName,
            department: db.users[index].department,
            designation: db.users[index].designation,
            password: db.users[index].password,
            onlineStatus: db.users[index].onlineStatus,
            phone: db.users[index].phone
        });
    } else {
        res.status(404).json({ error: 'Staff not found' });
    }
});

app.delete('/api/admin/staff/:id', (req, res) => {
    const db = getDb();
    const id = req.params.id;
    const index = (db.users || []).findIndex(u => u.id === id && u.role === 'STAFF');
    if (index !== -1) {
        db.users.splice(index, 1);
        saveDb(db);
        res.status(204).send();
    } else {
        res.status(404).json({ error: 'Staff not found' });
    }
});

// --- DOCUMENT CATEGORIES & FOLDERS (COMMON & CLIENT-SPECIFIC) ---
const DEFAULT_SERVER_CATEGORIES = [
    { id: "cat-1", key: "KYC", label: "KYC", description: "Passport, NRIC, Proof of Address", icon: "shield-check", color: "blue", sortOrder: 1, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-2", key: "Invoice", label: "Invoice", description: "Invoices, Billing & Receipts", icon: "file-text", color: "emerald", sortOrder: 2, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-3", key: "Permanent folder", label: "Permanent folder", description: "Permanent Corporate Records", icon: "folder-archive", color: "purple", sortOrder: 3, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-4", key: "Incorporation", label: "Incorporation", description: "BizFile, M&AA, Constitution", icon: "building", color: "indigo", sortOrder: 4, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-5", key: "All Signed", label: "All Signed", description: "Signed Agreements & Resolutions", icon: "file-signature", color: "amber", sortOrder: 5, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-6", key: "Change of Address", label: "Change of Address", description: "Form 44, Address Proofs", icon: "map-pin", color: "rose", sortOrder: 6, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-7", key: "Change of Directors", label: "Change of Directors", description: "Form 45, Director Consents", icon: "users", color: "sky", sortOrder: 7, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-8", key: "Change of CS", label: "Change of CS", description: "Secretary Appointment / Resignation", icon: "user-cog", color: "violet", sortOrder: 8, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-9", key: "Change of Auditors", label: "Change of Auditors", description: "Auditor Appointment / Resignation", icon: "file-check", color: "teal", sortOrder: 9, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-10", key: "AGM AR", label: "AGM AR", description: "AGM Minutes, Annual Return Filings", icon: "calendar", color: "cyan", sortOrder: 10, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-11", key: "Allotment of Shares", label: "Allotment of Shares", description: "Return of Allotment, Share Certs", icon: "pie-chart", color: "orange", sortOrder: 11, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-12", key: "Final Demand", label: "Final Demand", description: "Final Demand Notices & Reminders", icon: "alert-triangle", color: "rose", sortOrder: 12, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-13", key: "Tax", label: "Tax", description: "Tax Returns, Filings & Assessments", icon: "receipt", color: "emerald", sortOrder: 13, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-14", key: "RONS", label: "RONS", description: "Register of Nominee Directors / Officers", icon: "file-text", color: "indigo", sortOrder: 14, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-15", key: "Bizfile & filing", label: "Bizfile & filing", description: "ACRA BizFile Reports & Filings", icon: "file-check-2", color: "blue", sortOrder: 15, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] },
    { id: "cat-16", key: "Others", label: "Others", description: "Miscellaneous Documents", icon: "folder", color: "slate", sortOrder: 16, isSystem: true, scope: "COMMON", clientId: null, subFolders: [] }
];

app.get('/api/documents/categories', (req, res) => {
    const db = getDb();
    if (!db.documentCategories || db.documentCategories.length === 0) {
        db.documentCategories = [...DEFAULT_SERVER_CATEGORIES];
        saveDb(db);
    }
    const { clientId } = req.query;
    let list = db.documentCategories;
    if (clientId) {
        const targetId = clientId.trim().toLowerCase();
        list = list.filter(c => {
            const isCommon = !c.scope || c.scope === 'COMMON' || !c.clientId;
            return isCommon || (c.clientId && c.clientId.toLowerCase() === targetId);
        });
    }

    // Clone and build subFolders per client dynamically
    const cloned = list.map(c => ({ ...c, subFolders: [] }));
    const catMap = {};
    cloned.forEach(c => {
        catMap[c.key.toLowerCase()] = c;
    });
    cloned.forEach(c => {
        if (c.parentKey) {
            const parent = catMap[c.parentKey.toLowerCase()];
            if (parent) {
                if (!parent.subFolders.includes(c.key)) {
                    parent.subFolders.push(c.key);
                }
            }
        }
    });

    res.json(cloned);
});

app.post('/api/documents/categories', (req, res) => {
    const db = getDb();
    if (!db.documentCategories) db.documentCategories = [...DEFAULT_SERVER_CATEGORIES];
    const cat = req.body;
    const name = (cat.key || cat.label || '').trim();
    if (!name) return res.status(400).json({ error: 'Category name is required' });

    const scope = (cat.scope || 'COMMON').toUpperCase() === 'CLIENT_SPECIFIC' ? 'CLIENT_SPECIFIC' : 'COMMON';
    const clientId = scope === 'CLIENT_SPECIFIC' ? (cat.clientId || null) : null;
    const clientName = scope === 'CLIENT_SPECIFIC' ? (cat.clientName || null) : null;

    const newCat = {
        id: 'cat-' + Date.now(),
        key: name,
        label: name,
        description: cat.description || '',
        icon: cat.icon || 'folder',
        color: cat.color || 'blue',
        sortOrder: db.documentCategories.length + 1,
        isSystem: false,
        parentKey: cat.parentKey || null,
        level: cat.level || 0,
        rootKey: cat.rootKey || name,
        fullPath: cat.fullPath || name,
        subFolders: [],
        scope: scope,
        clientId: clientId,
        clientName: clientName
    };

    db.documentCategories.push(newCat);
    saveDb(db);
    res.status(201).json(newCat);
});

app.post('/api/documents/categories/:parentKey/subfolders', (req, res) => {
    const db = getDb();
    if (!db.documentCategories) db.documentCategories = [...DEFAULT_SERVER_CATEGORIES];
    const parentKey = req.params.parentKey;
    const { name, scope, clientId, clientName, description, color, icon } = req.body;
    if (!name) return res.status(400).json({ error: 'Sub-folder name is required' });

    const parent = db.documentCategories.find(c => c.key.toLowerCase() === parentKey.toLowerCase());
    const finalScope = (scope || (parent ? parent.scope : 'COMMON') || 'COMMON').toUpperCase() === 'CLIENT_SPECIFIC' ? 'CLIENT_SPECIFIC' : 'COMMON';
    const finalClientId = finalScope === 'CLIENT_SPECIFIC' ? (clientId || (parent ? parent.clientId : null)) : null;
    const finalClientName = finalScope === 'CLIENT_SPECIFIC' ? (clientName || (parent ? parent.clientName : null)) : null;

    const subCat = {
        id: 'cat-' + Date.now(),
        key: name.trim(),
        label: name.trim(),
        parentKey: parentKey,
        rootKey: parent ? (parent.rootKey || parent.key) : parentKey,
        level: (parent && parent.level ? parent.level : 0) + 1,
        fullPath: (parent ? (parent.fullPath || parent.key) : parentKey) + '/' + name.trim(),
        description: description || '',
        icon: icon || 'folder',
        color: color || (parent ? parent.color : 'blue'),
        isSystem: false,
        subFolders: [],
        sortOrder: db.documentCategories.length + 1,
        scope: finalScope,
        clientId: finalClientId,
        clientName: finalClientName
    };

    if (parent && finalScope === 'COMMON') {
        if (!parent.subFolders) parent.subFolders = [];
        if (!parent.subFolders.includes(name.trim())) parent.subFolders.push(name.trim());
    }

    db.documentCategories.push(subCat);
    saveDb(db);
    res.status(201).json(subCat);
});

// --- ADDITIONAL COLLABORATION ENDPOINTS (PRESENCE, USER DIRECTORY, GROUP CHATS) ---

app.get('/api/messages/users', (req, res) => {
    const db = getDb();
    const list = db.users.map(u => ({
        id: u.id,
        name: (u.firstName + ' ' + u.lastName).trim(),
        role: u.role,
        email: u.email
    }));
    res.json(list);
});

app.get('/api/messages/presence', (req, res) => {
    const { userId, role } = req.query;
    if (userId) {
        const status = userPresenceStatus[userId] || 'offline';
        res.json({
            userId,
            isOnline: status !== 'offline',
            status: status,
            lastSeen: Date.now() - 60000
        });
    } else if (role === 'support') {
        const db = getDb();
        const supportUsers = db.users.filter(u => u.role === 'ADMIN' || u.role === 'STAFF');
        const anyOnline = supportUsers.some(u => (userPresenceStatus[u.id] || 'offline') !== 'offline');
        res.json({
            isOnline: anyOnline,
            lastSeen: Date.now()
        });
    } else {
        res.json({ isOnline: false });
    }
});

app.post('/api/messages/presence', (req, res) => {
    const { userId, status } = req.body;
    if (userId && status) {
        userPresenceStatus[userId] = status;
        res.json({ success: true, userId, status });
    } else {
        res.status(400).json({ error: 'Missing userId or status' });
    }
});

app.get('/api/messages/groups', (req, res) => {
    const { userId } = req.query;
    const db = getDb();
    const groups = (db.groups || []).filter(g => !userId || g.memberIds.includes(userId));
    res.json(groups);
});

app.post('/api/messages/groups', (req, res) => {
    const db = getDb();
    const group = req.body;
    if (!group.id) {
        group.id = "group-" + Date.now();
    }
    if (!group.createdTime) {
        group.createdTime = Date.now();
    }
    if (!db.groups) db.groups = [];
    db.groups.push(group);
    saveDb(db);
    res.status(201).json(group);
});

app.put('/api/messages/groups/:id', (req, res) => {
    const db = getDb();
    const { name, description } = req.body;
    const index = db.groups.findIndex(g => g.id === req.params.id);
    if (index !== -1) {
        if (name) db.groups[index].name = name;
        if (description) db.groups[index].description = description;
        saveDb(db);
        res.json(db.groups[index]);
    } else {
        res.status(404).json({ error: 'Group not found' });
    }
});

app.post('/api/messages/groups/:id/members', (req, res) => {
    const db = getDb();
    const { userIds } = req.body;
    const index = db.groups.findIndex(g => g.id === req.params.id);
    if (index !== -1) {
        if (userIds && Array.isArray(userIds)) {
            userIds.forEach(uid => {
                if (!db.groups[index].memberIds.includes(uid)) {
                    db.groups[index].memberIds.push(uid);
                }
            });
            saveDb(db);
        }
        res.json(db.groups[index]);
    } else {
        res.status(404).json({ error: 'Group not found' });
    }
});

app.delete('/api/messages/groups/:id/members/:userId', (req, res) => {
    const db = getDb();
    const { id, userId } = req.params;
    const index = db.groups.findIndex(g => g.id === id);
    if (index !== -1) {
        db.groups[index].memberIds = db.groups[index].memberIds.filter(uid => uid !== userId);
        saveDb(db);
        res.json(db.groups[index]);
    } else {
        res.status(404).json({ error: 'Group not found' });
    }
});

// --- CLIENT PASSWORD & CREDENTIALS ENDPOINTS ---
app.post('/api/client/change-password', (req, res) => {
    const db = getDb();
    const { email, clientId, newPassword } = req.body;
    if (!newPassword || newPassword.trim().length === 0) {
        return res.status(400).json({ error: 'Password cannot be empty' });
    }

    const cleanPass = newPassword.trim();
    let updated = false;

    if (db.users && Array.isArray(db.users)) {
        const user = db.users.find(u => 
            (email && u.email && u.email.toLowerCase() === email.toLowerCase()) || 
            (clientId && (u.id === clientId || u.clientId === clientId))
        );
        if (user) {
            user.password = cleanPass;
            updated = true;
        }
    }

    if (db.clients && Array.isArray(db.clients)) {
        const client = db.clients.find(c => 
            (email && c.email && c.email.toLowerCase() === email.toLowerCase()) || 
            (clientId && (c.id === clientId || c.clientId === clientId))
        );
        if (client) {
            client.password = cleanPass;
            updated = true;
        }
    }

    saveDb(db);
    res.json({ success: true, message: 'Password updated successfully', password: cleanPass });
});

app.get('/api/admin/clients', (req, res) => {
    const db = getDb();
    const users = (db.users || []).filter(u => u.role === 'CLIENT' || u.role === 'USER' || !u.role);
    const clients = (db.clients || []);
    
    const clientList = users.map(u => {
        const matchClient = clients.find(c => c.id === u.id || (c.email && u.email && c.email.toLowerCase() === u.email.toLowerCase())) || {};
        return {
            id: u.id || matchClient.id || 'C-101',
            name: (u.firstName + ' ' + (u.lastName || '')).trim() || u.name || matchClient.name || 'Client User',
            firstName: u.firstName || (u.name ? u.name.split(' ')[0] : 'Client'),
            lastName: u.lastName || (u.name ? u.name.split(' ').slice(1).join(' ') : 'User'),
            email: u.email || matchClient.email || 'client@globalisor.com',
            companyName: u.companyName || matchClient.companyName || '3B Trading & Consulting Pte. Ltd.',
            password: u.password || matchClient.password || 'password123',
            status: u.status || matchClient.status || 'Active',
            docsCount: 8,
            portalActivated: true
        };
    });

    res.json(clientList);
});

// GET /api/tasks/form-options → get metadata options for task creation & assignment
app.get('/api/tasks/form-options', (req, res) => {
    const db = getDb();
    
    // 1. Gather all companies/entities with client info
    const entityMap = new Map();
    
    const registerEntity = (compName, compId, cId, cName, cEmail) => {
        if (!compName || compName === 'N/A' || !compName.trim()) return;
        const key = compName.trim().toUpperCase();
        if (!entityMap.has(key)) {
            entityMap.set(key, {
                companyId: compId || `COMP-${cId || '101'}`,
                companyName: compName.trim(),
                clientId: cId || 'C-1001',
                clientName: cName || 'Client User',
                clientEmail: cEmail || 'client@globalisor.com'
            });
        }
    };

    // From db.services
    (db.services || []).forEach(s => {
        const client = (db.clients || []).find(c => c.clientId === s.clientId) || {};
        registerEntity(s.companyName, s.companyId, s.clientId, client.name, client.email);
    });

    // From db.onboarding
    (db.onboarding || []).forEach(o => {
        const compName = o.companyName || o.step1CompanyDetails?.data?.companyName;
        registerEntity(compName, o.id, o.clientId, o.clientName, o.clientEmail);
    });

    // From db.clients
    (db.clients || []).forEach(c => {
        registerEntity(c.companyName, `COMP-${c.clientId || '101'}`, c.clientId, c.name, c.email);
    });

    // From db.compliance
    (db.compliance || []).forEach(comp => {
        registerEntity(comp.companyName, comp.companyId, comp.clientId, comp.clientName, comp.clientEmail);
    });

    // From db.tasks
    (db.tasks || []).forEach(t => {
        registerEntity(t.companyName, t.companyId, t.clientId, t.clientName, t.clientEmail);
    });

    // Fallbacks if empty
    if (entityMap.size === 0) {
        registerEntity('LionPath Technologies Pte. Ltd.', 'COMP-101', 'C-1001', 'Ethan Tan', 'ethan.tan@lionpath.com');
        registerEntity('Merlion Ventures Pte. Ltd.', 'COMP-102', 'C-1002', 'Priya Sharma', 'priya.s@merlion.com');
        registerEntity('HarbourEdge Logistics Pte. Ltd.', 'COMP-103', 'C-1007', 'Ravi Kumar', 'ravi.k@harbouredge.com');
        registerEntity('3B Trading & Consulting Pte. Ltd.', 'COMP-104', 'C-1004', 'Ben Bradley', 'ben@3btrading.com');
        registerEntity('ABBEY HOLDINGS PTE LTD', 'COMP-105', 'C-1005', 'Arthur Abbey', 'arthur@abbey.com');
    }

    const companies = Array.from(entityMap.values()).sort((a, b) => a.companyName.localeCompare(b.companyName));

    // 2. Staff & Admin assignees
    const users = db.users || [];
    const staffList = users
        .filter(u => u.role === 'STAFF' || u.role === 'ADMIN')
        .map(u => {
            const name = (u.firstName + ' ' + (u.lastName || '')).trim() || u.name || (u.role === 'ADMIN' ? 'Admin User' : 'Staff Specialist');
            const initials = (u.firstName && u.lastName) 
                ? (u.firstName[0] + u.lastName[0]).toUpperCase() 
                : (name.length >= 2 ? name.slice(0, 2).toUpperCase() : 'ST');
            return {
                id: u.id,
                name: name,
                role: u.role || 'STAFF',
                email: u.email || '',
                avatar: initials
            };
        });

    if (!staffList.some(s => s.id === 'usr-admin' || s.role === 'ADMIN')) {
        staffList.unshift({
            id: 'usr-admin',
            name: 'Admin User',
            role: 'ADMIN',
            email: 'admin@globalisor.com',
            avatar: 'AU'
        });
    }
    if (!staffList.some(s => s.id === 'usr-staff')) {
        staffList.push({
            id: 'usr-staff',
            name: 'Sarah Lim',
            role: 'STAFF',
            email: 'staff@globalisor.com',
            avatar: 'SL'
        });
    }

    // 3. Dynamic & standard categories
    const defaultCategories = [
        'Registered Address Change',
        'Director / Shareholder Change',
        'Share Capital & Allotment',
        'Company Incorporation',
        'Corporate Secretarial',
        'Tax & Accounting Filing',
        'GST & Bookkeeping',
        'Compliance & Annual Return',
        'Bank Account Opening Assistance',
        'Employment Pass & Work Visas',
        'Strike Off & Liquidation',
        'General Operations & Inquiries'
    ];
    
    const catSet = new Set(defaultCategories);
    if (db.catalog && Array.isArray(db.catalog)) {
        db.catalog.forEach(c => { 
            if (c.title) catSet.add(c.title); 
            if (c.category) catSet.add(c.category); 
        });
    }
    (db.tasks || []).forEach(t => {
        if (t.category) catSet.add(t.category);
    });

    res.json({
        companies,
        assignees: staffList,
        categories: Array.from(catSet),
        priorities: [
            { value: 'LOW', label: 'Low' },
            { value: 'MEDIUM', label: 'Medium' },
            { value: 'HIGH', label: 'High' },
            { value: 'URGENT', label: 'Urgent' }
        ]
    });
});

app.get('/api/tasks/stats', (req, res) => {
    const db = getDb();
    const tasks = db.tasks || [];
    const total = tasks.length;
    const pending = tasks.filter(t => (t.status || '').toUpperCase() === 'PENDING').length;
    const assigned = tasks.filter(t => (t.status || '').toUpperCase() === 'ASSIGNED').length;
    const inProgress = tasks.filter(t => (t.status || '').toUpperCase() === 'IN_PROGRESS').length;
    const waitingClient = tasks.filter(t => (t.status || '').toUpperCase() === 'WAITING_CLIENT_INPUT').length;
    const completed = tasks.filter(t => ['COMPLETED', 'RESOLVED'].includes((t.status || '').toUpperCase())).length;
    const urgent = tasks.filter(t => (t.priority || '').toUpperCase() === 'URGENT' && !['COMPLETED', 'RESOLVED'].includes((t.status || '').toUpperCase())).length;
    const unassigned = tasks.filter(t => !t.assignedTo || !t.assignedTo.id).length;

    res.json({
        total,
        pending,
        assigned,
        inProgress,
        waitingClient,
        completed,
        urgent,
        unassigned
    });
});

app.get('/api/tasks', (req, res) => {
    const db = getDb();
    let tasks = db.tasks || [];
    const { status, priority, category, clientId, assignedToId, search, completedDays, taskScope, isInternal } = req.query;

    const days = completedDays !== undefined ? parseInt(completedDays, 10) : 7;
    if (!isNaN(days) && days > 0) {
        const cutoff = Date.now() - (days * 86400000);
        tasks = tasks.filter(t => {
            const st = (t.status || '').toUpperCase();
            if (['COMPLETED', 'RESOLVED', 'LODGED', 'CANCELLED', 'CLOSED'].includes(st)) {
                let taskTime = t.resolvedAt;
                if (!taskTime && Array.isArray(t.activityLog)) {
                    for (let i = t.activityLog.length - 1; i >= 0; i--) {
                        const log = t.activityLog[i];
                        if (log && log.timestamp && log.action === 'STATUS_CHANGED') {
                            const details = (log.details || '').toUpperCase();
                            if (details.includes('COMPLETED') || details.includes('LODGED') || details.includes('RESOLVED') || details.includes('CANCELLED')) {
                                taskTime = log.timestamp;
                                break;
                            }
                        }
                    }
                }
                if (!taskTime && t.dueDate) {
                    const parsedDue = new Date(t.dueDate).getTime();
                    if (!isNaN(parsedDue)) taskTime = parsedDue;
                }
                if (!taskTime) {
                    taskTime = t.createdAt;
                }
                if (taskTime && taskTime < cutoff) {
                    return false;
                }
            }
            return true;
        });
    }

    if (taskScope && taskScope !== 'ALL') {
        const isInternalTask = (t) => Boolean(t.isInternal || (t.taskScope || '').toUpperCase() === 'INTERNAL');
        if (taskScope.toUpperCase() === 'INTERNAL') {
            tasks = tasks.filter(t => isInternalTask(t));
        } else if (taskScope.toUpperCase() === 'CLIENT') {
            tasks = tasks.filter(t => !isInternalTask(t));
        }
    }
    if (isInternal !== undefined) {
        const isInternalBool = isInternal === 'true' || isInternal === true;
        tasks = tasks.filter(t => Boolean(t.isInternal || (t.taskScope || '').toUpperCase() === 'INTERNAL') === isInternalBool);
    }

    if (status && status !== 'ALL') {
        tasks = tasks.filter(t => (t.status || '').toUpperCase() === status.toUpperCase());
    }
    if (priority && priority !== 'ALL') {
        tasks = tasks.filter(t => (t.priority || '').toUpperCase() === priority.toUpperCase());
    }
    if (category && category !== 'ALL') {
        tasks = tasks.filter(t => (t.category || '').toLowerCase() === category.toLowerCase());
    }
    if (clientId) {
        tasks = tasks.filter(t => t.clientId === clientId);
    }
    if (assignedToId) {
        if (assignedToId === 'UNASSIGNED') {
            tasks = tasks.filter(t => !t.assignedTo || !t.assignedTo.id);
        } else {
            tasks = tasks.filter(t => t.assignedTo && t.assignedTo.id === assignedToId);
        }
    }
    if (search) {
        const q = search.toLowerCase();
        tasks = tasks.filter(t => 
            (t.title && t.title.toLowerCase().includes(q)) ||
            (t.ticketNumber && t.ticketNumber.toLowerCase().includes(q)) ||
            (t.companyName && t.companyName.toLowerCase().includes(q)) ||
            (t.clientName && t.clientName.toLowerCase().includes(q)) ||
            (t.description && t.description.toLowerCase().includes(q))
        );
    }

    // Sort newest first
    tasks.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    res.json(tasks);
});

app.get('/api/tasks/:id', (req, res) => {
    const db = getDb();
    const task = (db.tasks || []).find(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (!task) return res.status(404).json({ error: 'Task not found' });
    res.json(task);
});

app.post('/api/tasks', (req, res) => {
    const db = getDb();
    if (!db.tasks) db.tasks = [];

    const now = Date.now();
    const taskCount = db.tasks.length;
    const ticketNumber = req.body.ticketNumber || `TSK-${1000 + taskCount + 1}`;
    
    const newTask = {
        id: `tsk-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        ticketNumber,
        clientId: req.body.clientId || 'C-1001',
        clientName: req.body.clientName || 'Client User',
        clientEmail: req.body.clientEmail || 'client@globalisor.com',
        companyId: req.body.companyId || 'COMP-101',
        companyName: req.body.companyName || 'Globalisor Entity Pte. Ltd.',
        title: req.body.title || 'Untitled Request',
        description: req.body.description || '',
        type: req.body.type || 'REQUEST', // REQUEST, CHANGE, QUERY, COMPLIANCE, GENERAL
        category: req.body.category || 'General Operations',
        priority: req.body.priority || 'MEDIUM', // LOW, MEDIUM, HIGH, URGENT
        status: req.body.status || 'PENDING',
        assignedTo: req.body.assignedTo || null,
        createdBy: req.body.createdBy || {
            id: req.body.clientId || 'C-1001',
            name: req.body.clientName || 'Client User',
            role: 'CLIENT'
        },
        attachments: req.body.attachments || [],
        comments: req.body.comments || [],
        activityLog: [
            {
                id: `act-${Date.now()}`,
                action: 'CREATED',
                details: `Task raised: ${req.body.title || 'Untitled Request'}`,
                performedBy: req.body.clientName || 'Client User',
                performedByRole: req.body.createdBy?.role || 'CLIENT',
                timestamp: now
            }
        ],
        dueDate: req.body.dueDate || '',
        slaHours: req.body.slaHours || 24,
        createdAt: now,
        updatedAt: now
    };

    db.tasks.unshift(newTask);

    // Auto-generate notification
    if (!db.notifications) db.notifications = [];
    db.notifications.unshift({
        id: `notif-${Date.now()}-client`,
        clientId: newTask.clientId,
        title: `Task Raised: ${newTask.ticketNumber}`,
        message: `Your request '${newTask.title}' has been submitted and is currently being routed.`,
        type: 'TASK_CREATED',
        relatedId: newTask.id,
        link: '/client/portal.html?tab=tasks',
        priority: 'Info',
        timestamp: now,
        readBy: []
    });

    const clientLabel = `${newTask.clientName || 'Client'}${newTask.companyName ? ` (${newTask.companyName})` : ''}`;
    db.notifications.unshift({
        id: `notif-${Date.now()}-admin`,
        clientId: 'admin',
        title: `New Task Raised: ${newTask.ticketNumber}`,
        message: `${clientLabel} raised a new task: '${newTask.title}'`,
        type: 'TASK_CREATED',
        relatedId: newTask.id,
        link: `tasks.html?id=${newTask.id}`,
        priority: 'High',
        timestamp: now,
        readBy: []
    });

    saveDb(db);
    res.status(201).json(newTask);
});

app.put('/api/tasks/:id/assign', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const now = Date.now();
    const { assignee, performedBy, performedByRole } = req.body;

    task.assignedTo = assignee || null;
    if (task.status === 'PENDING' && assignee) {
        task.status = 'ASSIGNED';
    }
    task.updatedAt = now;

    const details = assignee && assignee.name 
        ? `Task assigned to ${assignee.name} (${assignee.role || 'STAFF'})`
        : `Task unassigned`;

    task.activityLog.push({
        id: `act-${Date.now()}`,
        action: 'ASSIGNED',
        details,
        performedBy: performedBy || 'Admin User',
        performedByRole: performedByRole || 'ADMIN',
        timestamp: now
    });

    // Notify client and assigned staff
    if (!db.notifications) db.notifications = [];
    if (assignee && assignee.id) {
        db.notifications.unshift({
            id: `notif-${Date.now()}-1`,
            clientId: assignee.id,
            title: `Assigned Task: ${task.ticketNumber}`,
            message: `You have been assigned to handle: ${task.title}`,
            type: 'TASK_ASSIGNED',
            relatedId: task.id,
            link: '/staff/dashboard.html?tab=tasks',
            priority: 'Warning',
            timestamp: now,
            readBy: []
        });
    }

    if (task.clientId && assignee) {
        db.notifications.unshift({
            id: `notif-${Date.now()}-2`,
            clientId: task.clientId,
            title: `Task Assigned: ${task.ticketNumber}`,
            message: `Your request is assigned to specialist ${assignee.name}.`,
            type: 'TASK_STATUS',
            relatedId: task.id,
            link: '/client/portal.html?tab=tasks',
            priority: 'Info',
            timestamp: now,
            readBy: []
        });
    }

    saveDb(db);
    res.json(task);
});

app.put('/api/tasks/:id/handover', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const now = Date.now();
    const { assignee, status, completedWork, nextSteps, performedBy, performedByRole } = req.body;

    const previousAssignee = task.assignedTo;
    const previousStatus = task.status;

    task.assignedTo = assignee || null;
    if (status && status.trim()) {
        task.status = status.trim();
        if (['COMPLETED', 'RESOLVED'].includes(task.status.toUpperCase())) {
            task.resolvedAt = now;
        }
    } else if (task.status === 'PENDING') {
        task.status = 'IN_PROGRESS';
    }
    task.updatedAt = now;

    const fromName = previousAssignee && previousAssignee.name ? previousAssignee.name : 'Unassigned';
    const toName = assignee && assignee.name ? assignee.name : 'Unassigned';

    let logDetails = `Handover from ${fromName} to ${toName}.`;
    if (completedWork && completedWork.trim()) logDetails += ` Completed: ${completedWork.trim()}.`;
    if (nextSteps && nextSteps.trim()) logDetails += ` Next: ${nextSteps.trim()}.`;

    if (!task.activityLog) task.activityLog = [];
    task.activityLog.push({
        id: `act-${Date.now()}`,
        action: 'HANDOVER',
        details: logDetails,
        performedBy: performedBy || fromName,
        performedByRole: performedByRole || 'STAFF',
        timestamp: now,
        fromAssignee: previousAssignee,
        toAssignee: assignee,
        completedWork,
        nextSteps,
        previousStatus,
        newStatus: task.status
    });

    // Add internal comment trail
    if (!task.comments) task.comments = [];
    let commentText = `🔄 **Task Handover Notice**\nHanded over from **${fromName}** to **${toName}**.\n`;
    if (completedWork && completedWork.trim()) {
        commentText += `\n**✓ Work Completed So Far:**\n${completedWork.trim()}\n`;
    }
    if (nextSteps && nextSteps.trim()) {
        commentText += `\n**→ Next Steps / Pending Action:**\n${nextSteps.trim()}`;
    }

    task.comments.push({
        id: `cmt-${Date.now()}`,
        authorId: previousAssignee ? previousAssignee.id : 'usr-staff',
        authorName: performedBy || fromName,
        authorRole: performedByRole || 'STAFF',
        authorAvatar: (performedBy || fromName).length >= 2 ? (performedBy || fromName).substring(0, 2).toUpperCase() : 'ST',
        text: commentText,
        isInternal: true,
        timestamp: now
    });

    // Notifications
    if (!db.notifications) db.notifications = [];
    if (assignee && assignee.id) {
        db.notifications.unshift({
            id: `notif-${Date.now()}-1`,
            clientId: assignee.id,
            title: `Task Handover: ${task.ticketNumber}`,
            message: `${fromName} handed over task '${task.title}' to you. Next action required.`,
            type: 'TASK_ASSIGNED',
            relatedId: task.id,
            link: '/staff/dashboard.html?tab=tasks',
            priority: 'Warning',
            timestamp: now,
            readBy: []
        });
    }

    saveDb(db);
    res.json(task);
});

app.put('/api/tasks/:id/status', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const now = Date.now();
    const { status, resolutionNotes, performedBy, performedByRole } = req.body;
    const oldStatus = task.status;

    task.status = status || task.status;
    task.updatedAt = now;

    if (['COMPLETED', 'RESOLVED'].includes(task.status.toUpperCase())) {
        task.resolvedAt = now;
        if (resolutionNotes) task.resolutionNotes = resolutionNotes;
    }

    task.activityLog.push({
        id: `act-${Date.now()}`,
        action: 'STATUS_CHANGED',
        details: `Status changed from ${oldStatus} to ${task.status}${resolutionNotes ? '. Notes: ' + resolutionNotes : ''}`,
        performedBy: performedBy || 'Staff User',
        performedByRole: performedByRole || 'STAFF',
        timestamp: now
    });

    // Notify client
    if (!db.notifications) db.notifications = [];
    if (task.clientId) {
        db.notifications.unshift({
            id: `notif-${Date.now()}`,
            clientId: task.clientId,
            title: `Task Status: ${task.ticketNumber}`,
            message: `Status of '${task.title}' updated to ${task.status}.`,
            type: 'TASK_STATUS',
            relatedId: task.id,
            link: '/client/portal.html?tab=tasks',
            priority: ['COMPLETED', 'RESOLVED'].includes(task.status.toUpperCase()) ? 'Info' : 'Warning',
            timestamp: now,
            readBy: []
        });
    }

    saveDb(db);
    res.json(task);
});

// PUT /api/tasks/:id/priority
app.put('/api/tasks/:id/priority', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const now = Date.now();
    const { priority, performedBy, performedByRole } = req.body;
    const oldPriority = task.priority || 'MEDIUM';

    task.priority = (priority || task.priority || 'MEDIUM').toUpperCase().trim();
    task.updatedAt = now;

    if (!task.activityLog) task.activityLog = [];
    task.activityLog.push({
        id: `act-${Date.now()}`,
        action: 'PRIORITY_CHANGED',
        details: `Priority changed from ${oldPriority} to ${task.priority}`,
        performedBy: performedBy || 'Staff Specialist',
        performedByRole: performedByRole || 'STAFF',
        timestamp: now
    });

    saveDb(db);
    res.json(task);
});

app.post('/api/tasks/:id/comments', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const now = Date.now();
    const { authorId, authorName, authorRole, authorAvatar, text, isInternal, attachments } = req.body;

    const newComment = {
        id: `cmt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        authorId: authorId || 'usr-user',
        authorName: authorName || 'User',
        authorRole: authorRole || 'STAFF',
        authorAvatar: authorAvatar || 'U',
        text: text || '',
        isInternal: !!isInternal,
        attachments: attachments || [],
        timestamp: now
    };

    if (!task.comments) task.comments = [];
    task.comments.push(newComment);
    task.updatedAt = now;

    if (authorRole === 'CLIENT' && task.status === 'WAITING_CLIENT_INPUT') {
        task.status = 'IN_PROGRESS';
    }

    task.activityLog.push({
        id: `act-${Date.now()}`,
        action: 'COMMENTED',
        details: `${isInternal ? '[Internal Note] ' : ''}${authorName || 'User'} replied: "${(text || '').slice(0, 40)}..."`,
        performedBy: authorName || 'User',
        performedByRole: authorRole || 'STAFF',
        timestamp: now
    });

    // Notify recipient if not internal
    if (!isInternal) {
        if (!db.notifications) db.notifications = [];
        if (authorRole === 'CLIENT') {
            if (task.assignedTo && task.assignedTo.id) {
                db.notifications.unshift({
                    id: `notif-${Date.now()}`,
                    clientId: task.assignedTo.id,
                    title: `Client Message on ${task.ticketNumber}`,
                    message: `${authorName}: ${text}`,
                    type: 'TASK_COMMENT',
                    relatedId: task.id,
                    link: `tasks.html?id=${task.id}`,
                    priority: 'Info',
                    timestamp: now,
                    readBy: []
                });
            }
            db.notifications.unshift({
                id: `notif-${Date.now()}-adm`,
                clientId: 'admin',
                title: `Client Message on ${task.ticketNumber}`,
                message: `${authorName} (${task.companyName || 'Client'}): ${text}`,
                type: 'TASK_COMMENT',
                relatedId: task.id,
                link: `tasks.html?id=${task.id}`,
                priority: 'Info',
                timestamp: now,
                readBy: []
            });
        } else if (authorRole !== 'CLIENT' && task.clientId) {
            db.notifications.unshift({
                id: `notif-${Date.now()}`,
                clientId: task.clientId,
                title: `Update on ${task.ticketNumber}`,
                message: `${authorName} replied to your task.`,
                type: 'TASK_COMMENT',
                relatedId: task.id,
                link: '/client/portal.html?tab=tasks',
                priority: 'Info',
                timestamp: now,
                readBy: []
            });
        }
    }

    saveDb(db);
    res.status(201).json(task);
});

app.post('/api/admin/intelligence/submit-address-change', (req, res) => {
    const db = getDb();
    if (!db.tasks) db.tasks = [];
    if (!db.notifications) db.notifications = [];

    const now = Date.now();
    const taskCount = db.tasks.length;
    const ticketNumber = `TSK-${1000 + taskCount + 1}`;
    const { userId, companyName, newAddress, effectiveDate, officeHours, addressProofDoc } = req.body;

    const displayCompName = companyName || '3B Trading & Consulting Pte. Ltd.';
    const clientName = userId && !userId.includes('@') ? userId : (displayCompName || 'Client');

    const newTask = {
        id: `tsk-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        ticketNumber,
        clientId: userId || 'C-1001',
        clientName: clientName,
        clientEmail: userId && userId.includes('@') ? userId : 'client@globalisor.com',
        companyName: displayCompName,
        title: `Change Registered Address to ${newAddress && newAddress.length > 35 ? newAddress.substring(0, 35) + '...' : (newAddress || 'New Address')}`,
        description: `Client requested Change of Registered Office Address via AI Chat Agent.\n\n• Company: ${displayCompName}\n• New Registered Address: ${newAddress || 'N/A'}\n• Effective Date: ${effectiveDate || 'Date of Resolution'}\n• Office Hours: ${officeHours || 'No change'}\n• Address Proof Document: ${addressProofDoc || 'Attached File'}`,
        type: 'CHANGE',
        category: 'Registered Address Change',
        priority: 'HIGH',
        status: 'PENDING',
        assignedTo: null,
        dueDate: 'Within 24 Hours',
        attachments: addressProofDoc ? [{ id: `att-${Date.now()}`, name: addressProofDoc, url: '', type: 'Address Proof', uploadedAt: now }] : [],
        comments: [],
        activityLog: [{
            id: `act-${Date.now()}`,
            action: 'CREATED',
            details: `Task raised via AI Chat Agent: Change of Address to ${newAddress}`,
            performedBy: clientName,
            performedByRole: 'CLIENT',
            timestamp: now
        }],
        createdAt: now,
        updatedAt: now
    };

    db.tasks.unshift(newTask);

    // Client notification
    db.notifications.unshift({
        id: `notif-${Date.now()}-client`,
        clientId: newTask.clientId,
        title: `Task Raised: ${ticketNumber}`,
        message: `Your request for Change of Address has been submitted as task ${ticketNumber}.`,
        type: 'TASK_CREATED',
        relatedId: newTask.id,
        link: '/client/portal.html?tab=tasks',
        priority: 'Info',
        timestamp: now,
        readBy: []
    });

    // Admin notification
    db.notifications.unshift({
        id: `notif-${Date.now()}-adm`,
        clientId: 'admin',
        title: `New Task Raised: ${ticketNumber}`,
        message: `${clientName} (${displayCompName}) requested Change of Registered Address: '${newAddress}'`,
        type: 'TASK_CREATED',
        relatedId: newTask.id,
        link: `tasks.html?id=${newTask.id}`,
        priority: 'High',
        timestamp: now,
        readBy: []
    });

    saveDb(db);
    res.json({
        status: 'SUCCESS',
        message: 'Change of registered office address request submitted to Admin.',
        ticketNumber: ticketNumber,
        taskId: newTask.id,
        newAddress,
        effectiveDate,
        officeHours,
        addressProofDoc
    });
});

app.delete('/api/tasks/:id', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const status = (task.status || 'PENDING').toUpperCase();
    if (status !== 'PENDING') {
        return res.status(400).json({ 
            error: `Task cannot be deleted because it has already moved past the initial stage. Current status: ${status}` 
        });
    }

    db.tasks.splice(taskIndex, 1);
    saveDb(db);
    res.json({ success: true, message: 'Task deleted' });
});

// GET /api/tasks/reminders/due
app.get('/api/tasks/reminders/due', (req, res) => {
    const db = getDb();
    const now = Date.now();
    const tasks = db.tasks || [];
    const staffId = req.query.staffId;
    const due = tasks.filter(t => {
        if (!t.reminderDateTime) return false;
        const status = (t.reminderStatus || 'PENDING').toUpperCase();
        if (status === 'COMPLETED' || status === 'CANCELLED') return false;

        if (staffId && staffId.trim()) {
            const target = staffId.trim().toLowerCase();
            const ref = t.reminderAssignedTo || t.assignedTo;
            if (ref) {
                const idMatch = ref.id && ref.id.toLowerCase() === target;
                const emailMatch = ref.email && ref.email.toLowerCase() === target;
                const nameMatch = ref.name && ref.name.toLowerCase().includes(target);
                if (!idMatch && !emailMatch && !nameMatch) return false;
            } else {
                return false;
            }
        }

        try {
            const dtStr = t.reminderDateTime.trim();
            let remTime = 0;
            if (/^\d+$/.test(dtStr)) {
                remTime = parseInt(dtStr, 10);
            } else {
                remTime = new Date(dtStr).getTime();
            }
            return !isNaN(remTime) && remTime <= (now + 300000);
        } catch (e) {
            return true;
        }
    });
    res.json(due);
});

// PUT /api/tasks/:id/reminder
app.put('/api/tasks/:id/reminder', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const now = Date.now();
    const { reminderDateTime, reminderNote, reminderAssignedTo, performedBy, performedByRole } = req.body;

    task.reminderDateTime = reminderDateTime;
    task.reminderNote = reminderNote;
    task.reminderStatus = 'PENDING';
    task.reminderAssignedTo = reminderAssignedTo || task.assignedTo || null;
    task.updatedAt = now;

    const staffName = task.reminderAssignedTo?.name;
    const staffPart = staffName ? ` (Assigned to: ${staffName})` : '';

    if (!task.activityLog) task.activityLog = [];
    task.activityLog.push({
        id: `act-${Date.now()}`,
        action: 'REMINDER_SET',
        details: `Scheduled next follow-up reminder for ${reminderDateTime}${staffPart}${reminderNote ? ` ('${reminderNote}')` : ''}`,
        performedBy: performedBy || 'Staff User',
        performedByRole: performedByRole || 'STAFF',
        timestamp: now
    });

    if (!task.comments) task.comments = [];
    task.comments.push({
        id: `cmt-${Date.now()}`,
        authorName: performedBy || 'Staff User',
        authorRole: performedByRole || 'STAFF',
        authorAvatar: 'RM',
        text: `⏰ Next Follow-up Reminder Scheduled:\n${reminderDateTime}${staffName ? `\nStaff: ${staffName}` : ''}${reminderNote ? `\nNote: ${reminderNote}` : ''}`,
        isInternal: true,
        timestamp: now
    });

    saveDb(db);
    res.json(task);
});

// PUT /api/tasks/:id/reminder/complete
app.put('/api/tasks/:id/reminder/complete', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const now = Date.now();
    const { actionNotes, performedBy, performedByRole } = req.body;

    task.reminderStatus = 'COMPLETED';
    task.reminderCompletedAt = now;
    task.reminderCompletedBy = performedBy || 'Staff User';
    task.reminderActionNotes = actionNotes || '';
    task.updatedAt = now;

    if (!task.activityLog) task.activityLog = [];
    task.activityLog.push({
        id: `act-${Date.now()}`,
        action: 'REMINDER_ATTENDED',
        details: `Follow-up reminder attended & completed. Action Taken: ${actionNotes || 'No notes'}`,
        performedBy: performedBy || 'Staff User',
        performedByRole: performedByRole || 'STAFF',
        timestamp: now
    });

    if (!task.comments) task.comments = [];
    task.comments.push({
        id: `cmt-${Date.now()}`,
        authorName: performedBy || 'Staff User',
        authorRole: performedByRole || 'STAFF',
        authorAvatar: 'RM',
        text: `✅ Follow-up Attended & Completed by ${performedBy || 'Staff User'}\nAction Taken: ${actionNotes || 'Completed'}`,
        isInternal: true,
        timestamp: now
    });

    saveDb(db);
    res.json(task);
});

// PUT /api/tasks/:id/reminder/reschedule
app.put('/api/tasks/:id/reminder/reschedule', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    const now = Date.now();
    const { newReminderDateTime, rescheduleReason, reminderAssignedTo, performedBy, performedByRole } = req.body;
    const oldTime = task.reminderDateTime;

    task.reminderDateTime = newReminderDateTime;
    task.reminderStatus = 'PENDING';
    task.reminderRescheduledAt = now;
    task.reminderRescheduledBy = performedBy || 'Staff User';
    if (rescheduleReason && rescheduleReason.trim()) {
        task.reminderNote = rescheduleReason.trim();
    }
    if (reminderAssignedTo) {
        task.reminderAssignedTo = reminderAssignedTo;
    }
    task.updatedAt = now;

    const staffName = task.reminderAssignedTo?.name;
    const staffPart = staffName ? ` (Assigned to: ${staffName})` : '';

    if (!task.activityLog) task.activityLog = [];
    task.activityLog.push({
        id: `act-${Date.now()}`,
        action: 'REMINDER_RESCHEDULED',
        details: `Follow-up reminder rescheduled from ${oldTime} to ${newReminderDateTime}${staffPart}${rescheduleReason ? `. Reason: ${rescheduleReason}` : ''}`,
        performedBy: performedBy || 'Staff User',
        performedByRole: performedByRole || 'STAFF',
        timestamp: now
    });

    if (!task.comments) task.comments = [];
    task.comments.push({
        id: `cmt-${Date.now()}`,
        authorName: performedBy || 'Staff User',
        authorRole: performedByRole || 'STAFF',
        authorAvatar: 'RM',
        text: `🔄 Follow-up Rescheduled to ${newReminderDateTime} by ${performedBy || 'Staff User'}${staffName ? `\nStaff: ${staffName}` : ''}${rescheduleReason ? `\nReason: ${rescheduleReason}` : ''}`,
        isInternal: true,
        timestamp: now
    });

    saveDb(db);
    res.json(task);
});

// PUT /api/tasks/:id (Generic update)
app.put('/api/tasks/:id', (req, res) => {
    const db = getDb();
    const taskIndex = (db.tasks || []).findIndex(t => t.id === req.params.id || t.ticketNumber === req.params.id);
    if (taskIndex === -1) return res.status(404).json({ error: 'Task not found' });

    const task = db.tasks[taskIndex];
    Object.assign(task, req.body, { updatedAt: Date.now() });
    saveDb(db);
    res.json(task);
});

// =============================================================

// GET /api/utils/postal-lookup & /api/requirements/public/postal-lookup → automatic Singapore (OneMap) & international postal lookup
app.get(['/api/utils/postal-lookup', '/api/requirements/public/postal-lookup'], async (req, res) => {
    const rawPostal = String(req.query.postalCode || req.query.postal || '').trim();
    const country = String(req.query.country || '').trim();
    if (!rawPostal) return res.status(400).json({ found: false, error: 'Missing postal parameter' });

    const SG_FALLBACK = {
        '079903': { blk: '10', road: 'ANSON ROAD', building: 'INTERNATIONAL PLAZA' },
        '068895': { blk: '138', road: 'ROBINSON ROAD', building: 'OXLEY TOWER' },
        '018956': { blk: '10', road: 'MARINA BOULEVARD', building: 'MARINA BAY FINANCIAL CENTRE' },
        '018989': { blk: '8', road: 'MARINA VIEW', building: 'ASIA SQUARE TOWER 1' },
        '049315': { blk: '1', road: 'RAFFLES PLACE', building: 'ONE RAFFLES PLACE' },
        '088535': { blk: '128', road: 'TANJONG PAGAR ROAD', building: '' },
        '238823': { blk: '391', road: 'ORCHARD ROAD', building: 'NGEE ANN CITY' },
        '408600': { blk: '10', road: 'EUNOS ROAD 8', building: 'SINGPOST CENTRE' },
        '569933': { blk: '53', road: 'ANG MO KIO AVENUE 3', building: 'AMK HUB' }
    };

    if (/^\d{6}$/.test(rawPostal) && (!country || /singapore|^sg$/i.test(country))) {
        try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 3500);
            const r = await fetch(`https://www.onemap.gov.sg/api/common/elastic/search?searchVal=${encodeURIComponent(rawPostal)}&returnGeom=N&getAddrDetails=Y`, { signal: ctrl.signal });
            clearTimeout(timer);
            if (r.ok) {
                const d = await r.json();
                const hit = d?.results?.[0];
                if (hit) {
                    const bld = hit.BUILDING && hit.BUILDING !== 'NIL' ? hit.BUILDING : '';
                    const line = [hit.BLK_NO, hit.ROAD_NAME].filter(Boolean).join(' ') + (bld ? ' ' + bld : '');
                    return res.json({
                        found: true,
                        postalCode: rawPostal,
                        street: line || hit.ADDRESS || '',
                        building: bld,
                        block: hit.BLK_NO || '',
                        road: hit.ROAD_NAME || '',
                        country: 'Singapore',
                        source: 'onemap'
                    });
                }
            }
        } catch (_) {}

        const fb = SG_FALLBACK[rawPostal];
        if (fb) {
            const line = [fb.blk, fb.road].filter(Boolean).join(' ') + (fb.building ? ' ' + fb.building : '');
            return res.json({
                found: true,
                postalCode: rawPostal,
                street: line,
                building: fb.building,
                block: fb.blk,
                road: fb.road,
                country: 'Singapore',
                source: 'fallback'
            });
        }
        return res.json({ found: false, postalCode: rawPostal });
    }

    if (/^\d{5}$/.test(rawPostal) && /united states|^us$|^usa$/i.test(country)) {
        try {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 3500);
            const r = await fetch(`https://api.zippopotam.us/us/${rawPostal}`, { signal: ctrl.signal });
            clearTimeout(timer);
            if (r.ok) {
                const d = await r.json();
                const place = d?.places?.[0];
                if (place) {
                    return res.json({
                        found: true,
                        postalCode: rawPostal,
                        street: `${place['place name']}, ${place['state abbreviation']}`,
                        country: 'United States',
                        source: 'zippopotam'
                    });
                }
            }
        } catch (_) {}
    }

    res.json({ found: false, postalCode: rawPostal });
});

app.get(/^\/admin(\/.*)?$/, (req, res) => {
    res.sendFile(path.join(__dirname, 'admin', 'dashboard.html'));
});
