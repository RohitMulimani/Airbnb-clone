const express = require('express');
const app = express();
const mongoose = require('mongoose');
const Listing = require('./models/listing.js');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const wrapAsync = require('./utils/wrapAsync.js');
const ExpressError = require('./utils/expressError.js');

const MONGO_URI = "mongodb://localhost:27017/wanderlust";

async function main() {
  await mongoose.connect(MONGO_URI);
}
main()

.then(() => {
  console.log('Connected to MongoDB');
})
.catch(err => {
  console.error('Error connecting to MongoDB:', err);
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride('_method'));
app.engine('ejs', ejsMate);
app.use(express.static(path.join(__dirname, 'public')));

app.get("/", (req, res) => {
    res.redirect("/listings");
});

//index route
app.get('/listings', wrapAsync(async(req, res) => {
 const allListings = await Listing.find({})
 res.render("listings/index", { allListings });
}));

//New route
app.get('/listings/new', (req, res) => {
  res.render("listings/new");
});

// Create route
app.post('/listings', wrapAsync(async (req, res, next) => {
  if (!req.body.listing) {
    throw new ExpressError('Invalid Listing Data', 400);
  }
  if(!newListing.title){
    throw new ExpressError('Title is required', 400);
  }
  if(!newListing.description){
    throw new ExpressError('Description is required', 400);
  }
  if(!newListing.location){
    throw new ExpressError('Location is required', 400);
  }
  if(!newListing.country){
    throw new ExpressError('Country is required', 400);
  }
    const newListing = new Listing(req.body);
    await newListing.save();
    res.redirect('/listings');
}));

//show route
app.get('/listings/:id', wrapAsync(async(req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/show", { listing });
}));

//Edit route
app.get('/listings/:id/edit', wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit", { listing });
})); 

//Update route
app.put('/listings/:id', wrapAsync(async (req, res) => {
  if (!req.body.listing) {
    throw new ExpressError('Invalid Listing Data', 400);
  }
  let { id } = req.params;
  const listing = await Listing.findByIdAndUpdate(id,{ ...req.body },{ new: true });
  res.redirect(`/listings/${id}`);
}));

//Delete route
app.delete('/listings/:id', wrapAsync(async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  res.redirect('/listings');
}));

app.all('/{*splat}', (req, res, next) => {
  next(new ExpressError('Page Not Found..!', 404));
});

app.use((err, req, res, next) => {
  let { statusCode = 500, message ='Something went wrong..!' } = err;
  res.status(statusCode).render('error.ejs', { message });
});

app.listen(8080, () => {
  console.log('Server is running on port 8080');
});