// Smart contract security audit utilities
const { ethers } = require('hardhat');

class SecurityAuditService {
  constructor() {
    this.vulnerabilities = [];
    this.recommendations = [];
  }

  async auditContract(contractAddress, contractABI) {
    console.log(`Starting security audit for contract: ${contractAddress}`);
    
    const contract = new ethers.Contract(contractAddress, contractABI, ethers.provider);
    
    // Check for common vulnerabilities
    await this.checkReentrancy(contract);
    await this.checkIntegerOverflow(contract);
    await this.checkAccessControl(contract);
    await this.checkGasOptimization(contract);
    
    return {
      vulnerabilities: this.vulnerabilities,
      recommendations: this.recommendations,
      score: this.calculateSecurityScore()
    };
  }

  async checkReentrancy(contract) {
    try {
      // Check for reentrancy vulnerabilities
      const functions = contract.interface.fragments.filter(f => f.type === 'function');
      
      for (const func of functions) {
        if (func.stateMutability !== 'view' && func.stateMutability !== 'pure') {
          // Check if function modifies state and makes external calls
          this.recommendations.push({
            type: 'reentrancy',
            severity: 'high',
            message: `Function ${func.name} should use ReentrancyGuard`,
            suggestion: 'Add nonReentrant modifier to prevent reentrancy attacks'
          });
        }
      }
    } catch (error) {
      console.error('Error checking reentrancy:', error);
    }
  }

  async checkIntegerOverflow(contract) {
    try {
      // Check for integer overflow vulnerabilities
      const solcVersion = await this.getSolcVersion(contract);
      
      if (this.isOldSolcVersion(solcVersion)) {
        this.vulnerabilities.push({
          type: 'integer_overflow',
          severity: 'medium',
          message: 'Contract uses old Solidity version without automatic overflow protection',
          solution: 'Upgrade to Solidity 0.8.0+ or use SafeMath library'
        });
      }
    } catch (error) {
      console.error('Error checking integer overflow:', error);
    }
  }

  async checkAccessControl(contract) {
    try {
      // Check for proper access control
      const functions = contract.interface.fragments.filter(f => f.type === 'function');
      
      const adminFunctions = functions.filter(f => 
        f.name.includes('set') || 
        f.name.includes('update') || 
        f.name.includes('withdraw')
      );
      
      if (adminFunctions.length > 0) {
        this.recommendations.push({
          type: 'access_control',
          severity: 'high',
          message: 'Ensure admin functions have proper access control',
          suggestion: 'Use OpenZeppelin AccessControl or Ownable patterns'
        });
      }
    } catch (error) {
      console.error('Error checking access control:', error);
    }
  }

  async checkGasOptimization(contract) {
    try {
      // Check for gas optimization opportunities
      const functions = contract.interface.fragments.filter(f => f.type === 'function');
      
      this.recommendations.push({
        type: 'gas_optimization',
        severity: 'low',
        message: 'Review functions for gas optimization opportunities',
        suggestion: 'Use packed structs, minimize storage reads, and optimize loops'
      });
    } catch (error) {
      console.error('Error checking gas optimization:', error);
    }
  }

  getSolcVersion(contract) {
    // Simulate getting Solidity version
    return '0.7.6';
  }

  isOldSolcVersion(version) {
    const major = parseInt(version.split('.')[1]);
    return major < 8;
  }

  calculateSecurityScore() {
    const highVulns = this.vulnerabilities.filter(v => v.severity === 'high').length;
    const mediumVulns = this.vulnerabilities.filter(v => v.severity === 'medium').length;
    const lowVulns = this.vulnerabilities.filter(v => v.severity === 'low').length;
    
    let score = 100;
    score -= highVulns * 25;
    score -= mediumVulns * 15;
    score -= lowVulns * 5;
    
    return Math.max(0, score);
  }

  generateAuditReport() {
    return {
      timestamp: new Date(),
      summary: {
        totalIssues: this.vulnerabilities.length,
        highSeverity: this.vulnerabilities.filter(v => v.severity === 'high').length,
        mediumSeverity: this.vulnerabilities.filter(v => v.severity === 'medium').length,
        lowSeverity: this.vulnerabilities.filter(v => v.severity === 'low').length
      },
      vulnerabilities: this.vulnerabilities,
      recommendations: this.recommendations,
      securityScore: this.calculateSecurityScore()
    };
  }
}

module.exports = SecurityAuditService;
