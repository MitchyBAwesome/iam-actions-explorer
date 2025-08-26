# Deploy Proxy to AWS

## Option 1: API Gateway + Lambda (Recommended)

1. **Create Lambda Function:**
   ```bash
   # Zip the lambda function
   zip lambda-proxy.zip lambda-proxy.js
   
   # Create the function (replace with your role ARN)
   aws lambda create-function \
     --function-name aws-iam-proxy \
     --runtime nodejs18.x \
     --role arn:aws:iam::YOUR-ACCOUNT:role/lambda-execution-role \
     --handler lambda-proxy.handler \
     --zip-file fileb://lambda-proxy.zip
   ```

2. **Create API Gateway:**
   ```bash
   # Create REST API
   aws apigateway create-rest-api --name aws-iam-proxy-api
   
   # Get the API ID from the response, then create resource
   aws apigateway create-resource \
     --rest-api-id YOUR-API-ID \
     --parent-id ROOT-RESOURCE-ID \
     --path-part "{proxy+}"
   ```

3. **Set Environment Variable:**
   After deployment, set `VITE_PROXY_URL` to your API Gateway URL:
   ```
   VITE_PROXY_URL=https://your-api-id.execute-api.region.amazonaws.com/prod/api/servicereference
   ```

## Option 2: CloudFront Behavior (Simpler)

Add this behavior to your existing CloudFront distribution:
- Path Pattern: `/api/servicereference/*`
- Origin: `servicereference.us-east-1.amazonaws.com`
- Cache Policy: CachingDisabled
- Origin Request Policy: CORS-S3Origin

## Option 3: Use Existing Express Server

Deploy `proxy-server.js` to:
- AWS ECS/Fargate
- AWS EC2
- Vercel/Netlify

Then set `VITE_PROXY_URL` to your deployed server URL.