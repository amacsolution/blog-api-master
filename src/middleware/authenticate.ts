import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken'
import { verifyAccesToken } from '@/lib/jwt'
import { logger } from '@/lib/winston'


import type { Request, Response, NextFunction } from 'express'
import { Types } from 'mongoose'

const authenticate = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')){
        res.status(401).json({
            code: 'AuthenticationError',
            message: "Acces denied, no token provided"
        })
        return;
    }

    const [_, token] = authHeader.split(' ')

    try {
        const jwtPayload = verifyAccesToken(token) as { userId: Types.ObjectId}

        req.userId = jwtPayload.userId

        return next()
    } catch (err) {
        if ( err instanceof TokenExpiredError){
            res.status(401).json({
                code: "AuthenticatoinError",
                message: "Token has Expired"
            });
            return;
        }

        if( err instanceof JsonWebTokenError){
            res.status(401).json({
                code: 'AuthenticationError',
                message: 'AccesToken denied acces'
            })
            return;
        }

        res.status(500).json({
            code: 'ServerError',
            message: 'Internal server error',
            error: err
        })

        logger.error('Error during authentication')
    }
} 

export default authenticate