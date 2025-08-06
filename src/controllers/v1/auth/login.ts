import { generateAccesToken, generateRefreshToken } from '@/lib/jwt'
import { logger } from '@/lib/winston'

import User from '@/models/user'
import Token from '@/models/token'

import type { Request, Response } from 'express'
import type { IUser } from '@/models/user'
import config from '@/config'

type UserData = Pick<IUser, 'email' | 'password'>

const login = async (req: Request, res: Response): Promise<void> => {

    try {
        const { email } = await req.body as UserData  

        logger.info(`User email: ${email}`)

        const user = await User.findOne({ email }).select('username password email role').lean().exec();

        if (!user) {
            res.status(404).json({
                code: 'NotFound',
                message: 'User not found'
            })
            return;
        }
        

        // Generate Acces token and refresh
        const accesToken = generateAccesToken(user._id);
        const refreshToken = generateRefreshToken(user._id);

        // store refresh token in db
        await Token.create({ token: refreshToken, userId: user._id});
        logger.info('Refresh token stored:', {
            userId: user._id,
            token: refreshToken
        })


        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        res.status(201).json({
            user: {
                username: user.username,
                email: user.email,
                role: user.role
            },
            accesToken,
        })

        logger.info('User logged sucessfully', user)
     } catch ( e ) {
        res.status(500).json({
            code: 'server',
            message: 'Internal Server Error',
            error: e instanceof Error ? e.message : 'Unknown error'
        })

        logger.error('Error in user registration:', e)
     }
}

export default login