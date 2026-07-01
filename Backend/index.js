const express = require("express");
const app = express();
const http = require("http");
const cors = require("cors");
const database = require("./Config/Database.js");
const fileUpload = require("express-fileupload");
const bodyParser = require("body-parser");
const { cloudinaryConnect } = require("./Config/Cloudinary.js");
const reverseGeocodeRoute = require("./Routes/reverseGeocode.js");
const dotenv = require("dotenv");
const cookieParser = require("cookie-parser");
const { setupSocket } = require("./utils/socket.js");

dotenv.config();
cloudinaryConnect();

app.use(cookieParser());
app.use(bodyParser.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const port = process.env.PORT || 4000;
const server = http.createServer(app);

app.use(
  fileUpload({
    useTempFiles: true,
    tempFileDir: "./uploads/tmp/",
    limits: { fileSize: 10 * 1024 * 1024 },
    abortOnLimit: true,
    createParentPath: true,
  })
);

const allowedOrigins = [
  process.env.CLIENT_URL,
  "http://localhost:3000",
  "http://127.0.0.1:3000",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true);
      }
    },
    credentials: true,
  })
);

database.connect();

const userRoutes = require("./Routes/userRoutes.js");
const categoryRoutes = require("./Routes/categoryRoutes.js");
const foodItemRoutes = require("./Routes/foodItemRoutes.js");
const paymentRoutes = require("./Routes/Payment.js");
const orderRoutes = require("./Routes/orderRoutes.js");
const contactRoutes = require("./Routes/ContactRoutes.js");
const cashOnDeliveryRoutes = require("./Routes/cashOnDelivery.js");
const adminRoutes = require("./Routes/adminRoutes.js");

app.use("/api/v1", userRoutes);
app.use("/api/category", categoryRoutes);
app.use("/api/food-items", foodItemRoutes);
app.use("/api/v1/payment", paymentRoutes);
app.use("/api/v1/order", orderRoutes);
app.use("/api/v1", contactRoutes);
app.use("/api/v1", cashOnDeliveryRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api", reverseGeocodeRoute);

app.get("/", (req, res) => {
  res.send("FoodFun API is running.");
});

setupSocket(server, allowedOrigins);

server.listen(port, () => {
  console.log(`FoodFun server running on port ${port}`);
});
