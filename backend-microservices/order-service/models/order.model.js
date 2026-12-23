const mongoose=require("mongoose");
const { Schema } = mongoose;
const { ORDER_DEFAULTS } = require("../config/constants");
const orderSchema = new Schema({
  userId: {
    type: String,
    required: true,
  },
  items: {
    type: Array,
    required: true,
  },
  address: {
    type: Object,
    required: true,
    default: {},
  },
  amount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    required: true,
    default: ORDER_DEFAULTS.STATUS,
  },
  paymentMethod: {
    type: String,
    required: true,
    default: ORDER_DEFAULTS.PAYMENT_METHOD,
  },
  payment: {
    type: Boolean,
    required: true,
    default: ORDER_DEFAULTS.PAYMENT_PAID,
  },
  transactionRef: {
    type: String,
    default: "",
  },
  paymentConfirmedByAdmin: {
    type: Boolean,
    default: false,
  },
  paymentConfirmedAt: {
    type: Date,
    default: null,
  },
});
module.exports=mongoose.models.order || mongoose.model("order", orderSchema);