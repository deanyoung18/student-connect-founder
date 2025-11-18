import { createClient } from '@base44/sdk';
// import { getAccessToken } from '@base44/sdk/utils/auth-utils';

// Create a client with authentication required
export const base44 = createClient({
  appId: "691ce807f1f2690f6b450e42", 
  requiresAuth: true // Ensure authentication is required for all operations
});
