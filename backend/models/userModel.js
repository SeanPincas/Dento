import mongoose from "mongoose"

const userSchema = new mongoose.Schema({
    name:{type:String,require:true},
    email:{type:String,required:true,unique:true},
    password:{type:String,required:true},
    cartData:{type:Object,default:{}},
    // Guest accounts ("Continue as guest") are throwaway: MongoDB deletes them
    // by itself once expiresAt passes (TTL index below). Real accounts have
    // no expiresAt and are never touched.
    isGuest:{type:Boolean,default:false},
    expiresAt:{type:Date}
},{minimize:false})

userSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const userModel = mongoose.models.user || mongoose.model("user",userSchema);
export default userModel;