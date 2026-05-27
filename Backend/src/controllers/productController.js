const productService = require('../services/productService');

const listProducts = async (req, res) => {
    try {
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 12);
        const search = req.query.search || '';
        const categoryId = req.query.categoryId ? Number(req.query.categoryId) : null;
        const brandId = req.query.brandId ? Number(req.query.brandId) : null;
        const minPrice = req.query.minPrice ? Number(req.query.minPrice) : null;
        const maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : null;

        const result = await productService.listProducts({
            page,
            limit,
            search,
            categoryId,
            brandId,
            minPrice,
            maxPrice
        });

        return res.status(200).json({
            message: 'Lấy danh sách sản phẩm thành công.',
            data: result
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const getProductDetail = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const result = await productService.getProductDetail(id);

        if (!result) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm.' });
        }

        return res.status(200).json({
            message: 'Lấy chi tiết sản phẩm thành công.',
            data: result
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const listTopSellers = async (req, res) => {
    try {
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);

        const result = await productService.listTopSellers({ page, limit });

        return res.status(200).json({
            message: 'Lấy danh sách sản phẩm bán chạy thành công.',
            data: result
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

const listMostViewed = async (req, res) => {
    try {
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 10);

        const result = await productService.listMostViewed({ page, limit });

        return res.status(200).json({
            message: 'Lấy danh sách sản phẩm xem nhiều thành công.',
            data: result
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: 'Lỗi Server Internal' });
    }
};

module.exports = {
    listProducts,
    getProductDetail,
    listTopSellers,
    listMostViewed
};
