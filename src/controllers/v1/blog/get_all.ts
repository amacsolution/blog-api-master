import { logger } from '@/lib/winston'
import config from '@/config'

import User from '@/models/user'

import type { Response, Request} from 'express'
import Blog from '@/models/blog';

interface QueryType {
    status?: 'draft' | 'published';
}

const getAllBlogs = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.userId
    const limit = parseInt(req.query.limit as string) || config.defaultResLimit;
    const offset = parseInt(req.query.offset as string) || config.defaultOffset;


    const user = await User.findById(userId).select('role').lean().exec();
    const query: QueryType = {};

    if (user?.role !== 'user') {
        query.status = 'published';
    }

    const total = await Blog.countDocuments(query);


    const blogs = await Blog.find(query).select('-banner.publicId -__v').populate('author', '-createdAt -updatedAt -__v').limit(limit).skip(offset).sort({ createdAt: -1 }).lean().exec();

    logger.info(`Fetched ${blogs.length} blogs for user ${userId}`, {
        userId,})

    res.status(200).json({
        limit,
        offset,
        total,
        blogs
    })


  } catch (err) {
      res.status(500).json({
          code: "ServerError",
          message: "InternalSrrverError",
          error: err
      })

      logger.error("Error while getting all blogs", err)
  }


}

export default getAllBlogs