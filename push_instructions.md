# Pushing Code to GitHub

After adding the remote repository and creating your initial commit, you can push your code to GitHub.

Run the following command:

```bash
git push -u origin main
```

This command pushes your code to the 'main' branch of your GitHub repository and sets up tracking.

If you're prompted for GitHub credentials:
1. For username: Enter your GitHub username
2. For password: Use a personal access token (not your GitHub password)

If you haven't created a personal access token yet:
1. Go to GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate a new token with 'repo' permissions
3. Copy the token and use it as the password when prompted

After successfully pushing your code, you can visit your GitHub repository URL to verify that all files have been uploaded correctly.