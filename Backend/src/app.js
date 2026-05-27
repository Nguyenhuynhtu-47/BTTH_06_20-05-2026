const express = require("express");
const app = express();
const authRoutes =
require("./routes/authRoutes");
const profileRoutes =
    require("./routes/profileRoutes");
const productRoutes =
    require("./routes/productRoutes");
const categoryRoutes =
    require("./routes/categoryRoutes");
const brandRoutes =
    require("./routes/brandRoutes");
const cartRoutes =
    require("./routes/cartRoutes");
const orderRoutes =
    require("./routes/orderRoutes");
const adminOrderRoutes =
    require("./routes/adminOrderRoutes");
app.use(express.json());
app.use("/api", authRoutes);
app.use("/api", profileRoutes);
app.use("/api", productRoutes);
app.use("/api", categoryRoutes);
app.use("/api", brandRoutes);
app.use("/api", cartRoutes);
app.use("/api", orderRoutes);
app.use("/api", adminOrderRoutes);

module.exports = app;