import DOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'

import { logger } from '@/lib/winston'

import type { Request, Response} from 'express'

import Blog from '@/models/blog'
import type { IBlog } from '@/models/blog'
import User from '@/models/user'

import { v2 as cloudinary } from 'cloudinary'
import { publicDecrypt } from 'crypto'

type BlogData = Partial<Pick<IBlog, 'title' | 'content' | 'banner' | 'status'>>

const window = new JSDOM('').window;
const purify = DOMPurify(window);

const deleteBlog = async (req: Request, res: Response): Promise<void> => {
  try {
    const blogId = req.params.blogId;
    const userId = req.userId;

    const user = await User.findById(userId).select('role').lean().exec();
    const blog = await Blog.findById(blogId).select('author banner.publicId').lean().exec();

    if (!blog) {
        res.status(404).json({
            code: 'not found',
            message: 'Blog not found'
        })
        return;

    }

    if (blog.author !== userId && user?.role !== 'admin') {
        res.status(403).json({
            code: 'forbidden',
            message: 'You do not have permission to delete this blog'
        })

        logger.warn('A user tried to delete blog post: ' + blogId + ' without permission', {
            userId,
        })
        return;
    }

    await cloudinary.uploader.destroy(blog.banner.publicId)
    logger.info('Banner image deleted from Cloudinary', {
        publicId: blog.banner.publicId,
    });

    await Blog.deleteOne({ _id: blogId });
    logger.info('Blog has been deleted', {
        blogId,
        userId,
    });

    res.sendStatus(204);
  } catch (err) {
      res.status(500).json({
          code: "ServerError",
          message: "InternalSrrverError",
          error: err
      })

      logger.error("Error while deleting a blog post", err)
  }


}

export default deleteBlog