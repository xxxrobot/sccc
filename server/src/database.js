const { Sequelize } = require('sequelize');
const path = require('path');
const { dataDir } = require('./paths');

const DB_PATH = path.join(dataDir, 'certificate.db');

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: DB_PATH,
  logging: false,
  define: {
    timestamps: true,
    underscored: true,
  },
});

module.exports = sequelize;
