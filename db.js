require('dotenv').config();
const mongoose = require('mongoose');
const express = require('express');

const jwt = require('jsonwebtoken');
const cookieParser = require('cookie-parser');
const authenticateToken = require('./authMiddleware');

const bcrypt = require('bcrypt');
const { webcrypto } = require('node:crypto');

if (!globalThis.crypto) {
  globalThis.crypto = webcrypto;
}

const Scheme = require('./model/Scheme.js');
const Entrytype = require('./model/Entrytype.js');
const Entry = require('./model/Entry.js');
const entryscheme = require('./model/Joinentry.js');
const UserSchema = require('./model/UserSchema.js');


const cors = require('cors');
const app = express();

//app.use(cors()); // Replace with your React app's URL
app.use(cors({origin: "http://localhost:3000", credentials: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']}));
app.use(cookieParser());
app.use(express.json()); // For parsing request bodies

// Connection URI - replace with your actual MongoDB connection string
const dbURI = 'mongodb://127.0.0.1:27017/epocket';

mongoose.connect(dbURI)
  .then(() => console.log('MongoDB Connected...'))
  .catch(err => console.error('MongoDB connection error:', err));


app.get('/api/dashboard', authenticateToken, async (req, res) => {
  res.status(200).json({
    message: 'Authentication successful',
    user: req.user
  });
});


app.get('/api/getallscheme', async(req, res) => {
  try {
    const schemes = await Scheme.find();
    console.log(schemes);
    res.status(200).json(schemes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/groupentrybydebit', async(req,res)=>{
 // console.log("groupddfsdf");
try{
  const entryresult = await Entrytype.aggregate([
    {
        $match: {entrytype: "Debit"}
    },
   {
    $lookup: {
      from: "entries",
      let: {
        entrytypeId: { $toString: "$_id" }
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ["$entrytype", "$$entrytypeId"]
            }
          }
        }
      ],
      as: "Details"
    }
  },
  {
    $unwind: "$Details"
  }  
      ]);
      res.json(entryresult);
      console.log("Entry collection:", Entry.collection.name);
console.log("Entrytype collection:", Entrytype.collection.name);

console.log(
  await Entrytype.findOne({ entrytype: "Credit" }).lean()
);

console.log(
  await Entry.findOne().lean()
);

      console.log("groupentryall==="+JSON.stringify(entryresult));
}
catch(error)
{
  res.status(500).json(error.message );
}

});

app.get('/api/groupentrybycredit', async(req,res)=>{
try{
  const entryresult = await Entrytype.aggregate([
         {
    $match: {entrytype: "Credit"}
      },
  {
    $lookup: {
      from: "entries",
      let: {
        entrytypeId: { $toString: "$_id" }
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $eq: ["$entrytype", "$$entrytypeId"]
            }
          }
        }
      ],
      as: "Details"
    }
  },
  {
    $unwind: "$Details"
  }  
      ]);
      res.json(entryresult);
      console.log("Entry collection:", Entry.collection.name);
console.log("Entrytype collection:", Entrytype.collection.name);

console.log(
  await Entrytype.findOne({ entrytype: "Credit" }).lean()
);

console.log(
  await Entry.findOne().lean()
);

      console.log("groupentryall==="+JSON.stringify(entryresult));
}
catch(error)
{
  res.status(500).json(error.message );
}

});

app.get('/api/getentry', async(req,res) => {
      try {
    const books = await Entry.aggregate([
      {
          $addFields: {
            schemeObjId: { $toObjectId: "$scheme" }          
        }
      },
      {
        $lookup: {
            from : 'schemes',
            localField: 'schemeObjId',
            foreignField: '_id',
            as: 'details'
        }  
      },
      {
          $unwind: '$details'
      },
      {
          $addFields: {
            entryobjid: { $toObjectId: "$entrytype" }
        }
      },
      {
        $lookup: {
          from: 'entrytypes',
          localField: 'entryobjid',
          foreignField: '_id',
          as: 'etype'
        }
      },
      {
        $unwind: '$etype' 
      }
    ]);

    //console.log("gettenty---"+JSON.stringify(books));
    res.json(books);
    

  } catch (err) {
    console.log(err);
    res.status(500).json(err.message);
  }
});

