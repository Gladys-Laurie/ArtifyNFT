# Contributing to ArtifyNFT

Thank you for your interest in contributing to ArtifyNFT! This document provides guidelines and information for contributors.

## 🤝 How to Contribute

### Reporting Issues

Before creating an issue, please:
1. Check if the issue already exists
2. Use the appropriate issue template
3. Provide detailed information about the problem

### Suggesting Features

We welcome feature suggestions! Please:
1. Check if the feature has been requested before
2. Provide a clear description of the feature
3. Explain the use case and benefits
4. Consider implementation complexity

### Code Contributions

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Make your changes**
4. **Add tests for new functionality**
5. **Run the test suite**
   ```bash
   npm test
   ```
6. **Commit your changes**
   ```bash
   git commit -m "feat: add amazing feature"
   ```
7. **Push to your branch**
   ```bash
   git push origin feature/amazing-feature
   ```
8. **Open a Pull Request**

## 📋 Development Guidelines

### Code Style

- Use TypeScript for all new code
- Follow ESLint configuration
- Use Prettier for code formatting
- Write meaningful variable and function names
- Add JSDoc comments for public APIs

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Test additions or changes
- `chore`: Build process or auxiliary tool changes

Examples:
```
feat(auth): add wallet signature verification
fix(marketplace): resolve listing price validation
docs: update API documentation
test(nft): add unit tests for NFT service
```

### Testing Requirements

- Write unit tests for new functionality
- Maintain test coverage above 90%
- Include integration tests for API endpoints
- Test error cases and edge conditions

### Pull Request Process

1. **Update documentation** if needed
2. **Add tests** for new functionality
3. **Ensure all tests pass**
4. **Update version numbers** if applicable
5. **Request review** from maintainers

### Review Process

- All PRs require at least one review
- Address feedback promptly
- Keep PRs focused and small
- Use draft PRs for work in progress

## 🏗️ Development Setup

### Prerequisites

- Node.js 16+
- npm 8+
- Git
- MetaMask wallet
- IPFS node (optional)

### Local Development

1. **Clone your fork**
   ```bash
   git clone https://github.com/YOUR_USERNAME/ArtifyNFT.git
   cd ArtifyNFT
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start development servers**
   ```bash
   # Terminal 1: Backend
   npm run dev:backend
   
   # Terminal 2: Frontend
   npm run dev:frontend
   ```

5. **Run tests**
   ```bash
   npm test
   ```

### Smart Contract Development

1. **Install Hardhat**
   ```bash
   npm install --save-dev hardhat
   ```

2. **Compile contracts**
   ```bash
   npm run compile
   ```

3. **Run contract tests**
   ```bash
   npm run test:contracts
   ```

4. **Deploy to local network**
   ```bash
   npm run deploy:local
   ```

## 🧪 Testing

### Running Tests

```bash
# All tests
npm test

# Unit tests only
npm run test:unit

# Integration tests only
npm run test:integration

# Contract tests only
npm run test:contracts

# Test coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### Writing Tests

- Use Jest for unit tests
- Use Supertest for API tests
- Use Hardhat for contract tests
- Mock external dependencies
- Test both success and error cases

### Test Structure

```
tests/
├── unit/                 # Unit tests
│   ├── services/        # Service layer tests
│   ├── utils/           # Utility function tests
│   └── components/      # Component tests
├── integration/         # Integration tests
│   ├── api/            # API endpoint tests
│   └── e2e/            # End-to-end tests
└── contracts/          # Smart contract tests
```

## 📚 Documentation

### Code Documentation

- Use JSDoc for functions and classes
- Document complex algorithms
- Include usage examples
- Keep README files updated

### API Documentation

- Document all API endpoints
- Include request/response examples
- Specify error codes and messages
- Update GraphQL schema documentation

### User Documentation

- Write clear user guides
- Include screenshots for UI changes
- Document configuration options
- Provide troubleshooting guides

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Environment Information**
   - OS and version
   - Node.js version
   - Browser and version
   - Wallet type and version

2. **Steps to Reproduce**
   - Clear, numbered steps
   - Expected vs actual behavior
   - Screenshots or videos if helpful

3. **Additional Context**
   - Error messages
   - Console logs
   - Network requests
   - Related issues

## 💡 Feature Requests

When suggesting features:

1. **Problem Statement**
   - What problem does this solve?
   - Who would benefit from this feature?

2. **Proposed Solution**
   - How should this feature work?
   - Any design considerations?

3. **Alternatives Considered**
   - What other solutions were considered?
   - Why is this approach preferred?

## 🔒 Security

### Reporting Security Issues

For security vulnerabilities, please:
1. **DO NOT** create public issues
2. Email security@artifynft.com
3. Include detailed information
4. Allow time for response before disclosure

### Security Guidelines

- Never commit secrets or API keys
- Use environment variables for configuration
- Validate all user inputs
- Follow secure coding practices
- Keep dependencies updated

## 🏷️ Release Process

### Version Numbering

We use [Semantic Versioning](https://semver.org/):
- `MAJOR`: Breaking changes
- `MINOR`: New features (backward compatible)
- `PATCH`: Bug fixes (backward compatible)

### Release Checklist

- [ ] All tests pass
- [ ] Documentation updated
- [ ] Version numbers updated
- [ ] CHANGELOG.md updated
- [ ] Security review completed
- [ ] Performance testing done

## 📞 Getting Help

### Community Support

- 💬 [Discord](https://discord.gg/artifynft)
- 🐛 [GitHub Issues](https://github.com/Gladys-Laurie/ArtifyNFT/issues)
- 📖 [Documentation](https://docs.artifynft.com)

### Developer Resources

- 📚 [API Documentation](https://api-docs.artifynft.com)
- 🔧 [Development Guide](https://dev-guide.artifynft.com)
- 🎨 [Design System](https://design.artifynft.com)

## 🎯 Areas for Contribution

### High Priority

- 🐛 Bug fixes and stability improvements
- 📚 Documentation improvements
- 🧪 Test coverage improvements
- 🔒 Security enhancements

### Medium Priority

- 🚀 Performance optimizations
- 🎨 UI/UX improvements
- 🌐 Internationalization
- 📱 Mobile responsiveness

### Low Priority

- 🎨 Design system components
- 🔧 Developer tools
- 📊 Analytics and monitoring
- 🎮 Gamification features

## 📄 License

By contributing to ArtifyNFT, you agree that your contributions will be licensed under the MIT License.

## 🙏 Recognition

Contributors will be:
- Listed in the project's contributors section
- Mentioned in release notes for significant contributions
- Invited to the core contributors team for sustained contributions

Thank you for contributing to ArtifyNFT! 🎉
