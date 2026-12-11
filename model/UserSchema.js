const mongoose = require("mongoose");
const bcrypt = require('bcrypt');


const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  username: {
    type: String,
    unique: true
  },
  password:{
    type: String,
    required: true,
    select: false
  }
});


UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return ;

  try {
    const salt = await bcrypt.genSalt(10);

    this.password = await bcrypt.hash(this.password, salt);
    
  } catch (error) {
    console.log(error);
  }
});

UserSchema.methods.comparePassword = async function (candidatePassword) {

  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model("Users", UserSchema);