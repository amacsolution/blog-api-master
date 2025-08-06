import { logger } from '@/lib/winston'
import config from '@/config'

import User from '@/models/user'

import type { Response, Request} from 'express'
import Blog from '@/models/blog';

interface QueryType {
    status?: 'draft' | 'published';
}

const getBlogBySlug = async (req: Request, res: Response): Promise<void> => {
  try {
    const slug = req.params.slug
    const userId = req.userId

    logger.info(`Fetching blog by slug: ${slug} for user: ${userId}`, {
        userId,})

    const currentUser = await User.findById(userId).select('role').lean().exec();

    const blog = await Blog.findOne({slug: slug}).select('-banner.publicId -__v').populate('author', '-createdAt -updatedAt -__v').lean().exec();

    if (!blog) {
        res.status(404).json({
            code: "NotFound",
            message: "Blog not found"
        })
        return;
    }

    if (currentUser?.role !== 'user' && blog.status === "draft") {
        res.status(403).json({
            code: "Forbidden",
            message: "You do not have permission to view this blog"
        })

        logger.warn('Forbidden access to draft blog', {
            userId,
            slug,})
    }

    res.status(200).json({
        blog
    })


  } catch (err) {
      res.status(500).json({
          code: "ServerError",
          message: "InternalSrrverError",
          error: err
      })

      logger.error("Error while getting all blogs by slug", err)
  }


}

export default getBlogBySlug