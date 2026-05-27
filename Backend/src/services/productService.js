const { Op } = require('sequelize');
const { Product, Category, Brand, ProductImage } = require('../models');

const buildInclude = () => [
    {
        model: Category,
        attributes: ['id', 'name', 'slug']
    },
    {
        model: Brand,
        attributes: ['id', 'name', 'slug']
    },
    {
        model: ProductImage,
        as: 'images',
        attributes: ['id', 'imageUrl']
    }
];

const listByOrder = async ({
    page,
    limit,
    order
}) => {
    const offset = (page - 1) * limit;
    const result = await Product.findAndCountAll({
        include: buildInclude(),
        limit,
        offset,
        distinct: true,
        order
    });

    return {
        items: result.rows,
        total: result.count,
        page,
        limit
    };
};

const listTopItems = async ({
    page,
    limit,
    order,
    maxTotal
}) => {
    const allItems = await Product.findAll({
        include: buildInclude(),
        limit: maxTotal,
        order
    });

    const total = allItems.length;
    const start = (page - 1) * limit;
    const items = allItems.slice(start, start + limit);

    return {
        items,
        total,
        page,
        limit
    };
};

const listProducts = async ({
    page,
    limit,
    search,
    categoryId,
    brandId,
    minPrice,
    maxPrice
}) => {
    const offset = (page - 1) * limit;
    const where = {};

    if (search) {
        where.name = { [Op.like]: `%${search}%` };
    }

    if (categoryId) {
        where.categoryId = categoryId;
    }

    if (brandId) {
        where.brandId = brandId;
    }

    if (minPrice !== null || maxPrice !== null) {
        where.price = {};
        if (minPrice !== null) {
            where.price[Op.gte] = minPrice;
        }
        if (maxPrice !== null) {
            where.price[Op.lte] = maxPrice;
        }
    }

    const result = await Product.findAndCountAll({
        where,
        include: buildInclude(),
        limit,
        offset,
        distinct: true,
        order: [['createdAt', 'DESC']]
    });

    return {
        items: result.rows,
        total: result.count,
        page,
        limit
    };
};

const getProductDetail = async (id) => {
    const product = await Product.findByPk(id, {
        include: buildInclude()
    });

    if (!product) {
        return null;
    }

    await product.increment('viewCount', { by: 1 });

    const similarProducts = await Product.findAll({
        where: {
            categoryId: product.categoryId,
            id: { [Op.ne]: product.id }
        },
        include: buildInclude(),
        limit: 4,
        order: [['sold', 'DESC']]
    });

    return { product, similarProducts };
};

const listTopSellers = async ({ page, limit }) => listTopItems({
    page,
    limit,
    maxTotal: 10,
    order: [['sold', 'DESC'], ['createdAt', 'DESC']]
});

const listMostViewed = async ({ page, limit }) => listTopItems({
    page,
    limit,
    maxTotal: 10,
    order: [['viewCount', 'DESC'], ['createdAt', 'DESC']]
});

module.exports = {
    listProducts,
    getProductDetail,
    listTopSellers,
    listMostViewed
};
