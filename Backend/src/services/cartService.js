const { Cart, CartItem, Product, ProductImage, Category, Brand } = require('../models');

const buildCartResponse = (cart) => {
    const items = (cart?.items || []).map((item) => {
        const product = item.Product || null;
        const unitPrice = Number(item.unitPrice || 0);
        const quantity = Number(item.quantity || 0);
        const totalPrice = unitPrice * quantity;

        return {
            id: item.id,
            quantity,
            unitPrice,
            totalPrice,
            product
        };
    });

    const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

    return {
        id: cart?.id || null,
        items,
        subtotal,
        totalItems
    };
};

const getOrCreateCart = async (userId) => {
    const [cart] = await Cart.findOrCreate({
        where: { userId },
        defaults: { userId }
    });

    return cart;
};

const getCart = async (userId) => {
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
                            { model: Category, attributes: ['id', 'name', 'slug'] },
                            { model: Brand, attributes: ['id', 'name', 'slug'] },
                            { model: ProductImage, as: 'images', attributes: ['id', 'imageUrl'] }
                        ]
                    }
                ]
            }
        ],
        order: [[{ model: CartItem, as: 'items' }, 'createdAt', 'ASC']]
    });

    if (!cart) {
        const emptyCart = await getOrCreateCart(userId);
        emptyCart.items = [];
        return buildCartResponse(emptyCart);
    }

    return buildCartResponse(cart);
};

const addItem = async (userId, { productId, quantity }) => {
    const product = await Product.findByPk(productId);
    if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
    }

    if (product.stock <= 0) {
        throw new Error('OUT_OF_STOCK');
    }

    const cart = await getOrCreateCart(userId);
    const item = await CartItem.findOne({
        where: { cartId: cart.id, productId }
    });

    const requestedQty = Number(quantity || 1);
    const safeQty = Math.max(1, requestedQty);
    const maxQty = product.stock;
    const unitPrice = Number(product.salePrice || product.price);

    if (item) {
        const nextQty = Math.min(item.quantity + safeQty, maxQty);
        await item.update({ quantity: nextQty, unitPrice });
    } else {
        await CartItem.create({
            cartId: cart.id,
            productId,
            quantity: Math.min(safeQty, maxQty),
            unitPrice
        });
    }

    return getCart(userId);
};

const updateItem = async (userId, itemId, { quantity }) => {
    const cart = await getOrCreateCart(userId);
    const item = await CartItem.findOne({
        where: { id: itemId, cartId: cart.id }
    });

    if (!item) {
        throw new Error('ITEM_NOT_FOUND');
    }

    const product = await Product.findByPk(item.productId);
    if (!product) {
        throw new Error('PRODUCT_NOT_FOUND');
    }

    const requestedQty = Number(quantity || 1);
    if (requestedQty <= 0) {
        await item.destroy();
        return getCart(userId);
    }

    const maxQty = product.stock;
    const unitPrice = Number(product.salePrice || product.price);
    await item.update({ quantity: Math.min(requestedQty, maxQty), unitPrice });

    return getCart(userId);
};

const removeItem = async (userId, itemId) => {
    const cart = await getOrCreateCart(userId);
    await CartItem.destroy({ where: { id: itemId, cartId: cart.id } });
    return getCart(userId);
};

const clearCart = async (userId) => {
    const cart = await getOrCreateCart(userId);
    await CartItem.destroy({ where: { cartId: cart.id } });
    cart.items = [];
    return buildCartResponse(cart);
};

module.exports = {
    getCart,
    addItem,
    updateItem,
    removeItem,
    clearCart
};
