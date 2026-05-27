const { Op } = require('sequelize');
const sequelize = require('../config/db');
const {
    Order,
    OrderItem,
    OrderStatusHistory,
    Cart,
    CartItem,
    Product,
    ProductImage,
    Category,
    Brand,
    User
} = require('../models');

const AUTO_CONFIRM_MINUTES = 30;
const CANCEL_MINUTES = 30;

const buildOrderInclude = () => [
    {
        model: User,
        attributes: ['id', 'email', 'fullName', 'phone']
    },
    {
        model: OrderItem,
        as: 'items',
        include: [
            {
                model: Product,
                include: [
                    { model: Category, attributes: ['id', 'name', 'slug'] },
                    { model: Brand, attributes: ['id', 'name', 'slug'] },
                    { model: ProductImage, as: 'images', attributes: ['id', 'imageUrl'] }
                ]
            }
        ]
    },
    {
        model: OrderStatusHistory,
        as: 'history',
        order: [['createdAt', 'ASC']]
    }
];

const createHistory = async (orderId, status, note, transaction) => OrderStatusHistory.create({
    orderId,
    status,
    note
}, { transaction });

const applyAutoConfirm = async (orders) => {
    const threshold = new Date(Date.now() - AUTO_CONFIRM_MINUTES * 60 * 1000);

    const targets = orders.filter((order) =>
        order.status === 'NEW' && order.createdAt <= threshold
    );

    if (!targets.length) return;

    await Promise.all(targets.map(async (order) => {
        await order.update({ status: 'CONFIRMED' });
        const history = await createHistory(
            order.id,
            'CONFIRMED',
            'Xác nhận đơn tự động sau 30 phút.'
        );
        if (order.history) {
            order.history.push(history);
        }
    }));
};

const getCartSnapshot = async (userId) => {
    const cart = await Cart.findOne({
        where: { userId },
        include: [
            {
                model: CartItem,
                as: 'items',
                include: [
                    {
                        model: Product,
                        include: [
                            { model: ProductImage, as: 'images', attributes: ['id', 'imageUrl'] }
                        ]
                    }
                ]
            }
        ]
    });

    if (!cart || !cart.items?.length) {
        throw new Error('CART_EMPTY');
    }

    return cart;
};

const createOrderFromCart = async (userId, payload) => {
    const cart = await getCartSnapshot(userId);
    const items = cart.items || [];
    const selectedIds = Array.isArray(payload.itemIds) ? payload.itemIds.map(Number) : [];
    const filteredItems = selectedIds.length
        ? items.filter((item) => selectedIds.includes(item.id))
        : items;

    if (!filteredItems.length) {
        throw new Error('CART_EMPTY');
    }

    const orderItems = filteredItems.map((item) => {
        const product = item.Product;
        if (!product) {
            throw new Error('PRODUCT_NOT_FOUND');
        }

        const unitPrice = Number(product.salePrice || product.price);
        const quantity = Number(item.quantity || 0);

        if (quantity <= 0) {
            throw new Error('INVALID_QUANTITY');
        }

        if (product.stock < quantity) {
            throw new Error('INSUFFICIENT_STOCK');
        }

        return {
            product,
            productId: product.id,
            productName: product.name,
            unitPrice,
            quantity,
            totalPrice: unitPrice * quantity
        };
    });

    const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const shippingFee = 0;
    const totalAmount = subtotal + shippingFee;

    const orderNumber = `GD${Date.now()}${Math.floor(Math.random() * 1000)}`;

    const orderPayload = {
        userId,
        orderNumber,
        status: 'NEW',
        paymentMethod: payload.paymentMethod || 'COD',
        paymentStatus: 'UNPAID',
        customerName: payload.customerName,
        phone: payload.phone,
        address: payload.address,
        note: payload.note || null,
        subtotal,
        shippingFee,
        totalAmount
    };

    return sequelize.transaction(async (transaction) => {
        const order = await Order.create(orderPayload, { transaction });

        await OrderItem.bulkCreate(
            orderItems.map((item) => ({
                orderId: order.id,
                productId: item.productId,
                productName: item.productName,
                unitPrice: item.unitPrice,
                quantity: item.quantity,
                totalPrice: item.totalPrice
            })),
            { transaction }
        );

        await createHistory(order.id, 'NEW', 'Đơn hàng mới.', transaction);

        for (const item of orderItems) {
            await item.product.update(
                {
                    stock: item.product.stock - item.quantity,
                    sold: item.product.sold + item.quantity
                },
                { transaction }
            );
        }

        if (selectedIds.length) {
            await CartItem.destroy({
                where: { cartId: cart.id, id: { [Op.in]: selectedIds } },
                transaction
            });
        } else {
            await CartItem.destroy({ where: { cartId: cart.id }, transaction });
        }

        return Order.findByPk(order.id, { include: buildOrderInclude(), transaction });
    });
};

