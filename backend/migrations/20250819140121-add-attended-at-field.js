'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Check if attended_at column already exists
    const tableDescription = await queryInterface.describeTable('EventRegistrations');

    if (!tableDescription.attended_at) {
      // Add attended_at column only if it doesn't exist
      await queryInterface.addColumn('EventRegistrations', 'attended_at', {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'Timestamp when participant attended the event'
      });
      console.log('✅ attended_at column added');
    } else {
      console.log('ℹ️  attended_at column already exists, skipping');
    }

    // Note: Status enum update moved to separate migration (20250820-add-status-to-eventregistrations.js)
    // This avoids dependency on status column that doesn't exist yet
  },

  async down(queryInterface, Sequelize) {
    // Remove attended_at column
    await queryInterface.removeColumn('EventRegistrations', 'attended_at');

    // Note: Status enum revert handled in separate migration rollback
  }
};
