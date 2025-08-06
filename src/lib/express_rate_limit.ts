import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 60000, // one minute window for request limiting
  limit: 60, // max of 60 api calls per IP
  standardHeaders: 'draft-8', // return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // disable the 'X-RateLimit-*' headers
  message: {
    error: 'You have sent too many requests, please try again later.'
  }
})

export default limiter