import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jwt-simple'; // we'll install this
import multer from 'multer';
import path from 'path';

dotenv.config();

const prisma = new PrismaClient();

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-12345';

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ----------------------------------------------------------------------
// Authentication Routes
// ----------------------------------------------------------------------

app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Check if user exists
        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) {
            // Mock Supabase error shape
            return res.status(400).json({ error: { message: 'Invalid credentials' } });
        }

        // Check pass
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ error: { message: 'Invalid credentials' } });
        }

        // Generate token payload (Supabase style)
        const payload = {
            sub: user.id,
            email: user.email,
            role: user.role,
            exp: Math.floor(Date.now() / 1000) + (60 * 60 * 24 * 7) // 7 days
        };

        const token = jwt.encode(payload, JWT_SECRET);

        // Return Supabase response shape for frontend compat
        res.json({
            data: {
                session: {
                    access_token: token,
                    user: {
                        id: user.id,
                        email: user.email,
                        role: user.role,
                    }
                }
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: { message: 'Internal server error' } });
    }
});

// Middleware to verify JWT
const authenticate = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
        return res.status(401).json({ error: { message: 'No token provided' } });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.decode(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ error: { message: 'Invalid token' } });
    }
};

app.get('/api/auth/me', authenticate, async (req: any, res) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.sub },
            select: { id: true, email: true, role: true }
        });

        if (!user) return res.status(404).json({ error: { message: 'User not found' } });

        res.json({ data: { user } });
    } catch (error) {
        res.status(500).json({ error: { message: 'Server error' } });
    }
});

// ----------------------------------------------------------------------
// REST API Routes (Tables)
// ----------------------------------------------------------------------

// Employees
app.get('/api/employees', authenticate, async (req, res) => {
    const employees = await prisma.employee.findMany();
    res.json({ data: employees });
});

app.post('/api/employees', authenticate, async (req, res) => {
    try {
        const employee = await prisma.employee.create({ data: req.body });
        res.json({ data: employee });
    } catch (error) {
        res.status(400).json({ error });
    }
});

app.put('/api/employees/:id', authenticate, async (req, res) => {
    try {
        const employee = await prisma.employee.update({
            where: { id: req.params.id },
            data: req.body
        });
        res.json({ data: employee });
    } catch (error) {
        res.status(400).json({ error });
    }
});

app.delete('/api/employees/:id', authenticate, async (req, res) => {
    await prisma.employee.delete({ where: { id: req.params.id } });
    res.json({ data: null, error: null });
});

// Employee Cards
app.get('/api/employee-cards', authenticate, async (req, res) => {
    const cards = await prisma.employeeCard.findMany({ include: { employee: true, cardType: true } });
    res.json({ data: cards });
});

app.post('/api/employee-cards', authenticate, async (req, res) => {
    try {
        const card = await prisma.employeeCard.create({ data: req.body });
        res.json({ data: card });
    } catch (error) {
        res.status(400).json({ error });
    }
});

app.put('/api/employee-cards/:id', authenticate, async (req, res) => {
    try {
        const card = await prisma.employeeCard.update({
            where: { id: req.params.id },
            data: req.body
        });
        res.json({ data: card });
    } catch (error) {
        res.status(400).json({ error });
    }
});

// Card Types
app.get('/api/card-types', authenticate, async (req, res) => {
    const items = await prisma.cardType.findMany();
    res.json({ data: items });
});
app.post('/api/card-types', authenticate, async (req, res) => {
    try {
        const item = await prisma.cardType.create({ data: req.body });
        res.json({ data: item });
    } catch (error) {
        res.status(400).json({ error });
    }
});
app.delete('/api/card-types/:id', authenticate, async (req, res) => {
    try {
        await prisma.cardType.delete({ where: { id: req.params.id } });
        res.json({ data: null });
    } catch (error) {
        res.status(400).json({ error });
    }
});

