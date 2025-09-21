// src/middleware/validation.js
const Joi = require('joi');

const registerValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string()
      .min(6)
      .max(255)
      .required()
      .email(),
    password: Joi.string()
      .min(6)
      .max(1024)
      .required(),
    role: Joi.string()
      .valid('jobseeker', 'recruiter')
      .required(),
    firstName: Joi.string()
      .min(1)
      .max(50)
      .optional(),
    lastName: Joi.string()
      .min(1)
      .max(50)
      .optional(),
    phone: Joi.string()
      .min(10)
      .max(20)
      .optional(),
    companyName: Joi.string()
      .min(1)
      .max(100)
      .when('role', {
        is: 'recruiter',
        then: Joi.required(),
        otherwise: Joi.optional()
      })
  });

  return schema.validate(data);
};

const loginValidation = (data) => {
  const schema = Joi.object({
    email: Joi.string()
      .min(6)
      .max(255)
      .required()
      .email(),
    password: Joi.string()
      .min(6)
      .max(1024)
      .required()
  });

  return schema.validate(data);
};

const profileUpdateValidation = (data, role) => {
  if (role === 'jobseeker') {
    const schema = Joi.object({
      first_name: Joi.string().max(50).optional(),
      last_name: Joi.string().max(50).optional(),
      phone: Joi.string().max(20).optional(),
      location: Joi.string().max(100).optional(),
      linkedin_url: Joi.string().uri().optional().allow(''),
      github_url: Joi.string().uri().optional().allow(''),
      portfolio_url: Joi.string().uri().optional().allow(''),
      summary: Joi.string().max(1000).optional(),
      skills: Joi.array().items(Joi.string().max(50)).optional(),
      experience: Joi.array().items(Joi.object({
        company: Joi.string().max(100).required(),
        title: Joi.string().max(100).required(),
        period: Joi.string().max(50).required(),
        description: Joi.string().max(500).optional()
      })).optional(),
      education: Joi.array().items(Joi.object({
        institution: Joi.string().max(100).required(),
        degree: Joi.string().max(100).required(),
        field: Joi.string().max(100).required(),
        year: Joi.string().max(10).required()
      })).optional(),
      certifications: Joi.array().items(Joi.string().max(100)).optional()
    });

    return schema.validate(data);
  } else if (role === 'recruiter') {
    const schema = Joi.object({
      company_name: Joi.string().max(100).optional(),
      first_name: Joi.string().max(50).optional(),
      last_name: Joi.string().max(50).optional(),
      phone: Joi.string().max(20).optional(),
      company_website: Joi.string().uri().optional().allow(''),
      company_size: Joi.string().max(50).optional(),
      industry: Joi.string().max(100).optional()
    });

    return schema.validate(data);
  }

  return { error: { details: [{ message: 'Invalid role' }] } };
};

module.exports = {
  registerValidation,
  loginValidation,
  profileUpdateValidation
};