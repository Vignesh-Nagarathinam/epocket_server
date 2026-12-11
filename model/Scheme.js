const mongoose = require("mongoose");
const AutoIncrement = require("mongoose-sequence")(mongoose); 

const schemeSchema = new mongoose.Schema({
  schemename: {
    type: String,
    required: true
  },
  limit: {
    type: Number,
    required: true
  }/*,
  inc_id: {
    type: Number
  }*/
});

//schemeSchema.plugin(AutoIncrement, { inc_field: "id" });

module.exports = mongoose.model("Scheme", schemeSchema);