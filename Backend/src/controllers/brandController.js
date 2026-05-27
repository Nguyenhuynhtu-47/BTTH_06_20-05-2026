const brandService = require('../services/brandService');

const listBrands = async (req, res) => {
    try {
        const brands = await brandService.listBrands();
        return res.status(200).json({
            message: 'Lấy danh sách thương hiệu thành công.',
            data: brands
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

module.exports = {
    listBrands
};
