import { Schema, model} from 'mongoose'
import bcrypt from 'bcrypt'

export interface IUser {
    username: string,
    email: string,
    password: string,
    role: 'user' | 'admin',
    firstName?: string,
    lastName?: string,
    socialLinks?: {
        website?: string,
        facebook?: string,
        linkedin?: string,
        instagram?: string,
        x?: string,
        youtube?: string;
    }
}

const userSchema = new Schema<IUser> ({
    username: {
        type: String,
        required: [true, 'Username is required'],
        maxLength: [20, 'Username must be less than 20 characters'],
        minLength: [3, 'Username must be at least 3 characters'],
        unique: [true, 'Username already exists'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: [true, 'Email already exists'],
        maxlength : [60, 'Email must be less than 60 characters'],        
    },
    password: {
        type: String,
        required: [true, 'Password is required'],
        minLength: [6, 'Password must be at least 6 characters'],
        select: false,
    },
    role: {
        type: String,
        required: [true, 'Role is required'],
        enum: {
            values: ['user', 'admin'],
            message: '{VALUE} is not a valid role'
        },
        default: 'user',
    },
    firstName: {
        type: String,
        maxLength: [30, 'First name must be less than 30 characters'],
    },
    lastName: {
        type: String,
        maxLength: [40, 'Last Name must be less than 40 characters']
    },
    socialLinks: {
        website: {
            type: String,
            maxLength: [100, 'Website must be less than 100 characters']
        },
        facebook: {
            type: String,
            maxLength: [100, 'Facebook link must be less than 100 characters']
        },
        linkedin: {
            type: String,
            maxLength: [100, 'Linkedin link must be less than 100 characters']
        },
        instagram: {
            type: String,
            maxLength: [100, 'Instagram link must be less than 100 characters']
        },
        x: {
            type: String,
            maxLength: [100, 'X link must be less than 100 characters']
        },
        youtube: {
            type: String,
            maxLength: [100, 'Youtube channel link must be less than 100 characters']
        },
    }
}, {
    timestamps: true,

})

userSchema.pre('save', async function (next) {
    if (!this.isModified('password')){
        next();
        return;
    }

    //bcrypt hash password to secure db procedures

    this.password = await bcrypt.hash(this.password, 10);
    next();
})

export default model<IUser>('User', userSchema);