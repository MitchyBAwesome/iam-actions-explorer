# AWS IAM Actions Explorer

AWS IAM Actions Explorer is a Vue.js single page application (SPA) for browsing AWS services and viewing their available IAM actions using the AWS Programmatic Service Reference API.

## Features

- **Service Discovery**: Fetches all available AWS services from the Service Reference API
- **Smart Search**: Searchable dropdown with autocomplete for service selection
- **Action Analysis**: Displays IAM actions with detailed annotations and properties
- **Advanced Filtering**: Filter actions by Write, List, Permission Management, Tagging, and Delete properties
- **Visual Indicators**: Color-coded badges for quick action type identification
- **SPA Navigation**: Proper routing with shareable URLs for specific services
- **State Management**: Centralized state with Pinia for scalable data management
- **Component Architecture**: Modular, reusable Vue components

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

1. **Home Page**: The app automatically loads all available AWS services
2. **Service Selection**: Use the searchable dropdown to find and select a service
3. **Action Viewing**: Navigate to `/service/{serviceName}` to view IAM actions
4. **Filtering**: Use the filter controls to narrow down actions by properties
5. **Navigation**: Use browser back/forward buttons or the navigation links

## Architecture

### Components
- `ServiceSelector.vue` - Searchable dropdown for service selection
- `ActionsList.vue` - Display component for IAM actions with badges
- `ActionFilters.vue` - Filter controls for action properties

### Views
- `Home.vue` - Main landing page with service selection
- `ServiceActions.vue` - Service-specific action display page

### State Management
- `stores/awsServices.js` - Pinia store for centralized state management

### Services
- `services/awsApi.js` - API service layer for AWS Service Reference calls

## User Experience Benefits:
1. Quick Visual Scanning - Color-coded badges make it easy to identify action types
2. Focused Analysis - Filter to see only write actions, list actions, etc.
3. Tooltips - Hover over badges for explanations
4. Responsive Design - Works well on mobile devices
5. Clear Hierarchy - Action name prominent, annotations secondary

## Example Use Cases:
1. Security Review: Filter to see only "Write" actions for permission auditing
2. Policy Creation: Use "Permission Management" filter to find relevant actions
3. Resource Discovery: Use "List" filter to find actions for browsing resources
4. Tagging Strategy: Filter "Tagging Only" actions for tag management policies
5. Risk Assessment: Use "Delete" filter to identify potentially destructive actions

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