# Fullstack Auth & E-commerce App

Đây là một ứng dụng fullstack gồm 2 phần: backend Express.js + MySQL và frontend React + Vite. Dự án tập trung vào hệ thống đăng ký/đăng nhập an toàn, xác thực bằng JWT, phân quyền theo vai trò và các chức năng mua hàng cơ bản như xem sản phẩm, giỏ hàng, đặt hàng, theo dõi đơn hàng.

## Công nghệ sử dụng

### Backend
- Node.js, Express.js
- MySQL với Sequelize ORM
- JWT cho xác thực và phân quyền
- bcryptjs để mã hóa mật khẩu
- Nodemailer để gửi OTP qua email
- express-validator để kiểm tra dữ liệu đầu vào
- express-rate-limit để giới hạn tần suất request
- cors, helmet, morgan để hỗ trợ bảo mật và logging

### Frontend
- React 19
- Vite
- React Router DOM
- Redux Toolkit và React Redux
- Axios để gọi API
- Ant Design cho giao diện
- Tailwind CSS cho style

## Chức năng chính của ứng dụng

### Xác thực và tài khoản
- Đăng ký tài khoản bằng email và mật khẩu
- Gửi OTP qua email để kích hoạt tài khoản
- Đăng nhập bằng JWT
- Quên mật khẩu bằng OTP
- Đặt lại mật khẩu sau khi xác thực OTP
- Xem thông tin profile
- Cập nhật profile

### Chức năng mua hàng
- Xem danh sách sản phẩm
- Xem chi tiết sản phẩm
- Xem sản phẩm bán chạy và sản phẩm được xem nhiều
- Lọc, tìm kiếm theo danh mục và thương hiệu
- Quản lý giỏ hàng
- Tạo đơn hàng từ giỏ hàng
- Xem danh sách đơn hàng
- Xem chi tiết đơn hàng
- Hủy đơn hàng

### Chức năng quản trị
- Xem tất cả đơn hàng
- Cập nhật trạng thái đơn hàng
- Phân quyền truy cập giữa USER và ADMIN


## Cấu trúc dự án

- `Backend/`: API server, model, controller, service, middleware, validation
- `Frontend/`: giao diện người dùng bằng React

## Cài đặt và chạy dự án

### 1. Backend
Di chuyển vào thư mục backend và cài dependencies:

```bash
cd Backend
npm install
```

Tạo file `.env` trong thư mục `Backend` với các biến môi trường chính:

```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASS=your_password
DB_NAME=your_database_name
JWT_SECRET=your_jwt_secret
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_app_password
```

Chạy backend:

```bash
npm start
```

### 2. Frontend
Di chuyển vào thư mục frontend và cài dependencies:

```bash
cd Frontend
npm install
```

Chạy frontend ở chế độ dev:

```bash
npm run dev
```

## Ghi chú
- Backend mặc định kết nối MySQL thông qua Sequelize.
- Frontend mặc định gọi API từ backend chạy trên `http://localhost:3000`.
- CORS đã được cấu hình cho frontend chạy tại `http://localhost:5173`.

## Luồng hoạt động tổng quát
1. Người dùng đăng ký tài khoản.
2. Hệ thống gửi OTP qua email để kích hoạt tài khoản.
3. Người dùng đăng nhập để nhận JWT.
4. Sau khi đăng nhập, người dùng có thể xem sản phẩm, thêm vào giỏ hàng, đặt hàng và theo dõi đơn hàng.
5. Admin có thể quản lý danh sách đơn hàng và cập nhật trạng thái đơn hàng.
