const User = require('./User');
const Otp = require('./OTP');
const Category = require('./Category');
const Brand = require('./Brand');
const Product = require('./Product');
const ProductImage = require('./ProductImage');
const Cart = require('./Cart');
const CartItem = require('./CartItem');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const OrderStatusHistory = require('./OrderStatusHistory');

Category.hasMany(Product, { foreignKey: { name: 'categoryId', allowNull: false } });
Product.belongsTo(Category, { foreignKey: { name: 'categoryId', allowNull: false } });

Brand.hasMany(Product, { foreignKey: { name: 'brandId', allowNull: false } });
Product.belongsTo(Brand, { foreignKey: { name: 'brandId', allowNull: false } });

Product.hasMany(ProductImage, {
    foreignKey: { name: 'productId', allowNull: false },
    as: 'images'
});
ProductImage.belongsTo(Product, {
    foreignKey: { name: 'productId', allowNull: false },
    as: 'product'
});

User.hasOne(Cart, { foreignKey: { name: 'userId', allowNull: false } });
Cart.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false } });

Cart.hasMany(CartItem, { foreignKey: { name: 'cartId', allowNull: false }, as: 'items' });
CartItem.belongsTo(Cart, { foreignKey: { name: 'cartId', allowNull: false }, as: 'cart' });

Product.hasMany(CartItem, { foreignKey: { name: 'productId', allowNull: false } });
CartItem.belongsTo(Product, { foreignKey: { name: 'productId', allowNull: false } });

User.hasMany(Order, { foreignKey: { name: 'userId', allowNull: false } });
Order.belongsTo(User, { foreignKey: { name: 'userId', allowNull: false } });

Order.hasMany(OrderItem, { foreignKey: { name: 'orderId', allowNull: false }, as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: { name: 'orderId', allowNull: false }, as: 'order' });

Product.hasMany(OrderItem, { foreignKey: { name: 'productId', allowNull: false } });
OrderItem.belongsTo(Product, { foreignKey: { name: 'productId', allowNull: false } });

Order.hasMany(OrderStatusHistory, { foreignKey: { name: 'orderId', allowNull: false }, as: 'history' });
OrderStatusHistory.belongsTo(Order, { foreignKey: { name: 'orderId', allowNull: false }, as: 'order' });

module.exports = {
    User,
    Otp,
    Category,
    Brand,
    Product,
    ProductImage,
    Cart,
    CartItem,
    Order,
    OrderItem,
    OrderStatusHistory
};
