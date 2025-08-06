import jwt from 'jsonwebtoken'

import config from '@/config'

import { Types } from 'mongoose'


export const generateAccesToken = (userId: Types.ObjectId): string => {
    return jwt.sign({ userId }, config.JWT_ACCES_SECRET, {
        expiresIn: config.ACCES_TOKEN_EXPIRY,
        subject: 'accesApi'
    })
}

export const generateRefreshToken = (userId: Types.ObjectId): string => {
    return jwt.sign({ userId }, config.JWT_REFRESH_SECRET, {
        expiresIn: config.REFRESH_TOKEN_EXPIRY,
        subject: 'refreshToken'
    })
}

export const verifyAccesToken = (token: string) => {
    return jwt.verify(token, config.JWT_ACCES_SECRET);
}

export const verifyRefreshToken = (token: string) => {
    return jwt.verify(token, config.JWT_REFRESH_SECRET);
}
