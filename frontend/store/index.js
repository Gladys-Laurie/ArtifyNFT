// Redux store configuration for ArtifyNFT
import { createStore, applyMiddleware, combineReducers } from 'redux';
import { composeWithDevTools } from 'redux-devtools-extension';
import thunk from 'redux-thunk';

// NFT reducer
const nftReducer = (state = { nfts: [], loading: false, error: null }, action) => {
  switch (action.type) {
    case 'FETCH_NFTS_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_NFTS_SUCCESS':
      return { ...state, loading: false, nfts: action.payload };
    case 'FETCH_NFTS_FAILURE':
      return { ...state, loading: false, error: action.payload };
    case 'CREATE_NFT_SUCCESS':
      return { ...state, nfts: [...state.nfts, action.payload] };
    case 'UPDATE_NFT_SUCCESS':
      return {
        ...state,
        nfts: state.nfts.map(nft =>
          nft.id === action.payload.id ? action.payload : nft
        )
      };
    default:
      return state;
  }
};

// User reducer
const userReducer = (state = { user: null, loading: false, error: null }, action) => {
  switch (action.type) {
    case 'LOGIN_START':
      return { ...state, loading: true, error: null };
    case 'LOGIN_SUCCESS':
      return { ...state, loading: false, user: action.payload };
    case 'LOGIN_FAILURE':
      return { ...state, loading: false, error: action.payload };
    case 'LOGOUT':
      return { ...state, user: null };
    case 'UPDATE_PROFILE_SUCCESS':
      return { ...state, user: { ...state.user, ...action.payload } };
    default:
      return state;
  }
};

// Auction reducer
const auctionReducer = (state = { auctions: [], loading: false, error: null }, action) => {
  switch (action.type) {
    case 'FETCH_AUCTIONS_START':
      return { ...state, loading: true, error: null };
    case 'FETCH_AUCTIONS_SUCCESS':
      return { ...state, loading: false, auctions: action.payload };
    case 'FETCH_AUCTIONS_FAILURE':
      return { ...state, loading: false, error: action.payload };
    case 'CREATE_AUCTION_SUCCESS':
      return { ...state, auctions: [...state.auctions, action.payload] };
    case 'PLACE_BID_SUCCESS':
      return {
        ...state,
        auctions: state.auctions.map(auction =>
          auction.id === action.payload.auctionId
            ? { ...auction, currentBid: action.payload.amount, highestBidder: action.payload.bidder }
            : auction
        )
      };
    default:
      return state;
  }
};

// Wallet reducer
const walletReducer = (state = { connected: false, account: null, balance: '0' }, action) => {
  switch (action.type) {
    case 'WALLET_CONNECT_SUCCESS':
      return { ...state, connected: true, account: action.payload.account, balance: action.payload.balance };
    case 'WALLET_DISCONNECT':
      return { ...state, connected: false, account: null, balance: '0' };
    case 'WALLET_BALANCE_UPDATE':
      return { ...state, balance: action.payload };
    default:
      return state;
  }
};

// Combine reducers
const rootReducer = combineReducers({
  nfts: nftReducer,
  user: userReducer,
  auctions: auctionReducer,
  wallet: walletReducer
});

// Create store
const store = createStore(
  rootReducer,
  composeWithDevTools(applyMiddleware(thunk))
);

export default store;
