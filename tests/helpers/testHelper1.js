// Test utility - Part 1
const testHelper1 = {
  generateMockNFT: () => ({
    id: '1',
    name: 'Mock NFT 1',
    description: 'This is mock NFT number 1',
    image: 'https://example.com/nft1.png'
  }),
  
  generateMockUser: () => ({
    id: '1',
    username: 'testuser1',
    email: 'test1@example.com'
  })
};

module.exports = testHelper1;