app.get('/api/getallentrytype', async(req, res) => {
  try {
    const etype = await Entrytype.find();
    console.log("entrrrtype=="+etype);
    res.status(200).json(etype);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/schemebyid/:id', async(req, res) => {
  console.log("id==="+req.params._id);
  try {
    //const schemes = await Scheme.findOne({id:req.params.id});
    const schemes = await  Scheme.findById(req.params.id);
    console.log(schemes);
    res.status(200).json(schemes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/usernameexist/:id', async(req, res) => {
  console.log("id==="+req.params.id);
  try {
    const schemes = await  UserSchema.exists({ username: req.params.id});
    console.log("useresit"+schemes);
    res.status(200).json(schemes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/entryformbyid/:id', async(req,res)=>{
  try{
    const entry = await Entry.findById(req.params.id);
    console.log("entry===="+entry);
    res.status(200).json(entry);
  }
  catch(error){
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/schemeedit/:id', async(req, res) => {
  const {id} = req.params;
   const updatedData = {
      schemename: req.body.schemename,
      limit: Number(req.body.limit)  
    };
  //const values = req.body;

  try {
    const schemes = await  Scheme.findByIdAndUpdate(id,updatedData,{ new: true });
    console.log(schemes);
    res.status(200).json(schemes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/entrycreate/', async(req,res) =>{
    try{
        const { scheme,customer,phone,amount,returndate,description,entrytype } = req.body;
        const entry = new Entry({
              scheme,customer,phone,amount,returndate,description,entrytype
        });
        entry.save().then(entry => {
        res.send({ status: true, message: 'Entry inserted successfully' });
        }).catch(err => {
            res.send({ status: false, message: 'Something went wrong.'+err });
        });
    }
    catch(error){
        console.log("errmgs==="+error.message);
        res.status(400).json({
            message: "Checking Entry error",
            error: error.message,
        });
    }
});

app.post('/api/userregisteration/', async(req,res) =>{
    try{
        const { name,username,password } = req.body;
        const Useradd = new UserSchema({ name,username,password });

        const Userexist = await UserSchema.findOne({username: username });

        if(Userexist)
        {
           return  res.status(409).json({ message: 'Username is already taken' });
        }

        await Useradd.save();
        res.status(200).json({ status: true,message: 'User added successfully' });
    }
    catch(error){
        console.log("errmgs==="+error.message);
        res.status(500).json({
            message: "Checking Entry error",
            error: error.message,
        });
    }
});

app.post('/api/userlogin/', async (req, res) => {
  try {
    const { username, password } = req.body;
    // Check request body
    if (!username || !password) {
      return res.status(400).json({message: "Username and password are required"});
    }
    // Find user
    const user = await UserSchema.findOne({ username }).select('+password');
    if (!user) {
      return res.status(400).json({message: "Dont have credentials, need to register!!!"});
    }

    // Compare password
    const passwordmatch = await bcrypt.compare(password,user.password);

    if (!passwordmatch) {
      return res.status(400).json({message: "Invalid credentials"});
    }

    //const token = jwt.sign({ id: user._id, username: user.username, name: user.name }, process.env.JWT_SECRET, { expiresIn : '1d' }); 
    //res.cookie('token', token, {httpOnly: true,secure: process.env.NODE_ENV === 'production',sameSite: 'lax',maxAge: 24 * 60 * 60 * 1000 });
     
    const accesstoken  = jwt.sign({ id: user._id, username: user.username, name: user.name }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshtoken = jwt.sign({ id: user._id, username: user.username, name: user.name }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    res.cookie('token', refreshtoken, {httpOnly: true,secure: process.env.NODE_ENV === 'production',sameSite: 'lax',maxAge: 24 * 60 * 60 * 1000 });
    
    // Login successful
    return res.status(200).json({message: "Login successful!!!", user: {id: user._id, username: user.username}, accesstoken });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Internal server error",
      error: error.message
    });
  }
});

app.put('/api/entryedit/:id', async(req,res) =>{
  const {id} = req.params;

  const updatedData = {
      scheme: req.body.scheme,
      customer: req.body.customer,
      phone: req.body.phone,
      amount: req.body.amount,
      description: req.body.description,
      returndate: req.body.returndate,
      entrytype: req.body.entrytype
  };
  console.log("editupdate==="+updatedData);
  try{
    const entry = await Entry.findByIdAndUpdate(id, updatedData, {new: true });
    res.status(200).json(entry);
  }catch(error){
    res.status(500).json({ error: error.message });
  }

});

app.delete('/api/entrydelete/:id', async(req,res)=> {
    const {id} = req.params;
    try{
        const deleteentry = await Entry.findByIdAndDelete(id);
        console.log("deleteentry"+deleteentry);
        if(!deleteentry)
        {
            return res.status(404).json({"message":"Entry Not found "});
        }
        res.status(200).json({"message":"deleted",Entry:deleteentry });
    }
    catch(error)
    {
        res.status(500).json({"message":"failed", error:error.message });
    }
});

app.delete('/api/schemedelete/:id', async(req,res) => {
  
  const {id} = req.params;
  console.log("deleteid===", id);

  try{
    const deletescheme = await Scheme.findByIdAndDelete(id);
    if(!deletescheme)
    {
        return res.status(404).json({"message":"Scheme not found"})
    }
    res.status(200).json({"message":"deleted", Scheme:deletescheme });

  }
  catch(error)
  {
      res.status(500).json({"message":"failed", error:error.message});
  }
});

//check scheme
app.post('/api/checkscheme', async(req,res)=>{
  console.log("ckscheme==="+JSON.stringify(req.body));
  try{
    console.log("dfdsfdsf");
    const { schemename, limit } = req.body;
    
    const check_scheme = await Scheme.findOne({schemename: schemename}).lean();
    console.log("checkkk=="+JSON.stringify(check_scheme));
    if(check_scheme)
    {
      return res.status(200).json({"message":true});
    }
    else if(check_scheme === null)
    {
      console.log("falseeee");
      return res.status(200).json({"message":false});
    }
  }catch(error){
    console.log("msgg=="+error.message);
     res.status(400).json({
        message: "checking scheme error",
        error: error.message,
     });
  }
});

// Insert API
app.post('/api/addscheme', async (req, res) => {
  console.log("body==="+req.body);
    try {
    const { schemename, limit } = req.body;
    
    const newScheme = new Scheme({
      schemename,
      limit,
    });
    
    newScheme.save().then(newScheme => {
        res.send({ status: true, message: 'User inserted successfully' });
    }).catch(err => {
        res.send({ status: false, message: 'Something went wrong.'+err });
    });


  } catch (error) {
    console.error("Full Error:", error); 
    res.status(400).json({
      message: "Error creating scheme",
      error: error.message,
    });
  }

});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  console.log("iddd===",req.user.id);
  try {
    const user = await UserSchema.findById(req.user.id).select('name username');

    if (!user) {
      return res.status(401).json({
        message: 'User not found'
      });
    }

    res.status(200).json({
      authenticated: true,
      user
    });

  } catch (error) {
    res.status(500).json({
      message: 'Server error'
    });
  }
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('token', {httpOnly: true,secure: process.env.NODE_ENV === 'production',sameSite: 'lax'  });

  res.status(200).json({message: 'Logout successful' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

