import mongoose from 'mongoose'

import config from '@/config'

import type { ConnectOptions } from 'mongoose'
import { logger } from '@/lib/winston'

const clientOptions: ConnectOptions = {
    dbName: 'blog-db',
    appName: 'Blog API',
    serverApi: {
        version: '1',
        strict: true,
        deprecationErrors: true,
    }
}

export const connectToDatabase = async (): Promise<void> => {
    if (!config.MONGO_URI) {
        throw new Error('MONGO_URI is not defined in the environment variables');
    }

    try {  
        await mongoose.connect(config.MONGO_URI, clientOptions);
        logger.info('Connected to MongoDB successfully', {
            uri: config.MONGO_URI,
            options: clientOptions
        });
    } catch (e) {
        if ( e instanceof Error) {
            throw e;
        }
        logger.error("Failed to connect to database:", e)
    }
}

export const disconnectFromDatabase = async (): Promise<void> => {
    try {
        await mongoose.disconnect();
        logger.info('Disconnected from MongoDB successfully', {
            uri: config.MONGO_URI,
            options: clientOptions
        });
    } catch ( e ) {
        if ( e instanceof Error) {
            throw e;
        }
        logger.error("Failed to disconnect from database:", e)
    }
}