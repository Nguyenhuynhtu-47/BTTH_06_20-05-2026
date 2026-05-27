const { Category } = require('../models');

const listCategories = async () => {
    const categories = await Category.findAll({
        attributes: ['id', 'name', 'slug'],
        where: { isActive: true },
        order: [['name', 'ASC']]
    });

    return categories;
};

module.exports = {
    listCategories
};
