import { logger } from '@/lib/winston';
import config from '@/config'

/**
 * Models
 */

import { genUsername } from '@/utils';

import type { IUser} from '@/models/user';
import Token from '@/models/token'

import type { Request, Response } from 'express';
import User from '@/models/user';
import { generateAccesToken, generateRefreshToken } from '@/lib/jwt';

type UserData = Pick<IUser, 'email' | 'password' | 'role'>
const register = async (req: Request, res: Response): Promise<void> => {
    const { email, password, role} = req.body as UserData;

    if ( role === "admin" && !config.WHITE_LIST_ADMINS_MAIL.includes(email)) {
        res.status(403).json({
            code: 'Autorization Error',
            message: 'You can not be an admin'
        })

        logger.warn(`User with email: ${email} tried to register as admin but its not in admin whitelist`)
        return;
    }

     try{
        const username = genUsername()
        const newUser = await User.create({
            username,
            email,
            password,
            role
        })

        // Generate Acces token and refresh
        const accesToken = generateAccesToken(newUser._id);
        const refreshToken = generateRefreshToken(newUser._id);

        // store refresh token in db
        await Token.create({ token: refreshToken, userId: newUser._id});
        logger.info('Refresh token stored:', {
            userId: newUser._id,
            token: refreshToken
        })


        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: config.NODE_ENV === 'production',
            sameSite: 'strict'
        });




        res.status(201).json({
            user: {
                username: newUser.username,
                email: newUser.email,
                role: newUser.role
            },
            accesToken
        })

        logger.info('User registered sucessfully', {
            username: newUser.username,
            email: newUser.email,
            role: newUser.role
        })
     } catch ( e ) {
        res.status(500).json({
            code: 'server',
            message: 'Internal Server Error',
            error: e instanceof Error ? e.message : 'Unknown error'
        })

        logger.error('Error in user registration:', e)
     }
}

export default register