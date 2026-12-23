const http = require("http");
const express = require("express");
const dotenv = require("dotenv");

dotenv.config();

const connectDB = require("./db/connectDB");
const rabbitMQ = require("./service/rabbit");

const router = require("./routes/admin.routes");
const clotheRouter = require("./routes/clothe.routes");
const { PORT, STATIC_UPLOADS_DIR } = require("./config/constants");

const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/health", (req, res) => {
  res.json({ status: "Product Service healthy" });
});

app.use("/admin", router);
app.use("/clothes", clotheRouter);
app.use("/images", express.static(STATIC_UPLOADS_DIR));

async function startServer() {
  try {
    await connectDB();          // FIRST Mongo
    await rabbitMQ.connect();   // THEN RabbitMQ

    server.listen(PORT, () => {
      console.log(`Product Service running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start Product Service:", err.message);
    process.exit(1);
  }
}

startServer();
