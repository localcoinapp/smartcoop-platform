#!/bin/bash
# -----------------------------------------------------------------------------
# This script initializes a Git repository, cleans its history to remove
# sensitive files, and pushes the clean code to the specified GitHub remote.
#
# HOW TO RUN:
# 1. Make sure you have Git installed and configured with your GitHub account.
# 2. Make sure you have added your SSH key to your GitHub account.
# 3. Make the script executable: `chmod +x publish-to-github.sh`
# 4. Run the script: `./publish-to-github.sh`
# -----------------------------------------------------------------------------

# --- Configuration ---
GIT_REMOTE_URL="git@github.com:localcoinapp/smartcoop-platform.git"
COMMIT_MESSAGE="Initial commit of the LocalCoin platform"

# --- Script Logic ---
echo "Starting repository publication process..."

# 1. Reset the history and clean the working directory
echo "Resetting repository to remove traces of secrets..."
# Remove the .git directory and re-initialize to start fresh
rm -rf .git
git init -b main
git remote add origin "$GIT_REMOTE_URL"

# 2. Create a clean initial commit with only .gitignore
echo "Creating a clean initial commit..."
# Add only the .gitignore file first and commit it. This ensures all subsequent
# 'git add' commands will respect the ignore rules.
git add .gitignore
git commit -m "Initial commit: Add .gitignore"

# 3. Add all remaining files, commit, and push
echo "Staging all other files..."
git add .

echo "Committing remaining files..."
git commit -m "$COMMIT_MESSAGE"

echo "Pushing to GitHub..."
# Use --force to overwrite the remote history with our new, clean history.
git push -u origin main --force

# Check the exit status of the push command
if [ $? -eq 0 ]; then
  echo ""
  echo "✅ Code has been successfully pushed to the main branch of your GitHub repository."
  echo "You can view it at: https://github.com/localcoinapp/smartcoop-platform"
else
  echo ""
  echo "❌ ERROR: Failed to push to GitHub. The remote repository may have rejected the push."
  echo "Please check the error messages above for details."
  exit 1
fi
