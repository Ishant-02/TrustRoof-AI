const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({

    fullName:{
        type:String,
        required:true
    },

    email:{
        type:String,
        required:true,
        unique:true,
        trim:true,
        lowercase:true
    },

    password:{
        type:String,
        required:true,
        minlength:8
    },

    role:{
        type:String,
        enum:["tenant","owner","admin"],
        default:"tenant",
        required:true
    },

    phone:{
        type:String,
        required:true,
        trim:true
    },

    profileImage: {
    type: String,
    default: ""
},

isVerified: {
    type: Boolean,
    default: false
},

isActive: {
    type: Boolean,
    default: true
}

});

const User = mongoose.model("User", userSchema);

module.exports = User;