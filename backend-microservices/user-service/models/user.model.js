const mongoose= require("mongoose");
const {Schema}=mongoose;

const userSchema=new Schema({
    name:{
        type: String,
        required: true
    },
    email:{
        type: String,
        required: true,
        unique: true
    },
    password:{
        type: String,
        required: true
    },
    role:{
        type: String,
        enum: ["user", "manager", "admin"],
        default: "user"
    },
    cartData:{
        type: Object,
        default: {}
    }
}, { timestamps: true })

module.exports=mongoose.models.user || mongoose.model("user", userSchema);