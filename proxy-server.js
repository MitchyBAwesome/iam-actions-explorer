const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

// Enable CORS for all routes
app.use(cors());

// Proxy middleware for AWS Service Reference API
app.use('/api/servicereference', createProxyMiddleware({
  target: 'https://servicereference.us-east-1.amazonaws.com',
  changeOrigin: true,
  pathRewrite: {
    '^/api/servicereference': '', // remove base path
  },
}));

app.listen(PORT, () => {
  console.log(`Proxy server running on port ${PORT}`);
});