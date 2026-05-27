const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Order = sequelize.define('Order', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    userId: { type: DataTypes.INTEGER, allowNull: false },
    orderNumber: { type: DataTypes.STRING, allowNull: false, unique: true },
    status: {
        type: DataTypes.ENUM(
            'NEW',
            'CONFIRMED',
            'PREPARING',
            'SHIPPING',
            'DELIVERED',
            'CANCEL_REQUESTED',
            'CANCELED'
        ),
        defaultValue: 'NEW'
    },
    paymentMethod: {
        type: DataTypes.ENUM('COD', 'WALLET'),
        defaultValue: 'COD'
    },
    paymentStatus: {
        type: DataTypes.ENUM('UNPAID', 'PAID'),
        defaultValue: 'UNPAID'
    },
    customerName: { type: DataTypes.STRING, allowNull: false },
    phone: { type: DataTypes.STRING, allowNull: false },
    address: { type: DataTypes.STRING, allowNull: false },
    note: { type: DataTypes.STRING },
    subtotal: { type: DataTypes.DECIMAL(12, 2), allowNull: false },
    shippingFee: { type: DataTypes.DECIMAL(12, 2), allowNull: false, defaultValue: 0 },
    totalAmount: { type: DataTypes.DECIMAL(12, 2), allowNull: false }
}, {
    tableName: 'orders',
    timestamps: true
});

module.exports = Order;
