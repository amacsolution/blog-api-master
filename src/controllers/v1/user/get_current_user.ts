import { logger } from '@/lib/winston'
import User from '@/models/user'

import type { Response, Request } from 'express'

const getCurrentUser = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = req.userId;

        const user = await User.findById(userId).select("-__v").lean().exec();

        if (!user) {
            res.status(404).json({
                code: "UserNotFound",
                message: "User not found"
            });
            return;
        } else {
            res.status(200).json({ user });
            logger.info('Logged user: ', user)
            return;
        }

        
    } catch (e) {
        logger.error("Error while getting logged user", e)

        res.status(500).json({
            code: "ServerError",
            message: "Internal Server Error",
            error: e instanceof Error ? e.message : "Unknown error"
        });
        return;
    }
}

export default getCurrentUser
