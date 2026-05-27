const orderService = require('../services/orderService');

const listAllOrders = async (req, res) => {
    try {
        const orders = await orderService.listAllOrders();
        return res.status(200).json({
            message: 'Lấy danh sách đơn hàng thành công.',
            data: orders
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const orderId = Number(req.params.id);
        const { status } = req.body;

        if (!status) {
            return res.status(400).json({ message: 'Thiếu trạng thái đơn hàng.' });
        }

        const order = await orderService.updateOrderStatus(orderId, status);
        return res.status(200).json({
            message: 'Cập nhật trạng thái đơn hàng thành công.',
            data: order
        });
    } catch (error) {
        if (error.message === 'ORDER_NOT_FOUND') {
            return res.status(404).json({ message: 'Không tìm thấy đơn hàng.' });
        }
        if (error.message === 'INVALID_STATUS') {
            return res.status(400).json({ message: 'Trạng thái không hợp lệ.' });
        }
        if (error.message === 'INVALID_TRANSITION') {
            return res.status(400).json({ message: 'Không thể chuyển trạng thái này.' });
        }
        if (error.message === 'CANNOT_UPDATE') {
            return res.status(400).json({ message: 'Không thể cập nhật đơn hàng hiện tại.' });
        }
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

module.exports = {
    listAllOrders,
    updateOrderStatus
};
