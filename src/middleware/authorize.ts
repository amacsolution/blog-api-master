import { logger } from '@/lib/winston'

import User from '@/models/user'

import type { Request, Response, NextFunction} from 'express'

export type AuthRole = "admin" | 'user'

const authorize = ( roles: AuthRole[]) => {
    return async ( req: Request, res: Response, next: NextFunction) => {
        const userId = req.userId;

        try {
            const user = await User.findById(userId).select('role').exec();

            if (!user){
                res.status(404).json({
                    code: 'NotFound',
                    message: 'User not found'
                })
                logger.warn('User not found')
                return;
            }

            if (!roles.includes(user.role)){
                res.status(403).json({
                    code: "Authorizaton error",
                    message: "acces denied"
                })
                logger.warn('Unknown role', user)
                return;
            }

            next();
            
        } catch (err) {
            res.status(500).json({
                code: "ServerError",
                message: "InternalSrrverError",
                error: err
            })

            logger.error("Error while autorizing user", err)
        }
    }
}

export default authorize