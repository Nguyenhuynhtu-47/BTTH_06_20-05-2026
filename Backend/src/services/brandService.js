const { Brand } = require('../models');

const listBrands = async () => {
    const brands = await Brand.findAll({
        attributes: ['id', 'name', 'slug'],
        where: { isActive: true },
        order: [['name', 'ASC']]
    });

    return brands;
};

module.exports = {
    listBrands
};
