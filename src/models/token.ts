import { Schema, model, Types } from 'mongoose'

interface IToken {
    token: string;
    userId: Types.ObjectId
}

const tokenSchema = new Schema<IToken>({
    token: {
        type: String,
        require: true,
    },
    userId:{
        type: Schema.Types.ObjectId
    }
})

export default model<IToken>('Token', tokenSchema)