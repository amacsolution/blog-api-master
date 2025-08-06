import { Router } from 'express';
import bcrypt from 'bcrypt'

/**
 * Controllers
 */
import register from '@/controllers/v1/auth/register';
import login from '@/controllers/v1/auth/login'
import {body, cookie} from "express-validator"


/**
 * Middleware
 */
import validationError from '@/middleware/validationErrors'

/**
 * Models
 */
import User from '@/models/user'
import refreshToken from '@/controllers/v1/auth/refresh-token';
import logout from '@/controllers/v1/auth/logout';
import authenticate from '@/middleware/authenticate';

const router = Router()

router.post('/register', 
    body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isLength({ max: 50})
        .withMessage('Email must be max 50 characters long')
        .isEmail()
        .withMessage('Email is invalid')
        .custom( async (val) => {
            const userExist = await User.exists({ email: val});
            if (userExist) {
                throw new Error('This email is already regustered')
            }
        }), 
    body('password')
        .notEmpty()
        .withMessage('password is required!')
        .isLength({ min: 8})
        .withMessage('Password mus be at least 8 characters long'),
    body('role')
        .optional()
        .isString()
        .withMessage('role can only be string')
        .isIn(['admin', 'user'])
        .withMessage('You can not use this role')
        ,
    validationError,
    register
);

router.post('/login',
        body('email')
        .trim()
        .notEmpty()
        .withMessage('Email is required')
        .isLength({ max: 50})
        .withMessage('Email must be max 50 characters long')
        .isEmail()
        .withMessage('Email is invalid')
        .custom( async (val) => {
            const userExist = await User.exists({ email: val});
            if (!userExist) {
                throw new Error('This email is not registered')
            }
        }), 
    body('password')
        .notEmpty()
        .withMessage('password is required!')
        .isLength({ min: 8})
        .withMessage('Password mus be at least 8 characters long')
        .customSanitizer(async (val, { req }) => {
            const { email } = req.body as { email: string };
            const user = await User.findOne({ email }).select('password').lean().exec();

            if ( !user ) {
                throw new Error('User password is invalid');
            }

            const passwordMatch = await bcrypt.compare(val, user.password)

            if ( !passwordMatch ) {
                throw new Error('Password is invalid')
            }
        }),
    validationError,
    login);

router.post('/refresh-token', 
    cookie('refreshToken')
        .notEmpty()
        .withMessage('RefreshToken is empty')
        .isJWT()
        .withMessage('Invalid token'),
    validationError,
    refreshToken)

router.post('/logout',
    authenticate,
    logout)

export default router
