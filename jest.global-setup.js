// Global setup for Jest tests
module.exports = async () => {
  // Set up test environment variables
  process.env.NODE_ENV = 'test';
  process.env.NEXT_PUBLIC_INFURA_API_KEY = 'test-infura-key';
  process.env.NEXT_PUBLIC_ALCHEMY_API_KEY = 'test-alchemy-key';
  process.env.NEXT_PUBLIC_IPFS_GATEWAY = 'https://ipfs.io/ipfs/';
  process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT = 'http://localhost:4000/graphql';
  process.env.JWT_SECRET = 'test-jwt-secret';
  process.env.DATABASE_URL = 'sqlite://test.db';
  
  // Set up test database if needed
  // await setupTestDatabase();
  
  // Set up test server if needed
  // await startTestServer();
  
  console.log('Jest global setup completed');
};
