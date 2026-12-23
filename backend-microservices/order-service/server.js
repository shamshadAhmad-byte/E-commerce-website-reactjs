const http=require("http");
const express=require("express");
const dotenv=require("dotenv");
dotenv.config();
const connectDB=require("./db/connectDB");
const orderRouter=require("./routes/order.routes");
const rabbitMQ=require("./service/rabbit");
const { start } = require("repl");
const { PORT } = require("./config/constants");

const app=express();

const server=http.createServer(app);


app.use("/webhook", express.raw({ type: "application/json" }));
app.use(express.json());
app.use(express.urlencoded({extended: true}));

app.get("/health", (req, res) => {
    res.json({ status: "Order Service healthy" });
});

app.use("/",orderRouter);
async function startServer(){
    try {
        await connectDB();
        await rabbitMQ.connect();
        server.listen(PORT, () => {
            console.log(`Order Service is running on port ${PORT}`);
        })
    } catch (error) {
        console.error("Error starting server:", error);
        process.exit(1);
    }
}
startServer();