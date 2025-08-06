import DOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'

import { logger } from '@/lib/winston'

import type { Request, Response} from 'express'

import Blog from '@/models/blog'
import type { IBlog } from '@/models/blog'
import User from '@/models/user'

type BlogData = Partial<Pick<IBlog, 'title' | 'content' | 'banner' | 'status'>>

const window = new JSDOM('').window;
const purify = DOMPurify(window);

const updateBlog = async (req: Request, res: Response): Promise<void> => {
  try {

    const { title, content, banner, status} = req.body as BlogData
    const userId = req.userId

    const blogId = req.params.blogId

    const user = await User.findById(userId).select('role').lean().exec();
    const blog = await Blog.findById(blogId).select('-__v').exec();
    
    if(!blog){
        res.status(404).json({
            code: 'not found',
            message: 'Blog not found'
        })

        return;
    }

    if ( blog?.author !== userId && user?.role !== 'admin') {
        res.status(403).json({
            code: 'Forbidden',
            message: 'You do not have permission to update this blog'
        })
        logger.warn('A user tried to manage blog post: ' + blogId + ' without permission', {
            userId,})
        return;
    }

    if ( title ) blog.title = title;
    if ( content ) blog.content = purify.sanitize(content);
    if ( banner ) blog.banner = banner;
    if ( status ) blog.status = status;

    await blog.save()

    logger.info('Blog has been updated', {
        blogId,
        userId,
    });

    res.json({
        blog
    })


  } catch (err) {
      res.status(500).json({
          code: "ServerError",
          message: "InternalSrrverError",
          error: err
      })

      logger.error("Error while updating a blog post", err)
  }


}

export default updateBlog