const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const OrderStatusHistory = sequelize.define('OrderStatusHistory', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    orderId: { type: DataTypes.INTEGER, allowNull: false },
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
        allowNull: false
    },
    note: { type: DataTypes.STRING }
}, {
    tableName: 'order_status_history',
    timestamps: true
});

module.exports = OrderStatusHistory;
