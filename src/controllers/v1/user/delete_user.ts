import { logger } from '@/lib/winston'

import User from '@/models/user'

import type { Response, Request} from 'express'
import Blog from '@/models/blog';
import { v2 as cloudinary } from 'cloudinary'

const deleteUser = async (req: Request, res: Response): Promise<void> => {
    const userId = req.params.userId;
  try {
    const blogs = await Blog.find({ author: userId }).select('banner.publicId').lean().exec();

    const publicIds = blogs.map(({ banner }) => banner.publicId);

    await cloudinary.api.delete_resources(publicIds)

    logger.info('Deleted all blog banners from Cloudinary for user', {
        userId,
        publicIds,
    });

    await Blog.deleteMany({ author: userId });
    logger.info('Deleted all blogs for user', {
        userId,
        blogs
    });
    await User.deleteOne({ _id: userId});
    logger.info('User has ben deleted: ', userId)

    res.sendStatus(204)
  } catch (err) {
      res.status(500).json({
          code: "ServerError",
          message: "InternalSrrverError",
          error: err
      })

      logger.error("Error while getting user", err)
  }


}

export default deleteUser