import uploadToCloudinary from '@/lib/cloudinary'
import { logger } from '@/lib/winston'
import Blog from '@/models/blog'
import { UploadApiErrorResponse } from 'cloudinary'

import type { NextFunction, Request, Response} from 'express'

const MAX_FILE_SIZE= 2 * 1024 * 1024

const uploadBlogBanner = (method: 'post' | 'put') => {
    return async (req: Request, res: Response, next: NextFunction) => {
        if ( method === 'put' && !req.file) {
            next();
            return;

        }

        if (!req.file){
            res.status(400).json({
                code: 'ValidationError',
                message: "Brak pliku"
            })
            return;
        }

        if (req.file.size > MAX_FILE_SIZE){
            res.status(413).json({
                code: 'ValidationError',
                message: "Plik jest za duży. Maksymalny rozmiar to 2MB"             
            })
            return;
        }

        try {

            const { blogId } = req.body as { blogId?: string }
            const blog = await Blog.findById(blogId).select('banner.publicId').exec()

            const data = await uploadToCloudinary(
                req.file.buffer,
                blog?.banner?.publicId.replace('blog-api/', '')
            );

            if (!data) {
                res.status(500).json({
                    code: 'ServerError',
                    message: "Błąd podczas przesyłania pliku"
                });

                logger.error("Error uploading to Cloudinary",{
                    blogId,
                    publicId: blog?.banner?.publicId,
                });
                return;
            }

            const newBanner = {
                publicId: data.public_id,
                url: data.secure_url,
                width: data.width,
                height: data.height,
            };

            logger.info("Blog banner uploaded successfully", newBanner);

            req.body.banner = newBanner;

            next();
        } catch (err: UploadApiErrorResponse | any) {
            logger.error("Error while uploading blog banner", err)
            res.status(err.http_code).json({
                code: err.http_code < 500 ? 'ValidationError' : err.name,
                message: err.message ,
            })
            return;

        }
    }
}

export default uploadBlogBanner