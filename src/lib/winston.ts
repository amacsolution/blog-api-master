import winston from 'winston'
import config from '@/config'


const {combine, timestamp, json, errors, align, printf, colorize} = winston.format

const transports: winston.transport[] = []

if(config.NODE_ENV !== 'production') {
    transports.push(
        new winston.transports.Console({
            format: combine(
                colorize({ all: true}), //add colors to log
                timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }), //Add timestamp to logs
                align(),
                printf(({ timestamp, level, message, ...meta}) => {
                    const metaStr = Object.keys(meta).length 
                    ? `\n${JSON.stringify(meta)}` 
                    : ''

                    return `${timestamp} [${level}]: ${message}${metaStr}`
                })
            )
        })
    )
}


const logger = winston.createLogger({
    level: config.LOG_LEVEL ,// default logging 
    format: combine(timestamp(), errors({ stack: true}), json()), // use JSON format for logs
    transports,
    silent: config.NODE_ENV === 'test'
})

export { logger }