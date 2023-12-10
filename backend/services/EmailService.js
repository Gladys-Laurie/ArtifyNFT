// Email service for notifications
const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransporter({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async sendWelcomeEmail(user) {
    const mailOptions = {
      from: process.env.FROM_EMAIL,
      to: user.email,
      subject: 'Welcome to ArtifyNFT',
      html: `
        <h1>Welcome to ArtifyNFT, ${user.username}!</h1>
        <p>Thank you for joining our NFT marketplace.</p>
      `
    };
    
    return await this.transporter.sendMail(mailOptions);
  }

  async sendBidNotification(user, auction) {
    const mailOptions = {
      from: process.env.FROM_EMAIL,
      to: user.email,
      subject: 'New Bid on Your Auction',
      html: `
        <h1>New Bid Alert!</h1>
        <p>Someone placed a bid on your auction for ${auction.nft.name}</p>
      `
    };
    
    return await this.transporter.sendMail(mailOptions);
  }
}

module.exports = new EmailService();
