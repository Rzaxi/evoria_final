'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        try {
            // Check if foreign key exists before dropping
            const [results] = await queryInterface.sequelize.query(`
                SELECT CONSTRAINT_NAME 
                FROM information_schema.KEY_COLUMN_USAGE 
                WHERE TABLE_SCHEMA = DATABASE()
                AND TABLE_NAME = 'invoices' 
                AND COLUMN_NAME = 'registration_id'
                AND REFERENCED_TABLE_NAME IS NOT NULL;
            `);

            // Drop existing foreign key if found
            if (results.length > 0) {
                const constraintName = results[0].CONSTRAINT_NAME;
                await queryInterface.sequelize.query(`
                    ALTER TABLE invoices 
                    DROP FOREIGN KEY ${constraintName};
                `);
                console.log(`Dropped existing foreign key: ${constraintName}`);
            }

            // Add the correct foreign key constraint
            await queryInterface.sequelize.query(`
                ALTER TABLE invoices
                ADD CONSTRAINT invoices_registration_id_fk
                FOREIGN KEY (registration_id) 
                REFERENCES eventregistrations(id)
                ON DELETE CASCADE
                ON UPDATE CASCADE;
            `);

            console.log('✅ Fixed invoices foreign key constraint');
        } catch (error) {
            console.log('⚠️ Foreign key fix skipped:', error.message);
            // Continue migration even if FK fix fails
        }
    },

    async down(queryInterface, Sequelize) {
        // Revert back
        await queryInterface.sequelize.query(`
            ALTER TABLE invoices 
            DROP FOREIGN KEY invoices_registration_id_fk;
        `);

        await queryInterface.sequelize.query(`
            ALTER TABLE invoices
            ADD CONSTRAINT invoices_ibfk_11
            FOREIGN KEY (registration_id) 
            REFERENCES event_registrations(id)
            ON DELETE CASCADE
            ON UPDATE CASCADE;
        `);
    }
};
