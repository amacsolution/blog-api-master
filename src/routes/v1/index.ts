import { Router } from 'express';

/**
 * Controllers
 */
import authRouter from '@/routes/v1/auth';
import userRouter from '@/routes/v1/user';
import blogRouter from '@/routes/v1/blog';
import likeRouter from '@/routes/v1/like';
import commentsRouter from '@/routes/v1/comments';


const router = Router();

// default route
router.get('/', (_req, res) => {
    res.status(200).json({
        message: 'Api is running',
        status: 'ok',
        ver: '1.0.0',
        timeStamp: new Date().toISOString(),
    });
});

router.use('/auth', authRouter);

router.use('/users', userRouter);
router.use('/blog', blogRouter);

router.use('/likes', likeRouter);
router.use('/comments', commentsRouter)

export default router;