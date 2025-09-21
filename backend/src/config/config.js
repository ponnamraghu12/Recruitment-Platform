// Phase-1 RAGHU.P 13/09/2025
// Backend - src/config/config.js

const path = require('path');

// Environment variables with defaults
const config = {
  // Server configuration
  server: {
    port: process.env.PORT || 5000,
    host: process.env.HOST || 'localhost',
    env: process.env.NODE_ENV || 'development'
  },

  // Database configuration
  database: {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    name: process.env.DB_NAME || 'job_platform_mvp',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'password',
    dialect: 'postgres',
    pool: {
      min: parseInt(process.env.DB_POOL_MIN) || 0,
      max: parseInt(process.env.DB_POOL_MAX) || 5,
      acquire: parseInt(process.env.DB_POOL_ACQUIRE) || 30000,
      idle: parseInt(process.env.DB_POOL_IDLE) || 10000
    },
    logging: process.env.NODE_ENV === 'development' ? console.log : false
  },

  // JWT configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },

  // Password hashing
  bcrypt: {
    saltRounds: parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12
  },

  // File upload configuration
  upload: {
    // Base upload directory
    baseDir: process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads'),
    
    // Resume files
    resumeDir: path.join(process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads'), 'resumes'),
    
    // Profile pictures
    profilePicDir: path.join(process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads'), 'profiles'),
    
    // Maximum file size (5MB)
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024,
    
    // Allowed file types
    allowedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
    allowedDocumentTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]
  },

  // Email configuration (for future use)
  email: {
    service: process.env.EMAIL_SERVICE || 'gmail',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true' || false,
    auth: {
      user: process.env.EMAIL_USER || '',
      pass: process.env.EMAIL_PASS || ''
    },
    from: process.env.EMAIL_FROM || 'noreply@jobplatform.com'
  },

  // CORS configuration
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'x-requested-with']
  },

  // Rate limiting configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // limit each IP to 100 requests per windowMs
    message: {
      error: 'Too many requests from this IP, please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false
  },

  // Session configuration (if using sessions)
  session: {
    secret: process.env.SESSION_SECRET || 'your-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: process.env.NODE_ENV === 'production',
      httpOnly: true,
      maxAge: parseInt(process.env.SESSION_MAX_AGE) || 24 * 60 * 60 * 1000 // 24 hours
    }
  },

  // Security configuration
  security: {
    // Helmet configuration
    helmet: {
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          scriptSrc: ["'self'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'"],
          fontSrc: ["'self'", 'https:', 'data:'],
          objectSrc: ["'none'"],
          mediaSrc: ["'self'"],
          frameSrc: ["'none'"]
        }
      },
      crossOriginEmbedderPolicy: false
    }
  },

  // Logging configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    file: {
      enabled: process.env.LOG_TO_FILE === 'true' || false,
      filename: process.env.LOG_FILE || 'app.log',
      maxsize: parseInt(process.env.LOG_MAX_SIZE) || 5242880, // 5MB
      maxFiles: parseInt(process.env.LOG_MAX_FILES) || 5
    },
    console: {
      enabled: process.env.NODE_ENV === 'development' || true,
      colorize: true,
      timestamp: true
    }
  },

  // API configuration
  api: {
    prefix: process.env.API_PREFIX || '/api/v1',
    version: '1.0.0'
  },

  // Pagination defaults
  pagination: {
    defaultPage: 1,
    defaultLimit: 10,
    maxLimit: 100
  },

  // Cache configuration (Redis if needed)
  cache: {
    enabled: process.env.CACHE_ENABLED === 'true' || false,
    redis: {
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT) || 6379,
      password: process.env.REDIS_PASSWORD || '',
      db: parseInt(process.env.REDIS_DB) || 0,
      ttl: parseInt(process.env.REDIS_TTL) || 3600 // 1 hour default TTL
    }
  },

  // PDF generation configuration
  pdf: {
    options: {
      format: 'A4',
      border: {
        top: '0.5in',
        right: '0.5in',
        bottom: '0.5in',
        left: '0.5in'
      },
      quality: '75',
      type: 'pdf',
      timeout: 30000
    },
    templates: {
      modern: 'modern-template.html',
      classic: 'classic-template.html',
      minimal: 'minimal-template.html'
    }
  },

  // Search configuration
  search: {
    // Full text search configuration
    minSearchLength: 2,
    maxSearchLength: 100,
    fuzzySearchThreshold: 0.6,
    
    // Elasticsearch configuration (if implemented later)
    elasticsearch: {
      host: process.env.ELASTICSEARCH_HOST || 'localhost:9200',
      apiVersion: '7.x',
      maxRetries: 3,
      requestTimeout: 60000
    }
  },

  // Monitoring and health check
  monitoring: {
    healthCheck: {
      enabled: true,
      endpoint: '/health',
      interval: 30000 // 30 seconds
    },
    metrics: {
      enabled: process.env.METRICS_ENABLED === 'true' || false,
      endpoint: '/metrics'
    }
  },

  // Feature flags
  features: {
    chatbot: {
      enabled: true,
      maxConversationLength: 50
    },
    resumeGeneration: {
      enabled: true,
      maxResumesPerUser: 5
    },
    profileSearch: {
      enabled: true,
      advancedFilters: true
    },
    notifications: {
      enabled: process.env.NOTIFICATIONS_ENABLED === 'true' || false,
      email: false, // Will be enabled when email service is configured
      push: false   // For future implementation
    }
  },

  // Development specific configurations
  development: {
    seedDatabase: process.env.SEED_DB === 'true' || false,
    mockData: true,
    detailedErrors: true,
    logRequests: true
  },

  // Production specific configurations
  production: {
    compression: true,
    minifyResponses: true,
    secureHeaders: true,
    httpsOnly: true
  },

  // Testing configuration
  test: {
    database: {
      name: 'job_platform_test',
      logging: false
    },
    jwt: {
      expiresIn: '1h'
    },
    mockServices: true
  }
};

// Environment-specific overrides
if (config.server.env === 'production') {
  // Production overrides
  config.database.logging = false;
  config.logging.console.enabled = false;
  config.logging.file.enabled = true;
}

if (config.server.env === 'test') {
  // Test overrides
  config.database.name = config.test.database.name;
  config.database.logging = config.test.database.logging;
  config.jwt.expiresIn = config.test.jwt.expiresIn;
}

// Validation function to ensure required configurations are present
const validateConfig = () => {
  const requiredConfigs = [
    'server.port',
    'database.name',
    'jwt.secret'
  ];

  const missing = requiredConfigs.filter(configPath => {
    const keys = configPath.split('.');
    let current = config;
    
    for (const key of keys) {
      if (!current || !current.hasOwnProperty(key)) {
        return true;
      }
      current = current[key];
    }
    
    return !current;
  });

  if (missing.length > 0) {
    throw new Error(`Missing required configuration: ${missing.join(', ')}`);
  }
};

// Helper function to get configuration by path
const get = (path, defaultValue = null) => {
  const keys = path.split('.');
  let current = config;
  
  for (const key of keys) {
    if (!current || !current.hasOwnProperty(key)) {
      return defaultValue;
    }
    current = current[key];
  }
  
  return current;
};

// Helper function to check if feature is enabled
const isFeatureEnabled = (feature) => {
  return get(`features.${feature}.enabled`, false);
};

module.exports = {
  ...config,
  validateConfig,
  get,
  isFeatureEnabled
};
