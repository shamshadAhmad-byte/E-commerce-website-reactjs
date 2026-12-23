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
    phone:{
        type: String,
        default: ""
    },
    address:{
        type: String,
        default: ""
    },
    role:{
        type: String,
        enum: ["user", "seller", "admin"],
        default: "user"
    },
    cartData:{
        type: Object,
        default: {}
    }
}, { timestamps: true })

module.exports=mongoose.models.user || mongoose.model("user", userSchema);