// Jest setup file for testing configuration
import '@testing-library/jest-dom';

// Mock Next.js router
jest.mock('next/router', () => ({
  useRouter() {
    return {
      route: '/',
      pathname: '/',
      query: {},
      asPath: '/',
      push: jest.fn(),
      pop: jest.fn(),
      reload: jest.fn(),
      back: jest.fn(),
      prefetch: jest.fn().mockResolvedValue(undefined),
      beforePopState: jest.fn(),
      events: {
        on: jest.fn(),
        off: jest.fn(),
        emit: jest.fn(),
      },
      isFallback: false,
    };
  },
}));

// Mock Next.js Image component
jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => {
    // eslint-disable-next-line @next/next/no-img-element
    return <img {...props} />;
  },
}));

// Mock Next.js Link component
jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ children, href, ...props }) => {
    return (
      <a href={href} {...props}>
        {children}
      </a>
    );
  },
}));

// Mock window.ethereum for Web3 testing
Object.defineProperty(window, 'ethereum', {
  value: {
    isMetaMask: true,
    request: jest.fn(),
    on: jest.fn(),
    removeListener: jest.fn(),
    selectedAddress: '0x1234567890123456789012345678901234567890',
    chainId: '0x1',
  },
});

// Mock Web3 provider
jest.mock('ethers', () => ({
  ethers: {
    BrowserProvider: jest.fn().mockImplementation(() => ({
      getSigner: jest.fn().mockResolvedValue({
        getAddress: jest.fn().mockResolvedValue('0x1234567890123456789012345678901234567890'),
        signMessage: jest.fn().mockResolvedValue('0xsignedmessage'),
      }),
      getNetwork: jest.fn().mockResolvedValue({ chainId: 1 }),
      send: jest.fn().mockResolvedValue('0x1234567890123456789012345678901234567890'),
    })),
    formatEther: jest.fn((wei) => (parseInt(wei) / 1e18).toString()),
    parseEther: jest.fn((ether) => (parseFloat(ether) * 1e18).toString()),
  },
}));

// Mock IPFS client
jest.mock('ipfs-http-client', () => ({
  create: jest.fn().mockResolvedValue({
    add: jest.fn().mockResolvedValue({ path: 'QmHash123' }),
    cat: jest.fn().mockResolvedValue(Buffer.from('mock data')),
  }),
}));

// Mock GraphQL client
jest.mock('@apollo/client', () => ({
  ApolloClient: jest.fn(),
  InMemoryCache: jest.fn(),
  createHttpLink: jest.fn(),
  gql: jest.fn(),
  useQuery: jest.fn(),
  useMutation: jest.fn(),
  useSubscription: jest.fn(),
}));

// Mock environment variables
process.env.NEXT_PUBLIC_INFURA_API_KEY = 'test-infura-key';
process.env.NEXT_PUBLIC_ALCHEMY_API_KEY = 'test-alchemy-key';
process.env.NEXT_PUBLIC_IPFS_GATEWAY = 'https://ipfs.io/ipfs/';
process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT = 'http://localhost:4000/graphql';

// Global test utilities
global.mockFetch = (data, status = 200) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: jest.fn().mockResolvedValue(data),
    text: jest.fn().mockResolvedValue(JSON.stringify(data)),
  });
};

global.mockFetchError = (error) => {
  global.fetch = jest.fn().mockRejectedValue(error);
};

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();
});

// Setup and teardown
beforeAll(() => {
  // Global setup
});

afterAll(() => {
  // Global cleanup
});
