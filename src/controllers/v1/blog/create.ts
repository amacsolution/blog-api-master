import DOMPurify from 'dompurify'
import { JSDOM } from 'jsdom'

import { logger } from '@/lib/winston'

import type { Request, Response} from 'express'

import Blog from '@/models/blog'
import type { IBlog } from '@/models/blog'

type BlogData = Pick<IBlog, 'title' | 'content' | 'banner' | 'status'> 

const window = new JSDOM('').window;
const purify = DOMPurify(window);

const createBlogPost = async (req: Request, res: Response): Promise<void> => {
  try {

    const { title, content, banner, status} = req.body as BlogData
    const userId = req.userId

    const cleanContent = purify.sanitize(content)

    const newBlog = await Blog.create({
        title,
        content: cleanContent,
        banner,
        status,
        author: userId,
    })


    logger.info('New blog has been created')

    res.status(200).json({
        blog: newBlog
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

export default createBlogPost