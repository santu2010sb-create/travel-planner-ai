# Automated Google Apps Script deployment

The workflow `.github/workflows/deploy-apps-script.yml` updates the existing Apps Script deployment whenever files under `apps-script/` change on `main`, or when manually run from GitHub Actions.

## One-time setup (no source-code copy/paste)

A repository administrator must add these three **Actions repository secrets** under GitHub → Settings → Secrets and variables → Actions:

- `CLASPRC_JSON`: the clasp authentication credentials JSON for a Google account that has Editor access to the Apps Script project. Treat this as a password. Never commit it or send it in chat.
- `APPS_SCRIPT_ID`: the Script ID from Apps Script Project Settings.
- `APPS_SCRIPT_DEPLOYMENT_ID`: the ID of the existing Web App deployment that the frontend already calls. Do not use the Web App URL or its `/exec` suffix.

The Google account used for clasp must have access to the script. The Apps Script API must be enabled for the relevant Google account/project. The existing deployment must be editable by that account.

## Important

- This workflow pushes the repository's `apps-script/Code.gs` source and updates the specified existing deployment; it does not create a new URL.
- Do not store Gemini API keys in GitHub secrets for this deployment workflow. The Gemini key remains in Apps Script Script Properties.
- Do not add credentials to the repository, issues, pull requests, or chat.
- First run should be manually triggered and monitored. Later pushes to `apps-script/**` trigger deployment automatically.
- If the deployment ID or account permissions are wrong, the workflow fails without silently creating a different deployment.
