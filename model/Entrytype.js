const mongoose = require("mongoose");
const AutoIncrement = require("mongoose-sequence")(mongoose); 

const typeschema = new mongoose.Schema({
  entrytype: {
    type: String,
    required: true
  },
  tag: {
    type: String,
    required: true
  }
});

//schemeSchema.plugin(AutoIncrement, { inc_field: "id" });

module.exports = mongoose.model("Entrytype", typeschema);