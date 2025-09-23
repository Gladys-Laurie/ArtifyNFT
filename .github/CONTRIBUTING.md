# Contributing to ArtifyNFT

Thank you for your interest in contributing to ArtifyNFT! This document provides guidelines and information for contributors.

## Table of Contents
- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contributing Guidelines](#contributing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Coding Standards](#coding-standards)
- [Testing](#testing)
- [Documentation](#documentation)

## Code of Conduct

This project follows the [Contributor Covenant Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code.

## Getting Started

1. Fork the repository
2. Clone your fork locally
3. Create a new branch for your feature/fix
4. Make your changes
5. Test your changes
6. Submit a pull request

## Development Setup

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Git
- Docker (optional)

### Installation
```bash
# Clone the repository
git clone https://github.com/Gladys-Laurie/ArtifyNFT.git
cd ArtifyNFT

# Install dependencies
npm install

# Set up environment variables
cp env.example .env.local
# Edit .env.local with your configuration

# Start development servers
npm run dev
```

### Project Structure
```
ArtifyNFT/
├── frontend/          # Next.js frontend application
├── backend/           # Express.js backend API
├── contracts/         # Smart contracts (Solidity)
├── database/          # Database schemas and migrations
├── docs/              # Documentation
├── tests/             # Test files
└── scripts/           # Utility scripts
```

## Contributing Guidelines

### Before You Start
- Check existing issues and pull requests
- Discuss major changes in an issue first
- Ensure your changes align with the project goals

### Branch Naming
- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test improvements

### Commit Messages
Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
type(scope): description

[optional body]

[optional footer(s)]
```

Examples:
- `feat(frontend): add NFT creation form`
- `fix(contracts): resolve auction end time bug`
- `docs(readme): update installation instructions`

## Pull Request Process

### Before Submitting
- [ ] Ensure all tests pass
- [ ] Run linting and formatting checks
- [ ] Update documentation if needed
- [ ] Add tests for new functionality
- [ ] Ensure your code follows the style guidelines

### PR Description
- Clearly describe what the PR does
- Reference any related issues
- Include screenshots for UI changes
- List any breaking changes

### Review Process
- All PRs require at least one review
- Address review feedback promptly
- Keep PRs focused and reasonably sized
- Update your PR if the main branch changes

## Issue Guidelines

### Bug Reports
- Use the bug report template
- Provide clear reproduction steps
- Include environment details
- Add relevant logs or screenshots

### Feature Requests
- Use the feature request template
- Explain the problem and proposed solution
- Provide use cases and acceptance criteria
- Consider the impact on existing functionality

## Coding Standards

### JavaScript/TypeScript
- Use ESLint and Prettier configurations
- Follow the existing code style
- Use meaningful variable and function names
- Add JSDoc comments for complex functions
- Prefer const/let over var

### React Components
- Use functional components with hooks
- Implement proper prop types
- Use meaningful component names
- Keep components focused and reusable
- Follow the existing component structure

### Smart Contracts
- Follow Solidity style guide
- Use OpenZeppelin contracts when possible
- Add comprehensive comments
- Implement proper access controls
- Include events for important actions

## Testing

### Frontend Tests
```bash
npm run test:frontend
npm run test:frontend:coverage
```

### Backend Tests
```bash
npm run test:backend
npm run test:backend:coverage
```

### Contract Tests
```bash
npm run test:contracts
npm run test:contracts:coverage
```

### Test Requirements
- Write tests for new functionality
- Maintain or improve test coverage
- Use descriptive test names
- Test both success and failure cases
- Mock external dependencies

## Documentation

### Code Documentation
- Add JSDoc comments for functions
- Document complex algorithms
- Explain business logic
- Update README for new features

### API Documentation
- Document new API endpoints
- Include request/response examples
- Update GraphQL schema documentation
- Add error handling examples

## Getting Help

- Check existing documentation
- Search closed issues for similar problems
- Ask questions in discussions
- Join our community channels

## Recognition

Contributors will be recognized in:
- CONTRIBUTORS.md file
- Release notes
- Project documentation

Thank you for contributing to ArtifyNFT! 🎨
