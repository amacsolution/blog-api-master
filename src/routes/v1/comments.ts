import { Router } from 'express'

import { body, param } from 'express-validator'

import authenticate from '@/middleware/authenticate'
import authorize from '@/middleware/authorize'
import likeBlog from '@/controllers/v1/like/like_blog';
import dislikeBlog from '@/controllers/v1/like/dislike_blog';

import validationError from '@/middleware/validationErrors';
import commentBlog from '@/controllers/v1/comments/comment_blog';
import deleteComment from '@/controllers/v1/comments/delete_comment';
import getAllComments from '@/controllers/v1/comments/get_all_comments';

const router = Router();

router.post('/blog/:blogId',
    authenticate,
    authorize(['admin', 'user']),
    param('blogId').isMongoId().withMessage('Invalid blog ID'),
    body('userId').notEmpty().withMessage('user ID is required').isMongoId().withMessage('Invalid user ID'),
    body('content').trim().notEmpty().withMessage('Content is required').isLength({ max: 1000 }).withMessage('Content must be less than 1000 characters'),
    validationError,
    commentBlog
)

router.get('/blog/:blogId',
    authenticate,
    authorize(['admin', 'user']),
    param('blogId').isMongoId().withMessage('Invalid blog ID'),
    body('userId').notEmpty().withMessage('user ID is required').isMongoId().withMessage('Invalid user ID'),
    validationError,
    getAllComments
)

router.delete('/:commentId',
    authenticate,
    authorize(['admin', 'user']),
    param('commentId').isMongoId().withMessage('Invalid blog ID'),
    body('userId').notEmpty().withMessage('user ID is required').isMongoId().withMessage('Invalid user ID'),
    validationError,
    deleteComment
)



export default router;