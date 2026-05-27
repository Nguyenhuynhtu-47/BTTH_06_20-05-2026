const orderService = require('../services/orderService');

const createOrder = async (req, res) => {
    try {
        const { customerName, phone, address, note, paymentMethod, itemIds } = req.body;

        if (!customerName || !phone || !address) {
            return res.status(400).json({ message: 'Vui lòng cung cấp đủ thông tin giao hàng.' });
        }

        if (paymentMethod && paymentMethod !== 'COD') {
            return res.status(400).json({ message: 'Hiện chỉ hỗ trợ thanh toán COD.' });
        }

        const order = await orderService.createOrderFromCart(req.user.id, {
            customerName,
            phone,
            address,
            note,
            paymentMethod: paymentMethod || 'COD',
            itemIds
        });

        return res.status(201).json({
            message: 'Đặt hàng thành công.',
            data: order
        });
    } catch (error) {
        if (error.message === 'CART_EMPTY') {
            return res.status(400).json({ message: 'Giỏ hàng đang trống.' });
        }
        if (error.message === 'INSUFFICIENT_STOCK') {
            return res.status(400).json({ message: 'Sản phẩm không đủ tồn kho.' });
        }
        if (error.message === 'PRODUCT_NOT_FOUND') {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
        }
        if (error.message === 'INVALID_QUANTITY') {
            return res.status(400).json({ message: 'Số lượng sản phẩm không hợp lệ.' });
        }
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const listOrders = async (req, res) => {
    try {
        const orders = await orderService.listOrders(req.user.id);
        return res.status(200).json({
            message: 'Lấy lịch sử đơn hàng thành công.',
            data: orders
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const getOrderDetail = async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const order = await orderService.getOrderDetail(req.user.id, orderId);

        if (!order) {
            return res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
        }

        return res.status(200).json({
            message: 'Lấy chi tiết đơn hàng thành công.',
            data: order
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const cancelOrder = async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const order = await orderService.cancelOrder(req.user.id, orderId);

        return res.status(200).json({
            message: 'Cập nhật trạng thái đơn hàng thành công.',
            data: order
        });
    } catch (error) {
        if (error.message === 'ORDER_NOT_FOUND') {
            return res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
        }
        if (error.message === 'CANCEL_WINDOW_EXPIRED') {
            return res.status(400).json({ message: 'Đã quá 30 phút, không thể hủy đơn.' });
        }
        if (error.message === 'ALREADY_REQUESTED') {
            return res.status(400).json({ message: 'Đơn hàng đã gửi yêu cầu hủy.' });
        }
        if (error.message === 'CANNOT_CANCEL') {
            return res.status(400).json({ message: 'Không thể hủy đơn hàng ở trạng thái hiện tại.' });
        }
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

module.exports = {
    createOrder,
    listOrders,
    getOrderDetail,
    cancelOrder
};
