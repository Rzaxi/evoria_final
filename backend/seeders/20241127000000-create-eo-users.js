'use strict';

const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
    async up(queryInterface, Sequelize) {
        // Hash password untuk EO users
        const hashedPassword = await bcrypt.hash('eo123456', 10);

        await queryInterface.bulkInsert('Users', [
            {
                nama_lengkap: 'Sari Eventindo',
                email: 'sari.pro@gmail.com',
                password_hash: hashedPassword,
                role: 'eo',
                no_handphone: '081234567890',
                alamat: 'Jl. Sudirman No. 123, Jakarta Pusat',
                pendidikan_terakhir: 'S1 Manajemen Event',
                is_verified: true,
                createdAt: new Date(),
                updatedAt: new Date()
            },
            {
                nama_lengkap: 'Tech Event Indonesia',
                email: 'tech.event@gmail.com',
                password_hash: hashedPassword,
                role: 'eo',
                no_handphone: '081234567891',
                alamat: 'Jl. Gatot Subroto No. 456, Jakarta Selatan',
                pendidikan_terakhir: 'S1 Teknik Informatika',
                is_verified: true,
                createdAt: new Date(),
                updatedAt: new Date()
            }
        ], {});

        console.log('✅ Event Organizer users created successfully!');
        console.log('👤 EO 1: sari.pro@gmail.com / eo123456');
        console.log('👤 EO 2: tech.event@gmail.com / eo123456');
        console.log('💼 Ready for event creation');
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.bulkDelete('Users', {
            email: {
                [Sequelize.Op.in]: [
                    'sari.pro@gmail.com',
                    'tech.event@gmail.com'
                ]
            }
        }, {});
    }
};
