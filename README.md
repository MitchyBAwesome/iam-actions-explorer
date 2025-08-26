# AWS IAM Actions Viewer

A Vue.js application for browsing AWS services and viewing their available IAM actions using the AWS Programmatic Service Reference API.

## Features

- Fetches all available AWS services from the Service Reference API
- Displays services in a clean, searchable grid layout
- Allows selection of a specific service to view its IAM actions
- Shows action count and outputs actions to console
- Responsive design with loading states and error handling

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser to the URL shown (typically http://localhost:5173)

## Usage

1. The app will automatically load all available AWS services
2. Click on any service card to view its IAM actions
3. Actions will be displayed in the UI and logged to the browser console
4. Use the "Back to Services" button to return to the service list

## API Endpoints Used

- Service list: https://servicereference.us-east-1.amazonaws.com/
- Service actions: Individual URLs provided in the service list response

## CORS Handling

The AWS Service Reference API doesn't include CORS headers, so the development server uses a proxy configuration to route requests through `/api/servicereference/` to avoid CORS issues.

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.