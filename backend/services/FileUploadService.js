// File upload service for NFT metadata and images
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sharp = require('sharp');

class FileUploadService {
  constructor() {
    this.uploadDir = path.join(__dirname, '..', 'uploads');
    this.ensureUploadDir();
    this.setupMulter();
  }

  ensureUploadDir() {
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  setupMulter() {
    const storage = multer.diskStorage({
      destination: (req, file, cb) => {
        cb(null, this.uploadDir);
      },
      filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
      }
    });

    const fileFilter = (req, file, cb) => {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.'));
      }
    };

    this.upload = multer({
      storage,
      fileFilter,
      limits: {
        fileSize: 10 * 1024 * 1024 // 10MB limit
      }
    });
  }

  async processImage(filePath, options = {}) {
    const {
      width = 800,
      height = 800,
      quality = 90,
      format = 'jpeg'
    } = options;

    try {
      const processedPath = filePath.replace(/\.[^/.]+$/, `_processed.${format}`);
      
      await sharp(filePath)
        .resize(width, height, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality })
        .toFile(processedPath);

      return processedPath;
    } catch (error) {
      throw new Error(`Image processing failed: ${error.message}`);
    }
  }

  async generateThumbnail(filePath, size = 200) {
    try {
      const thumbnailPath = filePath.replace(/\.[^/.]+$/, `_thumb.${path.extname(filePath)}`);
      
      await sharp(filePath)
        .resize(size, size, { fit: 'cover' })
        .jpeg({ quality: 80 })
        .toFile(thumbnailPath);

      return thumbnailPath;
    } catch (error) {
      throw new Error(`Thumbnail generation failed: ${error.message}`);
    }
  }

  async uploadToIPFS(filePath) {
    // Simulate IPFS upload
    const fileBuffer = fs.readFileSync(filePath);
    const hash = require('crypto').createHash('sha256').update(fileBuffer).digest('hex');
    
    // In a real implementation, you would upload to IPFS here
    const ipfsHash = `Qm${hash.substring(0, 44)}`;
    
    return {
      hash: ipfsHash,
      url: `https://ipfs.io/ipfs/${ipfsHash}`
    };
  }

  async deleteFile(filePath) {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('File deletion error:', error);
      return false;
    }
  }

  getUploadMiddleware() {
    return this.upload;
  }

  async cleanupOldFiles(maxAge = 24 * 60 * 60 * 1000) { // 24 hours
    try {
      const files = fs.readdirSync(this.uploadDir);
      const now = Date.now();
      
      for (const file of files) {
        const filePath = path.join(this.uploadDir, file);
        const stats = fs.statSync(filePath);
        
        if (now - stats.mtime.getTime() > maxAge) {
          fs.unlinkSync(filePath);
          console.log(`Deleted old file: ${file}`);
        }
      }
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  }
}

module.exports = new FileUploadService();
