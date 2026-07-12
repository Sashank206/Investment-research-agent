# Contributing to FinSight AI

Thank you for your interest in contributing to FinSight AI! We welcome contributions from developers of all skill levels. By participating in this project, you agree to abide by our Code of Conduct.

## How Can I Contribute?

### Reporting Bugs
If you find a bug in the application, please search the issue tracker to see if it has already been reported. If not, open a new issue using our **Bug Report** template. Please include:
- A clear description of the bug.
- Steps to reproduce the behavior.
- Expected vs. actual behavior.
- Screenshots or log outputs if applicable.

### Suggesting Enhancements
We are always looking to improve FinSight AI. If you have ideas for new features or enhancements, please open an issue using the **Feature Request** template.

### Code Contributions
If you want to contribute code to fix a bug or implement a feature, please follow these steps:
1. **Fork the Repository** to your own account.
2. **Create a Branch** for your changes:
   ```bash
   git checkout -b feature/your-feature-name
   # or
   git checkout -b bugfix/your-bugfix-name
   ```
3. **Write Clean Code**: Ensure your code follows the existing style guidelines.
4. **Test Your Changes**: Verify that your modifications do not break existing features.
5. **Commit and Push**: Write descriptive commit messages and push your branch to GitHub.
6. **Submit a Pull Request**: Submit a PR to the `main` branch. Complete the PR template with all requested context.

## Style Guide
- Maintain documentation integrity: Update readme/documentation if you modify environment variables or APIs.
- Keep frontend and backend configurations decoupled.
- Ensure all DB transaction logic is safe and correctly utilizes pool resources.
