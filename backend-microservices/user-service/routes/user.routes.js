const express = require("express");
const {
    userRegistration,
    sellerRegistration,
    userLogin,
    userUpdate,
    userGet,
    listUsers,
    updateUserRole,
    deleteUser,
} = require("../controller/user.controller");
const authMiddleware = require("../middleware/auth.middleware");
const requireRole = require("../middleware/role.middleware");
const { ROLES } = require("../config/constants");

const userRouter = express.Router();
userRouter.post("/register", userRegistration);
userRouter.post("/seller/register", sellerRegistration);
userRouter.post("/login", userLogin);
userRouter.put("/update", authMiddleware, userUpdate);
userRouter.get("/get", authMiddleware, userGet);

// Admin-only user management routes
userRouter.get("/users", authMiddleware, requireRole(ROLES.ADMIN), listUsers);
userRouter.put("/users/:id/role", authMiddleware, requireRole(ROLES.ADMIN), updateUserRole);
userRouter.delete("/users/:id", authMiddleware, requireRole(ROLES.ADMIN), deleteUser);

module.exports = userRouter;
