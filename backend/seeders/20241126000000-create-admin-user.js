'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
    async up(queryInterface, Sequelize) {
        // Check if admin user already exists
        const existingAdmin = await queryInterface.sequelize.query(
            'SELECT id FROM users WHERE email = "admin@example.com" LIMIT 1',
            { type: Sequelize.QueryTypes.SELECT }
        );

        if (existingAdmin.length === 0) {
            // Hash password
            const hashedPassword = await bcrypt.hash('admin123', 10);

            await queryInterface.bulkInsert('users', [
                {
                    id: 1,
                    nama_lengkap: 'Administrator',
                    username: 'admin',
                    email: 'admin@example.com',
                    no_handphone: '081234567890',
                    alamat: 'Jakarta, Indonesia',
                    pendidikan_terakhir: 'S1 Sistem Informasi',
                    password_hash: hashedPassword,
                    role: 'admin',
                    is_verified: true,
                    verification_token: null,
                    verification_expiry: null,
                    createdAt: new Date(),
                    updatedAt: new Date()
                }
            ]);

            console.log('✅ Admin user created successfully');
            console.log('� Username: admin');
            console.log('�📧 Email: admin@example.com');
            console.log('🔑 Password: admin123');
        } else {
            console.log('ℹ️  Admin user already exists');
        }
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('users', {
            email: 'admin@example.com'
        });
    }
};
