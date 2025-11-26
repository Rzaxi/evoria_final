'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        // Update the ENUM type to include new category options
        await queryInterface.sequelize.query(`
      ALTER TABLE events 
      MODIFY COLUMN kategori ENUM(
        'webinar',
        'bootcamp', 
        'pelatihan',
        'konser',
        'kompetisi',
        'seminar',
        'workshop',
        'lainnya'
      ) NOT NULL DEFAULT 'webinar'
    `);
    },

    async down(queryInterface, Sequelize) {
        // Revert back to original ENUM values
        await queryInterface.sequelize.query(`
      ALTER TABLE events 
      MODIFY COLUMN kategori ENUM(
        'webinar',
        'bootcamp',
        'pelatihan', 
        'konser',
        'kompetisi'
      ) NOT NULL DEFAULT 'webinar'
    `);
    }
};
