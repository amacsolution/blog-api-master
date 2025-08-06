import { JsonWebTokenError, TokenExpiredError } from "jsonwebtoken";

import { logger } from '@/lib/winston'
import { generateAccesToken, verifyAccesToken, verifyRefreshToken } from "@/lib/jwt";

import Token from '@/models/token'

import type { Request, Response } from 'express'
import { Types } from 'mongoose'

const refreshToken = async (req: Request, res: Response): Promise<void> => {
    const refreshToken = req.cookies.refreshToken as string

    try {
        const tokenExist = await Token.exists({ token: refreshToken })
        if ( !tokenExist) {
            res.status(401).json({
                code: "AuthenticationError",
                message: "Invalid refreshToken"
            })
            return;
        }

        //Verify
        const jwtPayload = verifyRefreshToken(refreshToken) as { userId: Types.ObjectId };

        const accesToken = generateAccesToken(jwtPayload.userId);

        res.status(200).json({
            accesToken,
        })

    } catch (e) {
        if ( e instanceof TokenExpiredError) {
            res.status(401).json({
                code: 'AuthenticationError',
                message: 'RefreshToken expired'
            })
            return;
        }

        if( e instanceof JsonWebTokenError){
            res.status(401).json({
                code: "JWTError",
                message: 'Invalid refreshToken'
            })
            return;
        }


        res.status(500).json({
            code: 'ServerError',
            message: "Lack of refreshToken",
            error: e
        });

        logger.error('Error during refreshToken: ', e)
    }
}

export default refreshToken