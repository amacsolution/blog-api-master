import config from '@/config';
import { logger } from '@/lib/winston'

import Token from '@/models/token'

import type { Request, Response} from 'express'

const logout = async (req: Request, res: Response): Promise<void> => {

    try {
        const refreshToken = req.cookies.refreshToken as string;

        if (refreshToken){
            await Token.deleteOne({ token: refreshToken})

            logger.info("RefreshTOken deleted succesfullt", {
                userId: req.userId,
                token: refreshToken
            });
        }

        res.clearCookie('refreshToken', {
            httpOnly: true,
            secure: config.NODE_ENV === 'production',
            sameSite: 'strict'
        })

       res.sendStatus(204);

       logger.info('User logged out succesfully', {
            userId: req.userId,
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

export default logout