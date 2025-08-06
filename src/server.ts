import express from "express";
import cors, { CorsOptions } from "cors";
import cookieParser from "cookie-parser";
import compression from "compression";
import helmet from "helmet";
import config from "@/config";
import limiter from "@/lib/express_rate_limit";
import { connectToDatabase, disconnectFromDatabase } from "@/lib/mongoose";
import { logger } from "@/lib/winston";

/**
 * Router
 */
import v1Routes from "@/routes/v1";

const app = express();

const corsOptions: CorsOptions = {
  origin(origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) {
    if (
      config.NODE_ENV === "development" ||
      !origin ||
      config.WHITELIST_ORIGINS.includes(origin)
    ) {
      callback(null, true);
    } else {
      callback(new Error(`Error in accessing from ${origin}`), false);
      logger.warn(`Error in accessing from ${origin}`);
    }
  },
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(
  compression({
    threshold: 1024, // only for responses larger than 1KB
  })
);
app.use(helmet());
app.use(limiter);

(async () => {
  try {
    await connectToDatabase();
    app.use('/api/v1', v1Routes);

    app.listen(config.PORT, () => {
      console.info(`server is running on http://localhost:${config.PORT}`)
    })
  } catch (e) {
    logger.warn('Error starting the server:', e);

    if (config.NODE_ENV === 'production') {
      process.exit(1); // Exit the process with failure
    }
  }
})();


const handleServerShutdown = async () => {
  try {
    logger.info('Shutting down server gracefully...');
    await disconnectFromDatabase();
    logger.info('SERVER SHUTDOWN  ')
    process.exit(0); // Exit the process gracefully
  } catch (error) {
    logger.warn('Error during server shutdown:', error);
  }
}

process.on('SIGINT', handleServerShutdown);
process.on('SIGTERM', handleServerShutdown);