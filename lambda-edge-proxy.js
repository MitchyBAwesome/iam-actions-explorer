// Lambda@Edge function to proxy API requests
// Deploy this to us-east-1 and associate with CloudFront

const https = require('https');
const url = require('url');

exports.handler = async (event) => {
    const request = event.Records[0].cf.request;
    
    // Only handle API requests
    if (!request.uri.startsWith('/api/servicereference')) {
        return request;
    }
    
    // Extract the path after /api/servicereference
    const apiPath = request.uri.replace('/api/servicereference', '');
    const queryString = request.querystring ? `?${request.querystring}` : '';
    
    // Target AWS API
    const targetUrl = `https://servicereference.us-east-1.amazonaws.com${apiPath}${queryString}`;
    
    try {
        const response = await makeHttpsRequest(targetUrl);
        
        return {
            status: '200',
            statusDescription: 'OK',
            headers: {
                'content-type': [{ key: 'Content-Type', value: 'application/json' }],
                'access-control-allow-origin': [{ key: 'Access-Control-Allow-Origin', value: '*' }],
                'access-control-allow-methods': [{ key: 'Access-Control-Allow-Methods', value: 'GET, POST, OPTIONS' }],
                'access-control-allow-headers': [{ key: 'Access-Control-Allow-Headers', value: 'Content-Type' }]
            },
            body: JSON.stringify(response)
        };
    } catch (error) {
        return {
            status: '500',
            statusDescription: 'Internal Server Error',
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