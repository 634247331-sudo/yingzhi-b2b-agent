# Security Notes

This project is a static GitHub Pages site. It can run a local rule-based AI agent without any API key.

If you configure an AI API key in the browser, the key is stored in localStorage and used directly from the client browser.
This is suitable for internal testing only. For production use, add a backend proxy or serverless function to keep API keys off the client.
