// AWS Lambda function for API Gateway
const https = require('https');
const url = require('url');

exports.handler = async (event) => {
    // Enable CORS
    const headers = {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
    };
    
    // Handle preflight requests
    if (event.httpMethod === 'OPTIONS') {
        return {
            statusCode: 200,
            headers,
            body: ''
        };
    }
    
    try {
        // Extract path from the proxy path
        const path = event.pathParameters?.proxy || '';
        const queryString = event.queryStringParameters 
            ? '?' + new URLSearchParams(event.queryStringParameters).toString()
            : '';
            
        const targetUrl = `https://servicereference.us-east-1.amazonaws.com/${path}${queryString}`;
        
        const response = await makeHttpsRequest(targetUrl);
        
        return {
            statusCode: 200,
            headers: {
                ...headers,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(response)
        };
    } catch (error) {
        console.error('Proxy error:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ error: error.message })
        };
    }
};

function makeHttpsRequest(targetUrl) {
    return new Promise((resolve, reject) => {
        const options = url.parse(targetUrl);
        options.method = 'GET';
        
        const req = https.request(options, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    resolve(JSON.parse(data));
                } catch (e) {
                    resolve(data);
                }
            });
        });
        
        req.on('error', reject);
        req.end();
    });
}