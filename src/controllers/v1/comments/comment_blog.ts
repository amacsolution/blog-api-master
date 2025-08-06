import { logger } from '@/lib/winston'

import type { Request, Response} from 'express'

import DOMPurify  from 'dompurify'
import { JSDOM } from 'jsdom'

import Blog from '@/models/blog'
import Like from '@/models/like'
import Comment from '@/models/comment'
import type { IBlog } from '@/models/blog'
import type { IComment } from '@/models/comment'
import { Types } from 'mongoose'

type CommentData = Pick<IComment, 'content'>;

const window = new JSDOM('').window;
const purify = DOMPurify(window);

const commentBlog = async (req: Request, res: Response): Promise<void> => {
    const { blogId } = req.params 
    const { content } = req.body as CommentData;

    const userId = req.userId
  try {
    const blog = await Blog.findById(blogId).select('likesCount').exec();

    if(!blog) {
        res.status(404).json({
            code: "NotFound",
            message: "Blog not found"
        })
        return;
    }

    const cleanContent = purify.sanitize(content);

    const newComment = await Comment.create({
        blogId,
        userId,
        content: cleanContent,
    })

    logger.info('Comment created succesfully' + newComment)

    blog.commentsCount++;
    await blog.save();

    logger.info('Commented succesfully', {
        blogId,
        commentsCount: blog.commentsCount,
    })

    res.status(201).json({
        comment: newComment,
    })
  } catch (err) {
      res.status(500).json({
          code: "ServerError",
          message: "InternalSrrverError",
          error: err
      })

      logger.error("Error while commenting a blog", err)
  }


}

export default commentBlog