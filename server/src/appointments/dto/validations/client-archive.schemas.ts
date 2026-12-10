import * as Joi from 'joi';
import { ERRORS } from '../../../common/constants/errors.constants';
import { PHONE_REGEX, SHA256_HEX_REGEX } from '../../../common/constants/validation.constants';

export const clientArchivePreviewSchema = Joi.object({
  phone: Joi.string().pattern(PHONE_REGEX).required().messages({
    'string.pattern.base': ERRORS.INVALID_PHONE,
    'any.required': ERRORS.REQUIRED_PHONE,
  }),
});

export const clientArchiveSchema = clientArchivePreviewSchema.keys({
  revision: Joi.string().pattern(SHA256_HEX_REGEX).required().messages({
    '*': ERRORS.CLIENT_ARCHIVE_INVALID_REVISION,
  }),
});
