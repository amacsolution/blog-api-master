import { logger } from '@/lib/winston'

import User from '@/models/user'

import type { Response, Request} from 'express'

const getUser = async (req: Request, res: Response): Promise<void> => {
    const userId = req.params.userId
  try {
    const user = await User.findById(userId).select('-__v').exec();

    if(!user){
        res.sendStatus(404).json({
            code: 'NotFound',
            message: 'User not found'
        })
    }

    res.json({
        user: user,
    })

  } catch (err) {
      res.status(500).json({
          code: "ServerError",
          message: "InternalSrrverError",
          error: err
      })

      logger.error("Error while getting user", err)
  }


}

export default getUser