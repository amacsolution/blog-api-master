import { Router } from 'express'

import { param, query, body} from 'express-validator'

import authenticate from '@/middleware/authenticate'
import authorize from '@/middleware/authorize'
import validationError from '@/middleware/validationErrors'

import User from '@/models/user' 

import getCurrentUser from '@/controllers/v1/user/get_current_user'
import updateCurrentUser from '@/controllers/v1/user/update_current_user'
import deleteCurrentUser from '@/controllers/v1/user/delete_current_user'
import getAllUsers from '@/controllers/v1/user/get_all_users'
import getUser from '@/controllers/v1/user/get_user'
import deleteUser from '@/controllers/v1/user/delete_user'

const router = Router();

router.get('/current', authenticate, authorize(['admin', 'user']), getCurrentUser)

router.put('/current', authenticate, authorize(['admin', 'user']),
    body('username').optional().trim().isLength({ max : 20}).withMessage('Username must be shorter than 20 characters')
        .custom(async (val) => {
            const userExist = await User.exists({ username: val})

            if(userExist) {
                throw Error('Username is taken')
            }
        }),
    body('email').optional().isLength({max:50}).withMessage('Max email lenght is 50').isEmail().withMessage('this must be an email')
        .custom(async (val) => {
            const userExist = await User.exists({ email: val})

            if(userExist) {
                throw Error('Email is taken')
            }
        }),
    body('password').optional().isLength({min:8}).withMessage('Password mus be at least 8 characters'),
    body('first_name').optional().isLength({ max: 20}).withMessage("max length is 20"),
    body('last_name').optional().isLength({ max: 20}).withMessage("max length is 20"),
    body(['website', 'facebook','instagram', 'x', 'youtube']).optional().isURL().withMessage('must be an url').isLength({max: 100}).withMessage('Url must be max of 100 characters'),
    validationError,
    updateCurrentUser)

router.delete('/current', 
    authenticate,
    authorize(['admin','user']),
    deleteCurrentUser
)

router.get('/',
    authenticate,
    authorize(['admin']),
    query('limit').optional().isInt({ min : 1, max: 50}).withMessage('this must be a number between 1 | 50'),
    query('offset').optional().isInt({ min : 0 }).withMessage('this must be a number at least 0'),
    validationError,
    getAllUsers
)

router.get('/:userId',
    authenticate,
    authorize(['admin']),
    param('userId').notEmpty().isMongoId().withMessage('Invalid Id'),
    validationError,
    getUser
)

router.delete('/:userId',
    authenticate,
    authorize(['admin']),
    param('userId').notEmpty().isMongoId().withMessage('Invalid Id'),
    validationError,
    deleteUser
)



export default router