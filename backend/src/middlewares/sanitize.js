import mongoSanitize from 'express-mongo-sanitize';
import xss from 'xss-clean';

export const sanitizeRequest = (req, res, next) => {
  mongoSanitize().sanitize(req, res, () => {
    xss()(req, res, next);
  });
};
