const cartService = require('../services/cartService');

const getCart = async (req, res) => {
    try {
        const cart = await cartService.getCart(req.user.id);
        return res.status(200).json({
            message: 'Lấy giỏ hàng thành công.',
            data: cart
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const addItem = async (req, res) => {
    try {
        const { productId, quantity } = req.body;
        const cart = await cartService.addItem(req.user.id, { productId, quantity });
        return res.status(200).json({
            message: 'Đã thêm sản phẩm vào giỏ hàng.',
            data: cart
        });
    } catch (error) {
        if (error.message === 'PRODUCT_NOT_FOUND') {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
        }
        if (error.message === 'OUT_OF_STOCK') {
            return res.status(400).json({ message: 'Sản phẩm đã hết hàng.' });
        }
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const updateItem = async (req, res) => {
    try {
        const itemId = Number(req.params.itemId);
        const { quantity } = req.body;
        const cart = await cartService.updateItem(req.user.id, itemId, { quantity });
        return res.status(200).json({
            message: 'Cập nhật giỏ hàng thành công.',
            data: cart
        });
    } catch (error) {
        if (error.message === 'ITEM_NOT_FOUND') {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm trong giỏ.' });
        }
        if (error.message === 'PRODUCT_NOT_FOUND') {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
        }
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const removeItem = async (req, res) => {
    try {
        const itemId = Number(req.params.itemId);
        const cart = await cartService.removeItem(req.user.id, itemId);
        return res.status(200).json({
            message: 'Đã xóa sản phẩm khỏi giỏ hàng.',
            data: cart
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const clearCart = async (req, res) => {
    try {
        const cart = await cartService.clearCart(req.user.id);
        return res.status(200).json({
            message: 'Đã làm trống giỏ hàng.',
            data: cart
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

module.exports = {
    getCart,
    addItem,
    updateItem,
    removeItem,
    clearCart
};
