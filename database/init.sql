-- ArtifyNFT Database Initialization Script
-- This script creates the initial database schema for the ArtifyNFT platform

-- Create database if it doesn't exist
CREATE DATABASE IF NOT EXISTS artifynft;

-- Use the database
\c artifynft;

-- Create users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    address VARCHAR(42) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE,
    bio TEXT,
    avatar_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create NFTs table
CREATE TABLE IF NOT EXISTS nfts (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    image_url TEXT NOT NULL,
    owner_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    price VARCHAR(78) NOT NULL, -- Store as string to handle large numbers (wei)
    is_listed BOOLEAN DEFAULT FALSE,
    creator_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    collection VARCHAR(255),
    token_id VARCHAR(78) NOT NULL,
    contract_address VARCHAR(42) NOT NULL,
    metadata_uri TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create auctions table
CREATE TABLE IF NOT EXISTS auctions (
    id SERIAL PRIMARY KEY,
    nft_id INTEGER REFERENCES nfts(id) ON DELETE CASCADE,
    seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    highest_bid VARCHAR(78) NOT NULL,
    highest_bidder_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    end_time TIMESTAMP NOT NULL,
    started BOOLEAN DEFAULT FALSE,
    ended BOOLEAN DEFAULT FALSE,
    min_bid VARCHAR(78) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create bids table
CREATE TABLE IF NOT EXISTS bids (
    id SERIAL PRIMARY KEY,
    auction_id INTEGER REFERENCES auctions(id) ON DELETE CASCADE,
    bidder_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    amount VARCHAR(78) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create listings table
CREATE TABLE IF NOT EXISTS listings (
    id SERIAL PRIMARY KEY,
    nft_id INTEGER REFERENCES nfts(id) ON DELETE CASCADE,
    seller_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    price VARCHAR(78) NOT NULL,
    active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
    id SERIAL PRIMARY KEY,
    transaction_hash VARCHAR(66) UNIQUE NOT NULL,
    from_address VARCHAR(42) NOT NULL,
    to_address VARCHAR(42) NOT NULL,
    amount VARCHAR(78) NOT NULL,
    gas_used VARCHAR(78),
    gas_price VARCHAR(78),
    block_number BIGINT,
    block_hash VARCHAR(66),
    transaction_type VARCHAR(50) NOT NULL, -- 'mint', 'transfer', 'auction', 'sale'
    nft_id INTEGER REFERENCES nfts(id) ON DELETE SET NULL,
    auction_id INTEGER REFERENCES auctions(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create collections table
CREATE TABLE IF NOT EXISTS collections (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    image_url TEXT,
    creator_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    contract_address VARCHAR(42),
    total_supply INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create user_favorites table
CREATE TABLE IF NOT EXISTS user_favorites (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    nft_id INTEGER REFERENCES nfts(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, nft_id)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_address ON users(address);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_nfts_owner ON nfts(owner_id);
CREATE INDEX IF NOT EXISTS idx_nfts_creator ON nfts(creator_id);
CREATE INDEX IF NOT EXISTS idx_nfts_contract_token ON nfts(contract_address, token_id);
CREATE INDEX IF NOT EXISTS idx_nfts_listed ON nfts(is_listed);
CREATE INDEX IF NOT EXISTS idx_auctions_nft ON auctions(nft_id);
CREATE INDEX IF NOT EXISTS idx_auctions_seller ON auctions(seller_id);
CREATE INDEX IF NOT EXISTS idx_auctions_end_time ON auctions(end_time);
CREATE INDEX IF NOT EXISTS idx_auctions_active ON auctions(started, ended);
CREATE INDEX IF NOT EXISTS idx_bids_auction ON bids(auction_id);
CREATE INDEX IF NOT EXISTS idx_bids_bidder ON bids(bidder_id);
CREATE INDEX IF NOT EXISTS idx_listings_nft ON listings(nft_id);
CREATE INDEX IF NOT EXISTS idx_listings_seller ON listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_active ON listings(active);
CREATE INDEX IF NOT EXISTS idx_transactions_hash ON transactions(transaction_hash);
CREATE INDEX IF NOT EXISTS idx_transactions_from ON transactions(from_address);
CREATE INDEX IF NOT EXISTS idx_transactions_to ON transactions(to_address);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(transaction_type);
CREATE INDEX IF NOT EXISTS idx_transactions_block ON transactions(block_number);
CREATE INDEX IF NOT EXISTS idx_collections_creator ON collections(creator_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON user_favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_nft ON user_favorites(nft_id);

-- Create triggers for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_nfts_updated_at BEFORE UPDATE ON nfts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_auctions_updated_at BEFORE UPDATE ON auctions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_listings_updated_at BEFORE UPDATE ON listings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collections_updated_at BEFORE UPDATE ON collections
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for development
INSERT INTO users (address, username, bio) VALUES
    ('0x1234567890123456789012345678901234567890', 'artist1', 'Digital artist creating unique NFTs'),
    ('0x2345678901234567890123456789012345678901', 'collector1', 'NFT collector and enthusiast'),
    ('0x3456789012345678901234567890123456789012', 'creator2', 'Blockchain artist and developer')
ON CONFLICT (address) DO NOTHING;

-- Insert sample collections
INSERT INTO collections (name, description, creator_id) VALUES
    ('Digital Dreams', 'A collection of surreal digital artworks', 1),
    ('Crypto Landscapes', 'Beautiful landscapes in the metaverse', 3)
ON CONFLICT DO NOTHING;

-- Insert sample NFTs
INSERT INTO nfts (name, description, image_url, owner_id, price, is_listed, creator_id, collection, token_id, contract_address, metadata_uri) VALUES
    ('Abstract Art #1', 'A beautiful abstract piece', 'https://via.placeholder.com/300/FF5733/FFFFFF?text=NFT+1', 1, '1000000000000000000', true, 1, 'Digital Dreams', '1', '0xNFTContract1', 'ipfs://metadata1'),
    ('Digital Landscape', 'A serene digital landscape', 'https://via.placeholder.com/300/33FF57/FFFFFF?text=NFT+2', 2, '500000000000000000', true, 3, 'Crypto Landscapes', '2', '0xNFTContract1', 'ipfs://metadata2'),
    ('Cyberpunk City', 'Vibrant cyberpunk city at night', 'https://via.placeholder.com/300/3357FF/FFFFFF?text=NFT+3', 3, '2000000000000000000', true, 1, 'Digital Dreams', '3', '0xNFTContract1', 'ipfs://metadata3')
ON CONFLICT DO NOTHING;

-- Insert sample auctions
INSERT INTO auctions (nft_id, seller_id, highest_bid, highest_bidder_id, end_time, started, ended, min_bid) VALUES
    (1, 1, '1200000000000000000', 2, NOW() + INTERVAL '24 hours', true, false, '1000000000000000000'),
    (2, 3, '600000000000000000', 1, NOW() + INTERVAL '48 hours', true, false, '500000000000000000')
ON CONFLICT DO NOTHING;

-- Insert sample listings
INSERT INTO listings (nft_id, seller_id, price, active) VALUES
    (1, 1, '1000000000000000000', true),
    (2, 2, '500000000000000000', true),
    (3, 3, '2000000000000000000', true)
ON CONFLICT DO NOTHING;

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE artifynft TO artifynft;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO artifynft;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO artifynft;
