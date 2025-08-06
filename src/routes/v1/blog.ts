import { Router } from 'express'

import { query, body, param} from 'express-validator'

import authenticate from '@/middleware/authenticate'
import authorize from '@/middleware/authorize'
import validationError from '@/middleware/validationErrors'

import createBlogPost from '@/controllers/v1/blog/create'
import multer from 'multer'
import uploadBlogBanner from '@/middleware/uploadBlogBanner'
import getAllBlogs from '@/controllers/v1/blog/get_all'
import getBlogsByUser from '@/controllers/v1/blog/get_by_user'
import getBlogBySlug from '@/controllers/v1/blog/get_by_slug'
import updateBlog from '@/controllers/v1/blog/update'
import deleteBlog from '@/controllers/v1/blog/delete'
 
const upload = multer()

const router = Router()

router.post("/",
    authenticate,
    authorize(['admin', 'user']),
    upload.single('banner_image'),                    // <- najpierw multer
    uploadBlogBanner('post'),                         // <- jeśli zależne od pliku
    body('title')
        .trim()
        .notEmpty()
        .withMessage('Title is required')
        .isLength({ max: 180 })
        .withMessage('Title must be less than 180 characters'),
    body('content')
        .trim()
        .notEmpty()
        .withMessage('Content is required'),
    body('status')
        .optional()
        .isIn(['draft', 'published'])
        .withMessage('Status must be either draft or published'),
    validationError,
    createBlogPost
)

router.get('/',
    authenticate,
    authorize(['admin', 'user']),
    query('limit').optional().isInt({ min : 1, max: 50}).withMessage('this must be a number between 1 | 50'),
    query('offset').optional().isInt({ min : 0 }).withMessage('this must be a number at least 0'),
    validationError,
    getAllBlogs
)

router.get('/user/:userId',
    authenticate,
    authorize(['admin', 'user']),
    param('userId').isMongoId().withMessage('Invalid user ID'),
    query('limit').optional().isInt({ min : 1, max: 50}).withMessage('this must be a number between 1 | 50'),
    query('offset').optional().isInt({ min : 0 }).withMessage('this must be a number at least 0'),
    validationError,
    getBlogsByUser
)

router.get('/:slug',
    authenticate,
    authorize(['admin', 'user']),
    param('slug').notEmpty().withMessage('Slug must be a string'),
    validationError,
    getBlogBySlug
)

router.put('/:blogId', 
    authenticate, 
    authorize(['admin']),
    param('blogId').isMongoId().withMessage('Invalid blog ID'),
    upload.single('banner_image'),
    body('title')
        .optional()
        .isLength({ max: 180 })
        .withMessage('Title must be less than 180 characters'),
    body('content')
        .optional(),
    body('status')
        .optional()
        .isIn(['draft', 'published'])
        .withMessage('Status must be either draft or published'),
    validationError,
    uploadBlogBanner('put'),
    updateBlog
)

router.delete('/:blogId',
    authenticate,
    authorize(['admin']),
    param('blogId').isMongoId().withMessage('Invalid blog ID'),
    validationError,
    deleteBlog
)

export default router;