// Destruction Reasons
app.get('/api/destruction-reasons', authenticate, async (req, res) => {
    const items = await prisma.destructionReason.findMany();
    res.json({ data: items });
});
app.post('/api/destruction-reasons', authenticate, async (req, res) => {
    try {
        const item = await prisma.destructionReason.create({ data: req.body });
        res.json({ data: item });
    } catch (error) {
        res.status(400).json({ error });
    }
});
app.delete('/api/destruction-reasons/:id', authenticate, async (req, res) => {
    try {
        await prisma.destructionReason.delete({ where: { id: req.params.id } });
        res.json({ data: null });
    } catch (error) {
        res.status(400).json({ error });
    }
});


// Departments
app.get('/api/departments', authenticate, async (req, res) => {
    const items = await prisma.department.findMany();
    res.json({ data: items });
});
app.post('/api/departments', authenticate, async (req, res) => {
    const item = await prisma.department.create({ data: req.body });
    res.json({ data: item });
});
app.delete('/api/departments/:id', authenticate, async (req, res) => {
    await prisma.department.delete({ where: { id: req.params.id } });
    res.json({ data: null });
});

// Job Titles
app.get('/api/job-titles', authenticate, async (req, res) => {
    const items = await prisma.jobTitle.findMany();
    res.json({ data: items });
});
app.post('/api/job-titles', authenticate, async (req, res) => {
    const item = await prisma.jobTitle.create({ data: req.body });
    res.json({ data: item });
});
app.delete('/api/job-titles/:id', authenticate, async (req, res) => {
    await prisma.jobTitle.delete({ where: { id: req.params.id } });
    res.json({ data: null });
});

// Nationalities
app.get('/api/nationalities', authenticate, async (req, res) => {
    const items = await prisma.nationality.findMany();
    res.json({ data: items });
});
app.post('/api/nationalities', authenticate, async (req, res) => {
    const item = await prisma.nationality.create({ data: req.body });
    res.json({ data: item });
});
app.delete('/api/nationalities/:id', authenticate, async (req, res) => {
    await prisma.nationality.delete({ where: { id: req.params.id } });
    res.json({ data: null });
});

// Users
app.get('/api/users', authenticate, async (req, res) => {
    const users = await prisma.user.findMany({
        select: { id: true, email: true, role: true, createdAt: true }
    });
    // Format to match frontend UserWithRole expectation
    const formatted = users.map(u => ({
        id: u.id,
        email: u.email,
        role: u.role,
        role_id: null,
        created_at: u.createdAt
    }));
    res.json({ data: formatted });
});

app.post('/api/users', authenticate, async (req, res) => {
    const { email, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
        data: { email, password: hashedPassword, role: role || 'viewer' }
    });
    res.json({ data: user });
});

app.post('/api/users/:id/role', authenticate, async (req, res) => {
    try {
        const userToUpdate = await prisma.user.findUnique({ where: { id: req.params.id } });
        if (userToUpdate?.role === 'superadmin' || userToUpdate?.email === 'superadmin@admin.com') {
            return res.status(403).json({ error: { message: 'Cannot change role of super admin user' } });
        }
        const user = await prisma.user.update({
            where: { id: req.params.id },
            data: { role: req.body.role }
        });
        res.json({ data: user });
    } catch (error) {
        res.status(500).json({ error });
    }
});

app.delete('/api/users/:id', authenticate, async (req, res) => {
    try {
        const userToDel = await prisma.user.findUnique({ where: { id: req.params.id } });
        if (userToDel?.role === 'superadmin' || userToDel?.email === 'superadmin@admin.com') {
            return res.status(403).json({ error: { message: 'Cannot delete super admin user' } });
        }
        await prisma.user.delete({ where: { id: req.params.id } });
        res.json({ data: null });
    } catch (error) {
        res.status(500).json({ error });
    }
});

