import { Router } from 'express'

import { body, param } from 'express-validator'

import authenticate from '@/middleware/authenticate'
import authorize from '@/middleware/authorize'
import likeBlog from '@/controllers/v1/like/like_blog';
import dislikeBlog from '@/controllers/v1/like/dislike_blog';

import validationError from '@/middleware/validationErrors';


const router = Router();

router.post('/blog/:blogId',
    authenticate,
    authorize(['admin', 'user']),
    param('blogId').isMongoId().withMessage('Invalid blog ID'),
    body('userId').notEmpty().withMessage('user ID is required').isMongoId().withMessage('Invalid user ID'),
    validationError,
    likeBlog
)

router.delete('/blog/:blogId',
    authenticate,
    authorize(['admin', 'user']),
    param('blogId').isMongoId().withMessage('Invalid blog ID'),
    body('userId').notEmpty().withMessage('user ID is required').isMongoId().withMessage('Invalid user ID'),
    validationError,
    dislikeBlog
)

export default router;