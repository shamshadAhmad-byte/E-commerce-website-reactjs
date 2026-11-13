const jwt=require("jsonwebtoken");

const authMiddleware=async(req,res,next)=>{
    const {token}=req.headers;
    if(!token){
        return res.json({success: false, message: "Invalid token", });
    }
    try{
        console.log("JWT_SECRET being used:", process.env.JWT_SECRET);
        const decode=jwt.verify(token, process.env.JWT_SECRET);
        console.log("Token decoded successfully:", decode);
        req.userId=decode.id;
        if(!req.body) req.body={};
        req.body.userId=decode.id;
        next()
    }catch(error){
        console.log("JWT verification error:", error.message);
        res.json({success: false, message: "Invalid or expired token. Please login again."})
    }
}
module.exports=authMiddleware;