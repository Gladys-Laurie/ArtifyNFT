const { create } = require('ipfs-http-client');
const FormData = require('form-data');
const axios = require('axios');
const fs = require('fs');
const path = require('path');

class IPFSService {
  constructor() {
    // Initialize IPFS client
    this.ipfs = create({
      host: process.env.IPFS_HOST || 'localhost',
      port: process.env.IPFS_PORT || 5001,
      protocol: process.env.IPFS_PROTOCOL || 'http'
    });

    // Pinata configuration for backup storage
    this.pinataApiKey = process.env.PINATA_API_KEY;
    this.pinataSecretKey = process.env.PINATA_SECRET_KEY;
    this.pinataGateway = process.env.PINATA_GATEWAY || 'https://gateway.pinata.cloud';
  }

  /**
   * Upload file to IPFS
   */
  async uploadFile(file) {
    try {
      let fileBuffer;
      
      if (Buffer.isBuffer(file)) {
        fileBuffer = file;
      } else if (typeof file === 'string') {
        // If it's a file path
        fileBuffer = fs.readFileSync(file);
      } else if (file.buffer) {
        // If it's a multer file object
        fileBuffer = file.buffer;
      } else {
        throw new Error('Invalid file format');
      }

      // Upload to IPFS
      const result = await this.ipfs.add(fileBuffer);
      const hash = result.path;

      // Also upload to Pinata for redundancy
      if (this.pinataApiKey && this.pinataSecretKey) {
        await this.uploadToPinata(fileBuffer, hash);
      }

      return hash;
    } catch (error) {
      console.error('IPFS upload error:', error);
      throw new Error(`Failed to upload file to IPFS: ${error.message}`);
    }
  }

  /**
   * Upload JSON data to IPFS
   */
  async uploadJSON(data) {
    try {
      const jsonString = JSON.stringify(data, null, 2);
      const jsonBuffer = Buffer.from(jsonString, 'utf8');

      // Upload to IPFS
      const result = await this.ipfs.add(jsonBuffer);
      const hash = result.path;

      // Also upload to Pinata for redundancy
      if (this.pinataApiKey && this.pinataSecretKey) {
        await this.uploadToPinata(jsonBuffer, hash);
      }

      return hash;
    } catch (error) {
      console.error('IPFS JSON upload error:', error);
      throw new Error(`Failed to upload JSON to IPFS: ${error.message}`);
    }
  }

  /**
   * Upload to Pinata for redundancy
   */
  async uploadToPinata(fileBuffer, hash) {
    try {
      const formData = new FormData();
      formData.append('file', fileBuffer, {
        filename: `${hash}.bin`,
        contentType: 'application/octet-stream'
      });

      const metadata = JSON.stringify({
        name: `ArtifyNFT-${hash}`,
        keyvalues: {
          hash: hash,
          timestamp: new Date().toISOString()
        }
      });
      formData.append('pinataMetadata', metadata);

      const options = JSON.stringify({
        cidVersion: 0
      });
      formData.append('pinataOptions', options);

      const response = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', formData, {
        headers: {
          'Content-Type': `multipart/form-data; boundary=${formData.getBoundary()}`,
          'pinata_api_key': this.pinataApiKey,
          'pinata_secret_api_key': this.pinataSecretKey
        }
      });

