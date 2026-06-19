import Joi from 'joi';

const envSchema = Joi.object({
  PORT: Joi.number().default(4000),
  MONGO_URI: Joi.string().uri().required(),
  JWT_SECRET: Joi.string().min(32).required(),
  REFRESH_TOKEN_SECRET: Joi.string().min(32).required(),
  CLOUDINARY_URL: Joi.string().uri().optional()
}).unknown(true);

export const validateEnv = () => {
  const { error, value } = envSchema.validate(process.env, { abortEarly: false });
  if (error) {
    const details = error.details.map((detail) => detail.message).join(', ');
    throw new Error(`Environment validation failed: ${details}`);
  }
  return value;
};
