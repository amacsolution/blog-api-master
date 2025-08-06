import { Schema, model, Types } from 'mongoose'
import {genSlug} from '@/utils/index'

export interface IBlog {
    title: string;
    slug: string;
    content: string;
    banner: {
        publicId: string;
        url: string;
        width: string;
        height: string;
    };
    author: Types.ObjectId;
    viewsCount: number;
    likesCount: number;
    commentsCount: number;
    status: 'draft' | 'published'
}

const blogSchema = new Schema<IBlog> (
    {
        title: {
            type: String,
            required: [true, "Title is required"],
            maxLength: [100, 'Max is 100'],
        },
        slug: {
            type: String,
            required: [true, "Slug is required"],
            unique: [true, 'must be unique']
        },
        content: {
            type: String,
            required: [true, "Content is required"],
        },
        banner: {
            publicId:{
                type: String,
                required: [true, 'Required']
            },
            url:{
                type: String,
                required: [true, 'Required']
            },
            width:{
                type: String,
                required: [true, 'Required']
            },
            height:{
                type: String,
                required: [true, 'Required']
            },
        },
        author: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, "Author is required"]
        },
        viewsCount: {
            type: Number,
            default: 0
        },
        likesCount: {
            type: Number,
            default: 0
        },
        commentsCount: {
            type: Number,
            default: 0
        },
        status: {
            type: String,
            enum: {
                values: ['draft', 'published'],
                message: 'only draft and published are possible not {VALUE}'
            }
        },
    },{
        timestamps: {
            createdAt: 'publishedAt'
        }
    }
)

blogSchema.pre('validate', function(next) {
    if (this.title && !this.slug){
        this.slug = genSlug(this.title);
    }

    next();
})

export default model<IBlog>('Blog', blogSchema)