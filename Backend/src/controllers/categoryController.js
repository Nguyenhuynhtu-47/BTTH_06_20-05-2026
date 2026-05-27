const categoryService = require('../services/categoryService');

const listCategories = async (req, res) => {
    try {
        const categories = await categoryService.listCategories();
        return res.status(200).json({
            message: 'Lấy danh sách danh mục thành công.',
            data: categories
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

module.exports = {
    listCategories
};
