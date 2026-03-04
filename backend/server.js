const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const path = require('path');

dotenv.config();

const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Swagger documentation
const swaggerDocument = YAML.load(path.join(__dirname, 'swagger/swagger.yaml'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Routes
app.use('/api/users', require('./routes/users'));

// 📌 ГЛАВНАЯ СТРАНИЦА - информация об API
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'User Management API',
    version: '1.0.0',
    description: 'REST API for managing users with Swagger documentation',
    endpoints: {
      users: {
        getAll: {
          method: 'GET',
          url: '/api/users',
          description: 'Get all users'
        },
        getById: {
          method: 'GET',
          url: '/api/users/:id',
          description: 'Get user by ID'
        },
        create: {
          method: 'POST',
          url: '/api/users',
          description: 'Create a new user',
          body: {
            name: 'string (required)',
            email: 'string (required)',
            age: 'number (optional)'
          }
        },
        update: {
          method: 'PUT',
          url: '/api/users/:id',
          description: 'Update user by ID',
          body: {
            name: 'string (optional)',
            email: 'string (optional)',
            age: 'number (optional)'
          }
        },
        delete: {
          method: 'DELETE',
          url: '/api/users/:id',
          description: 'Delete user by ID'
        }
      },
      documentation: {
        method: 'GET',
        url: '/api-docs',
        description: 'Interactive Swagger documentation'
      },
      health: {
        method: 'GET',
        url: '/health',
        description: 'Health check endpoint'
      }
    },
    links: {
      swagger: 'http://localhost:5000/api-docs',
      health: 'http://localhost:5000/health',
      users: 'http://localhost:5000/api/users'
    },
    timestamp: new Date().toISOString()
  });
});

// 📌 HEALTH CHECK - проверка работоспособности
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK',
    message: 'Server is running',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// 📌 API INFO - дополнительная информация
app.get('/api/info', (req, res) => {
  res.status(200).json({
    success: true,
    name: 'User Management API',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    platform: process.platform,
    memory: process.memoryUsage(),
    endpoints: [
      'GET /',
      'GET /health',
      'GET /api/info',
      'GET /api/users',
      'GET /api/users/:id',
      'POST /api/users',
      'PUT /api/users/:id',
      'DELETE /api/users/:id',
      'GET /api-docs'
    ]
  });
});

// 📌 404 HANDLER - для несуществующих маршрутов
app.use((req, res) => {
  res.status(404).json({ 
    success: false,
    error: 'Route not found',
    message: `Cannot ${req.method} ${req.url}`,
    availableEndpoints: [
      'GET /',
      'GET /health',
      'GET /api/info',
      'GET /api-docs',
      'GET /api/users',
      'POST /api/users',
      'PUT /api/users/:id',
      'DELETE /api/users/:id'
    ],
    documentation: 'http://localhost:5000/api-docs'
  });
});

// 📌 ERROR HANDLER - для обработки ошибок
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({ 
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

const PORT = process.env.PORT || 5000;

// Запуск сервера
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(50));
  console.log('✅ SERVER STARTED SUCCESSFULLY');
  console.log('='.repeat(50));
  console.log(`📍 PORT:        ${PORT}`);
  console.log(`📍 MODE:        ${process.env.NODE_ENV || 'development'}`);
  console.log(`📍 NODE VERSION: ${process.version}`);
  console.log('\n📌 AVAILABLE ENDPOINTS:');
  console.log('   └─ 🏠 Main:         http://localhost:' + PORT);
  console.log('   └─ 📚 Swagger:      http://localhost:' + PORT + '/api-docs');
  console.log('   └─ 💪 Health:       http://localhost:' + PORT + '/health');
  console.log('   └─ ℹ️  Info:         http://localhost:' + PORT + '/api/info');
  console.log('   └─ 👥 Users:        http://localhost:' + PORT + '/api/users');
  console.log('\n📁 DATA STORAGE:');
  console.log('   └─ ' + path.join(__dirname, 'data/users.json'));
  console.log('='.repeat(50) + '\n');
});

// Обработка необработанных исключений
process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err);
  process.exit(1);
});