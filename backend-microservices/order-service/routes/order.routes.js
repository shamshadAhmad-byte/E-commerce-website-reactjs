const express=require("express");
const {placedOrderCOD,placedOrderStripe,listOrder,userOrder,updateStatus,verifyOrder,stripeWebhook,streamNotifications,confirmPaymentByAdmin}=require("../controller/order.controller");
const userMiddleware=require("../middleware/user.middleware");
const adminMiddleware=require("../middleware/admin.middleware")

const orderRouter=express.Router();
//order placed status
orderRouter.post("/placeordercod",userMiddleware,placedOrderCOD);
orderRouter.post("/placeorderstripe",userMiddleware,placedOrderStripe);

// list of orders
orderRouter.get("/listorders",adminMiddleware,listOrder);
// list display frontend
orderRouter.get("/userorder",userMiddleware,userOrder);

//verify and update order status
orderRouter.put("/updatestatus", adminMiddleware, updateStatus);
orderRouter.post("/updatestatus", adminMiddleware, updateStatus);
orderRouter.post("/verifyorder", userMiddleware, verifyOrder);
orderRouter.post("/confirmpayment", adminMiddleware, confirmPaymentByAdmin);
orderRouter.post("/webhook", stripeWebhook);
orderRouter.get("/notifications", userMiddleware, streamNotifications);

module.exports=orderRouter;