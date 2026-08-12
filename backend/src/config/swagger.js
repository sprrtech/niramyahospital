// config/swagger.js
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

// Set up Swagger JSDoc configuration
const options = {
  definition: {
    openapi: '3.0.0',  // OpenAPI version
    info: {
      title: 'Express API',
      version: '1.0.0',
      description: 'A simple Express API with Swagger documentation',
      contact: {
        name: 'Your Name',
        email: 'your-email@example.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:3000', // Base URL for your API
      },
    ],
  },
  // Specify where to find your API docs
  apis: ['./src/routes/*.js', './src/controllers/*.js'],  // Include all relevant files with JSDoc comments
};

const swaggerSpec = swaggerJSDoc(options);

export { swaggerUi, swaggerSpec };