      console.log('File pinned to Pinata:', response.data.IpfsHash);
      return response.data.IpfsHash;
    } catch (error) {
      console.error('Pinata upload error:', error);
      // Don't throw error here as IPFS upload was successful
    }
  }

  /**
   * Get file from IPFS
   */
  async getFile(hash) {
    try {
      const chunks = [];
      
      for await (const chunk of this.ipfs.cat(hash)) {
        chunks.push(chunk);
      }

      return Buffer.concat(chunks);
    } catch (error) {
      console.error('IPFS get file error:', error);
      throw new Error(`Failed to get file from IPFS: ${error.message}`);
    }
  }

  /**
   * Get JSON data from IPFS
   */
  async getJSON(hash) {
    try {
      const fileBuffer = await this.getFile(hash);
      const jsonString = fileBuffer.toString('utf8');
      return JSON.parse(jsonString);
    } catch (error) {
      console.error('IPFS get JSON error:', error);
      throw new Error(`Failed to get JSON from IPFS: ${error.message}`);
    }
  }

  /**
   * Pin content to IPFS
   */
  async pinContent(hash) {
    try {
      await this.ipfs.pin.add(hash);
      console.log(`Content pinned: ${hash}`);
      return true;
    } catch (error) {
      console.error('IPFS pin error:', error);
      throw new Error(`Failed to pin content: ${error.message}`);
    }
  }

  /**
   * Unpin content from IPFS
   */
  async unpinContent(hash) {
    try {
      await this.ipfs.pin.rm(hash);
      console.log(`Content unpinned: ${hash}`);
      return true;
    } catch (error) {
      console.error('IPFS unpin error:', error);
      throw new Error(`Failed to unpin content: ${error.message}`);
    }
  }

  /**
   * Get IPFS gateway URL
   */
  getGatewayURL(hash) {
    const gateway = process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs';
    return `${gateway}/${hash}`;
  }

  /**
   * Get Pinata gateway URL
   */
  getPinataGatewayURL(hash) {
    return `${this.pinataGateway}/ipfs/${hash}`;
  }

  /**
   * Validate IPFS hash
   */
  isValidHash(hash) {
    // Basic validation for IPFS hash format
    return /^Qm[1-9A-HJ-NP-Za-km-z]{44}$/.test(hash) || 
           /^bafybei[a-z2-7]{52}$/.test(hash);
  }

  /**
   * Get file info from IPFS
   */
  async getFileInfo(hash) {
    try {
      const stats = await this.ipfs.files.stat(`/ipfs/${hash}`);
      return {
        hash,
        size: stats.size,
        type: stats.type,
        blocks: stats.blocks,
        cumulativeSize: stats.cumulativeSize
      };
    } catch (error) {
      console.error('IPFS file info error:', error);
      throw new Error(`Failed to get file info: ${error.message}`);
    }
  }

  /**
   * Check if content exists in IPFS
   */
  async contentExists(hash) {
    try {
      await this.ipfs.cat(hash, { length: 1 });
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Upload multiple files to IPFS
   */
  async uploadMultipleFiles(files) {
    try {
      const results = [];
      
      for (const file of files) {
        const hash = await this.uploadFile(file);
        results.push({
          originalName: file.name || 'unknown',
          hash,
          size: file.size || 0
        });
      }

      return results;
    } catch (error) {
      console.error('IPFS multiple upload error:', error);
      throw new Error(`Failed to upload multiple files: ${error.message}`);
    }
  }

  /**
   * Create directory in IPFS
   */
  async createDirectory(name) {
    try {
      const result = await this.ipfs.files.mkdir(`/${name}`);
      return result;
    } catch (error) {
      console.error('IPFS directory creation error:', error);
      throw new Error(`Failed to create directory: ${error.message}`);
    }
  }

  /**
   * Add file to directory in IPFS
   */
  async addFileToDirectory(directoryPath, fileBuffer, fileName) {
    try {
      const filePath = `${directoryPath}/${fileName}`;
      await this.ipfs.files.write(filePath, fileBuffer, { create: true });
      
      const stats = await this.ipfs.files.stat(filePath);
      return {
        path: filePath,
        hash: stats.hash,
        size: stats.size
      };
    } catch (error) {
      console.error('IPFS add file to directory error:', error);
      throw new Error(`Failed to add file to directory: ${error.message}`);
    }
  }

  /**
   * Get directory contents from IPFS
   */
  async getDirectoryContents(directoryPath) {
    try {
      const contents = [];
      
      for await (const file of this.ipfs.files.ls(directoryPath)) {
        contents.push({
          name: file.name,
          type: file.type,
          size: file.size,
          hash: file.hash
        });
      }

      return contents;
    } catch (error) {
      console.error('IPFS directory contents error:', error);
      throw new Error(`Failed to get directory contents: ${error.message}`);
    }
  }

  /**
   * Clean up old content
   */
  async cleanupOldContent(maxAge = 30 * 24 * 60 * 60 * 1000) { // 30 days
    try {
      const cutoffTime = Date.now() - maxAge;
      // Implementation would depend on how you track content age
      console.log('Cleaning up content older than:', new Date(cutoffTime));
      return true;
    } catch (error) {
      console.error('IPFS cleanup error:', error);
      throw new Error(`Failed to cleanup old content: ${error.message}`);
    }
  }

  /**
   * Get IPFS node status
   */
  async getNodeStatus() {
    try {
      const id = await this.ipfs.id();
      const version = await this.ipfs.version();
      const stats = await this.ipfs.stats.repo();

      return {
        id: id.id,
        addresses: id.addresses,
        version: version.version,
        repoSize: stats.repoSize,
        numObjects: stats.numObjects,
        storageMax: stats.storageMax
      };
    } catch (error) {
      console.error('IPFS node status error:', error);
      throw new Error(`Failed to get node status: ${error.message}`);
    }
  }
}

module.exports = { IPFSService: new IPFSService() };
