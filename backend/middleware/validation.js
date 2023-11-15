// API validation middleware
const Joi = require('joi');

const validateNFTCreation = (req, res, next) => {
  const schema = Joi.object({
    name: Joi.string().min(1).max(100).required(),
    description: Joi.string().max(1000).required(),
    image: Joi.string().uri().required(),
    attributes: Joi.array().items(Joi.object({
      trait_type: Joi.string().required(),
      value: Joi.alternatives().try(Joi.string(), Joi.number()).required()
    }))
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: error.details[0].message
    });
  }
  
  next();
};

const validateAuctionCreation = (req, res, next) => {
  const schema = Joi.object({
    nftId: Joi.string().required(),
    startingPrice: Joi.number().positive().required(),
    startTime: Joi.date().iso().required(),
    endTime: Joi.date().iso().greater(Joi.ref('startTime')).required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      error: error.details[0].message
    });
  }
  
  next();
};

module.exports = {
  validateNFTCreation,
  validateAuctionCreation
};
