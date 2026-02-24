import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
    const email = 'superadmin@admin.com';
    const role = 'superadmin';

    // Check if superadmin already exists
    const existingAdmin = await prisma.user.findFirst({
        where: {
            OR: [
                { email },
                { role }
            ]
        }
    });

    if (existingAdmin) {
        console.log('Super admin already exists:', existingAdmin.email);
        return;
    }

    // Create superadmin
    const hashedPassword = await bcrypt.hash('superadmin123', 10); // Default password

    const superAdmin = await prisma.user.create({
        data: {
            email,
            password: hashedPassword,
            role
        }
    });

    console.log('Super admin created successfully:', superAdmin.email);
    console.log('Please change the default password after login.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
