const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Certificate = sequelize.define('Certificate', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  certNo: {
    type: DataTypes.STRING(64),
    unique: true,
    allowNull: false,
    comment: '合格证编号',
  },
  productName: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: '产品名称',
  },
  productCategory: {
    type: DataTypes.STRING(10),
    comment: '产品分类编码',
  },
  productQty: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    comment: '产品数量',
  },
  unit: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '计量单位',
  },
  origin: {
    type: DataTypes.STRING(500),
    allowNull: false,
    comment: '产地（具体到村）',
  },
  promiseContent: {
    type: DataTypes.TEXT,
    allowNull: false,
    comment: '承诺事项',
  },
  promiseBasis: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '承诺依据: 1-质量安全控制, 2-自行检测, 3-委托检测',
  },
  issuerId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    comment: '开具者ID',
  },
  issuerName: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '开具者名称',
  },
  issuerPhone: {
    type: DataTypes.STRING(20),
    comment: '开具者联系方式',
  },
  issueTime: {
    type: DataTypes.DATE,
    allowNull: false,
    comment: '开具时间',
  },
  validUntil: {
    type: DataTypes.DATE,
    comment: '有效期至',
  },
  qrCodeUrl: {
    type: DataTypes.STRING(500),
    comment: '二维码图片URL',
  },
  imageUrl: {
    type: DataTypes.STRING(500),
    comment: '合格证图片URL',
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态: 0-作废, 1-有效',
  },
}, {
  tableName: 'certificate',
});

module.exports = Certificate;