app.get('/api/public-employee/:id', async (req, res) => {
    try {
        const employee = await prisma.employee.findUnique({
            where: { id: req.params.id }
        });
        if (!employee) return res.status(404).json({ error: 'Not found' });

        // Map to expected snake_case properties by frontend RPC
        const mappedEmployee = {
            id: employee.id,
            name: employee.name,
            employeeNumber: employee.employeeNumber,
            department: employee.department,
            jobTitle: employee.jobTitle,
            photoUrl: employee.photoUrl,
            status: employee.status
        };

        res.json({ data: [mappedEmployee] }); // Array to match get_public_employee RPC
    } catch (error) {
        res.status(500).json({ error });
    }
});

// Employee Archives
app.get('/api/employee-archives/:employeeId', authenticate, async (req, res) => {
    const archives = await prisma.employeeArchive.findMany({
        where: { employeeId: req.params.employeeId },
        orderBy: { createdAt: 'desc' }
    });
    // Remap to match frontend schema expectations
    const formatted = archives.map(a => ({
        id: a.id,
        employee_id: a.employeeId,
        file_name: a.fileName,
        file_url: a.fileUrl,
        file_type: a.fileType,
        uploaded_by: a.uploadedBy,
        created_at: a.createdAt
    }));
    res.json({ data: formatted });
});

app.post('/api/employee-archives', authenticate, async (req, res) => {
    const { employee_id, file_name, file_url, file_type, uploaded_by } = req.body;
    const archive = await prisma.employeeArchive.create({
        data: {
            employeeId: employee_id,
            fileName: file_name,
            fileUrl: file_url,
            fileType: file_type,
            uploadedBy: uploaded_by
        }
    });
    res.json({
        data: {
            id: archive.id,
            employee_id: archive.employeeId,
            file_name: archive.fileName,
            file_url: archive.fileUrl,
            file_type: archive.fileType,
            uploaded_by: archive.uploadedBy,
            created_at: archive.createdAt
        }
    });
});

app.delete('/api/employee-archives/:id', authenticate, async (req, res) => {
    await prisma.employeeArchive.delete({ where: { id: req.params.id } });
    res.json({ data: null });
});


// ----------------------------------------------------------------------
// Storage/Uploads
// ----------------------------------------------------------------------
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

app.post('/api/upload', authenticate, upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: { message: 'No file uploaded' } });
    }

    // Return the path that can be used to access the file publicly
    const fileUrl = `/uploads/${req.file.filename}`;

    res.json({
        data: {
            path: req.file.filename,
            fullPath: fileUrl
        }
    });
});

// ----------------------------------------------------------------------
// Start Server
// ----------------------------------------------------------------------

// Create uploads dir if it doesn't exist
const fs = require('fs');
if (!fs.existsSync('./uploads')) {
    fs.mkdirSync('./uploads');
}

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

// Seed admin script helper route (ONLY FOR DEV)
// Usually you'd do this via a separate seed script, but adding here temporarily for quick setup
app.post('/api/setup-admin', async (req, res) => {
    try {
        const adminExists = await prisma.user.findFirst({ where: { role: 'admin' } });
        if (adminExists) return res.json({ message: 'Admin already exists' });

        const hashedPassword = await bcrypt.hash('12345678', 10);
        const admin = await prisma.user.create({
            data: {
                email: 'admin@admin.com',
                password: hashedPassword,
                role: 'admin'
            }
        });

        // Seed defaults individually to support SQLite
        await prisma.$transaction([
            prisma.cardType.create({ data: { name: 'Employee IC' } }),
            prisma.cardType.create({ data: { name: 'Contractor Pass' } })
        ]);

        await prisma.$transaction([
            prisma.department.create({ data: { name: 'HR' } }),
            prisma.department.create({ data: { name: 'IT' } }),
            prisma.department.create({ data: { name: 'Operations' } })
        ]);

        res.json({ message: 'Admin seeded', email: 'admin@admin.com', password: 'password' });
    } catch (err) {
        res.status(500).json({ error: err });
    }
});
