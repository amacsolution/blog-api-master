import dotenv from 'dotenv'

import type ms from 'ms'

dotenv.config()

const config = {
  PORT: process.env.PORT || 3000,
  NODE_ENV: process.env.NODE_ENV,
  WHITELIST_ORIGINS: ["https://docs.blog-api.codewithsadee.com"],
  MONGO_URI: process.env.MONGO_URI,
  LOG_LEVEL: process.env.LOG_LEVEL || 'info',
  JWT_ACCES_SECRET: process.env.JWT_ACCES_SECRET!,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET!,
  ACCES_TOKEN_EXPIRY: process.env.ACCES_TOKEN_EXPIRY! as ms.StringValue,
  REFRESH_TOKEN_EXPIRY: process.env.REFRESH_TOKEN_EXPIRY! as ms.StringValue,
  WHITE_LIST_ADMINS_MAIL: [
    'solutionamac@gmail.com',
    'antoni2005ma@gmail.com',
    "rando11ma@gmail.com",
  ],
  defaultResLimit: 20,
  defaultOffset: 0,
  CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME!,
  CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET!,
  CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY!,
}

export default config