# CloudFront Proxy Configuration

## Option: Add API Origin to CloudFront

1. **Add a new origin** to your CloudFront distribution:
   - Origin Domain: `servicereference.us-east-1.amazonaws.com`
   - Protocol: HTTPS only
   - Origin Path: (leave empty)

2. **Create a new behavior** for `/api/servicereference/*`:
   - Path Pattern: `/api/servicereference/*`
   - Origin: The AWS API origin you just created
   - Viewer Protocol Policy: Redirect HTTP to HTTPS
   - Allowed HTTP Methods: GET, HEAD, OPTIONS, PUT, POST, PATCH, DELETE
   - Cache Policy: CachingDisabled (for dynamic API responses)
   - Origin Request Policy: CORS-S3Origin or create custom

3. **Custom Headers** (if needed):
   - Add any required headers for the AWS API

This way CloudFront acts as your proxy, eliminating CORS issues.