const mongoose = require('mongoose');
const AutoIncrement = require('mongoose-sequence')(mongoose);


const entrySchema = new mongoose.Schema({
  scheme: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scheme'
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

const Entry  = mongoose.models.Entry || mongoose.model('Entry', entrySchema);

const schemeSchema = new mongoose.Schema({
  schemename: {
    type: String
  },
  limit: {
    type: Number
  },
  entrydata: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry' }
});

const schemedata = mongoose.models.Scheme || mongoose.model('Scheme', schemeSchema);

/*async function getresult(req,res) {*/
 
/*}*/

//getresult();

module.exports = { Entry,schemedata};
//module.exports = { Entry,schemedata,getresult };