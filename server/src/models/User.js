const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userType: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '用户类型: 1-生产企业, 2-合作社, 3-农户, 4-收购单位, 5-屠宰经营者',
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '主体名称/个人姓名',
  },
  phone: {
    type: DataTypes.STRING(20),
    unique: true,
    comment: '联系电话',
  },
  address: {
    type: DataTypes.STRING(500),
    comment: '地址',
  },
  creditCode: {
    type: DataTypes.STRING(50),
    comment: '统一社会信用代码（企业/合作社）',
  },
  idCard: {
    type: DataTypes.STRING(20),
    comment: '身份证号（个人）',
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态: 0-禁用, 1-正常',
  },
}, {
  tableName: 'user_info',
});

module.exports = User;
