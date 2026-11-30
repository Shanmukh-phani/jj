import { getDatabaseState } from '../config/db.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiResponse } from '../utils/ApiResponse.js';

export const getHealth = asyncHandler(async (_req, res) => {
  const database = getDatabaseState();

  res.status(200).json(
    new ApiResponse(
      200,
      {
        service: 'jnj-interiors-api',
        environment: env.nodeEnv,
        database,
        timestamp: new Date().toISOString(),
      },
      database === 'connected' ? 'Service is healthy' : 'Service is running without a database connection',
    ),
  );
});
