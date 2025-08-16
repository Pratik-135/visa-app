import { Logger } from '@nestjs/common';

const logger = new Logger('EnvironmentCheck');

export const checkRequiredEnvVars = () => {
  const requiredVars = [
    'DATABASE_URL',
    'JWT_SECRET',
    'JWT_EXPIRY_TIME',
    'REDIS_HOST',
    'REDIS_PORT',
    'REDIS_PASSWORD',
    'STRIPE_SECRET_KEY',
    'SMTP_HOST',
    'SMTP_PORT',
    'SMTP_USERNAME',
    'SMTP_PASSWORD',
    'S3_BUCKET_NAME',
    'GEMINI_API_KEY',
    'RESEND_API_KEY',
    'NABIL_MERCHANT_ID',
    'NABIL_PAYMENT_URL',
  ];

  const missingVars: string[] = [];

  requiredVars.forEach((varName) => {
    if (!process.env[varName]) {
      missingVars.push(varName);
    }
  });

  if (missingVars.length > 0) {
    logger.error(`Missing required environment variables: ${missingVars.join(', ')}`);
    logger.error('Please check your .env file and ensure all required variables are set.');
    return false;
  }

  logger.log('All required environment variables are set.');
  return true;
}; 