#!/bin/bash
# Setup script: Run this after cloning to enable git hooks
echo "Setting up git hooks..."
git config core.hooksPath .githooks
echo "✅ Git hooks configured. Hooks are in .githooks/"
echo ""
echo "Rules enforced:"
echo "  - Pre-commit: Blocks file deletions and major doc rewrites"
echo "  - Pre-push: Blocks force pushes"
