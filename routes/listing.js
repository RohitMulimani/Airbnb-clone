const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/wrapAsync.js');
const ExpressError = require('../utils/expressError.js');
const { listingSchema } = require('../schema.js');
const Listing = require('../models/listing.js');


const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map(el => el.message).join(',');
    throw new ExpressError(errMsg, 400);
  }
  else {
    next();
  }
};

//index route
router.get('/', wrapAsync(async(req, res) => {
 const allListings = await Listing.find({})
 res.render("listings/index", { allListings });
}));

//New route
router.get('/new', (req, res) => {
  res.render("listings/new");
});

// Create route
router.post('/', wrapAsync(async (req, res, next) => {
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
router.get('/:id', wrapAsync(async(req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate('reviews');
  res.render("listings/show", { listing });
}));

//Edit route
router.get('/:id/edit', wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listings/edit", { listing });
})); 

//Update route
router.put('/:id', wrapAsync(async (req, res) => {
  if (!req.body.listing) {
    throw new ExpressError('Invalid Listing Data', 400);
  }
  let { id } = req.params;
  const listing = await Listing.findByIdAndUpdate(id,{ ...req.body },{ new: true });
  res.redirect(`/listings/${id}`);
}));

//Delete route
router.delete('/:id', wrapAsync(async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  res.redirect('/listings');
}));

module.exports = router;