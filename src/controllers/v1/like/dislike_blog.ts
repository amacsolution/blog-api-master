import { logger } from '@/lib/winston'

import type { Request, Response} from 'express'

import Blog from '@/models/blog'
import Like from '@/models/like'
import type { IBlog } from '@/models/blog'

const dislikeBlog = async (req: Request, res: Response): Promise<void> => {
    const { blogId } = req.params

    const { userId } = req.body
  try {
    const existingLike = await Like.findOne({ blogId, userId }).lean().exec();

    if (!existingLike) {
        res.status(404).json({
            code: 'notFound',
            message: 'You have not liked this blog yet'
        })
        return;
    }

    await Like.deleteOne({ _id: existingLike._id });

    const blog = await Blog.findById(blogId).select('likesCount').exec();

    if(!blog) {
        res.status(404).json({
            code: 'notFound',
            message: 'You have not liked this blog yet'
        })
        return;
    }

    blog.likesCount--;
    await blog.save();

    logger.info('disliked succesfully', {
        userId,
        blogId: blog._id,
        likesCount: blog.likesCount
    })
  } catch (err) {
      res.status(500).json({
          code: "ServerError",
          message: "InternalSrrverError",
          error: err
      })

      logger.error("Error while disliking blog", err)
  }


}

export default dislikeBlog