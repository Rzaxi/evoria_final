'use strict';

module.exports = {
    async up(queryInterface, Sequelize) {
        await queryInterface.addColumn('users', 'username', {
            type: Sequelize.STRING,
            allowNull: true,
            unique: true,
            after: 'nama_lengkap'
        });
    },

    async down(queryInterface, Sequelize) {
        await queryInterface.removeColumn('users', 'username');
    }
};
