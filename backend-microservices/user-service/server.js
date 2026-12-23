const http=require("http");
const express=require("express");
const dotenv=require("dotenv");
dotenv.config();
const connectDB=require("./db/connectDB");
const userRoutes=require("./routes/user.routes");
const { ensureDefaultAdmin }=require("./controller/user.controller");
const cartRouter=require("./routes/cartData.routes");
const rabbitMQ=require("./service/rabbit");
const { PORT } = require("./config/constants");

const app=express();
const server=http.createServer(app);



app.use(express.json());
app.use(express.urlencoded({extended:true}));

app.get("/health", (req, res) => {
    res.json({ status: "User Service healthy" });
});

app.use("/",userRoutes);
app.use("/cart",cartRouter);
async function startServer(){
    try {
        await connectDB();
        await ensureDefaultAdmin();
        await rabbitMQ.connect();
        server.listen(PORT, ()=>{
            console.log(`User service is running on port ${PORT}`);
        })
    } catch (error) {
        console.error("Failed to start User Service:", error.message);
        process.exit(1);
    }
}

startServer();