const listOrders = async (userId) => {
    const orders = await Order.findAll({
        where: { userId },
        include: buildOrderInclude(),
        order: [['createdAt', 'DESC']]
    });

    await applyAutoConfirm(orders);

    return orders;
};

const getOrderDetail = async (userId, orderId) => {
    const order = await Order.findOne({
        where: { id: orderId, userId },
        include: buildOrderInclude()
    });

    if (!order) {
        return null;
    }

    await applyAutoConfirm([order]);

    return order;
};

const cancelOrder = async (userId, orderId) => {
    const order = await Order.findOne({
        where: { id: orderId, userId },
        include: buildOrderInclude()
    });

    if (!order) {
        throw new Error('ORDER_NOT_FOUND');
    }

    const now = new Date();
    const deadline = new Date(order.createdAt.getTime() + CANCEL_MINUTES * 60 * 1000);

    if (order.status === 'PREPARING') {
        await order.update({ status: 'CANCEL_REQUESTED' });
        const history = await createHistory(order.id, 'CANCEL_REQUESTED', 'Khách hàng gửi yêu cầu hủy.');
        if (order.history) {
            order.history.push(history);
        }
        return order;
    }

    if (now > deadline) {
        throw new Error('CANCEL_WINDOW_EXPIRED');
    }

    if (['NEW', 'CONFIRMED'].includes(order.status)) {
        await order.update({ status: 'CANCELED' });
        const history = await createHistory(order.id, 'CANCELED', 'Khách hàng đã hủy đơn.');
        if (order.history) {
            order.history.push(history);
        }
        return order;
    }

    if (order.status === 'CANCEL_REQUESTED') {
        throw new Error('ALREADY_REQUESTED');
    }

    throw new Error('CANNOT_CANCEL');
};

const listAllOrders = async () => {
    const orders = await Order.findAll({
        include: buildOrderInclude(),
        order: [['createdAt', 'DESC']]
    });

    await applyAutoConfirm(orders);

    return orders;
};

const updateOrderStatus = async (orderId, status) => {
    const allowedStatuses = ['CONFIRMED', 'PREPARING', 'SHIPPING', 'DELIVERED', 'CANCELED'];
    if (!allowedStatuses.includes(status)) {
        throw new Error('INVALID_STATUS');
    }

    const order = await Order.findByPk(orderId, {
        include: buildOrderInclude()
    });

    if (!order) {
        throw new Error('ORDER_NOT_FOUND');
    }

    if (['CANCELED', 'DELIVERED'].includes(order.status)) {
        throw new Error('CANNOT_UPDATE');
    }

    const nextStatusMap = {
        NEW: ['CONFIRMED'],
        CONFIRMED: ['PREPARING'],
        PREPARING: ['SHIPPING'],
        SHIPPING: ['DELIVERED'],
        CANCEL_REQUESTED: ['CANCELED']
    };

    const allowedNext = nextStatusMap[order.status] || [];
    if (!allowedNext.includes(status)) {
        throw new Error('INVALID_TRANSITION');
    }

    await order.update({ status });
    let note = 'Admin cập nhật trạng thái.';
    if (order.status === 'CANCEL_REQUESTED' && status === 'CANCELED') {
        note = 'Admin xác nhận hủy đơn.';
    }
    const history = await createHistory(order.id, status, note);
    if (order.history) {
        order.history.push(history);
    }

    return order;
};

module.exports = {
    createOrderFromCart,
    listOrders,
    getOrderDetail,
    cancelOrder,
    listAllOrders,
    updateOrderStatus
};
