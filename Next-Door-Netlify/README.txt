NEXT DOOR — NETLIFY + OPENAI

This is a Netlify-ready static site plus a Netlify serverless function.
The OpenAI key is NOT placed in the HTML or browser JavaScript.

DEPLOY
1. Create a NEW valid OpenAI API key at https://platform.openai.com/api-keys.
   Revoke/rotate the key previously pasted into chat. Do not reuse it.
2. Upload this project to a Git repository (GitHub is easiest). Do NOT add an API key
   to any file and do NOT commit a .env file.
3. In Netlify, choose Add new site > Import an existing project and connect the repository.
4. Build settings:
   - Base directory: leave blank
   - Build command: leave blank
   - Publish directory: public
   - Functions directory: netlify/functions
   netlify.toml already declares these settings.
5. In Netlify site dashboard, go to Site configuration > Environment variables.
   Add:
      OPENAI_API_KEY = your new OpenAI API key
      OPENAI_MODEL = gpt-6.2-astra
6. Trigger a new deploy, then open your Netlify site URL and test the chatbot.

LOCAL PREVIEW
Install Node.js and Netlify CLI, then:
   npm install
   npx netlify dev
Open the local URL shown by Netlify CLI. Do not use Live Server: it does not run
Netlify Functions.

TROUBLESHOOTING
- 500 saying key not configured: add OPENAI_API_KEY in Netlify environment variables and redeploy.
- 401: key invalid, revoked, or not an OpenAI API key.
- 403: your API project may not have access to the selected model.
- 429: check API billing, quota and rate limits.
- If your project cannot access the default model, set OPENAI_MODEL to a model
  enabled for your OpenAI API project.

IMPORTANT
The API key pasted into your earlier chat message should be revoked/rotated.
Never put a secret key in HTML or client-side JavaScript.
No AI can guarantee correct answers to every question. This guide gives general
information and is not a substitute for emergency, legal, medical or caseworker help.
Before public launch, review privacy, safeguarding, retention and abuse-prevention needs.
