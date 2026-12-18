# AI Portfolio
Personal portfolio with a Gemini-powered chat endpoint deployed on Vercel.

## Setup
1. Import this repository into Vercel using the Other framework preset; no build step is required.
2. Set GEMINI_API_KEY in Vercel environment variables, never in source code.
3. Deploy and verify the page and POST /api/chat with a short message.

The endpoint uses Node.js fetch and AbortSignal.timeout; use Node.js 22 or later.
Run `node --test tests/chat.test.cjs` for mocked API regression tests.

## Deployment safeguards
The handler validates message/history types and sizes, times out upstream requests, and limits requests to 10 per minute per client per running instance. This in-memory limiter is NOT a global quota: serverless instances and restarts reset it. Configure a shared rate limit in your hosting firewall and Gemini quotas/billing alerts before broad promotion. Do not trust forwarded headers on non-Vercel deployments without configuring a trusted proxy.

Chat text is sent to Google Gemini. Question text is not sent to Google Analytics by the updated frontend. Public source contains professional background and a contact email; keep it suitable for public viewing. Removing information from the latest version does not remove it from Git history.

## License
No open-source license has been selected. Obtain the owner's permission before reusing the code.
