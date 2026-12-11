const mongoose = require("mongoose");
const AutoIncrement = require("mongoose-sequence")(mongoose); 

const entrySchema = new mongoose.Schema({
  scheme: {
    type: String,
    required: true
  },
  customer: {
    type: String
  },
  phone:{
    type: Number
  },
  amount:{
    type: Number
  },
  returndate:{
    type: String
  },
  description:{
    type: String
  },
  entrytype:{
    type: String
  }
});

//schemeSchema.plugin(AutoIncrement, { inc_field: "id" });

module.exports = mongoose.model("Entry", entrySchema);