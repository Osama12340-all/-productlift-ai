# Deployment checklist

- [ ] Upload the full project to a GitHub repository.
- [ ] Confirm `functions/api/generate.js` is at repository root under `functions/api/`.
- [ ] Connect the repository to Cloudflare Pages.
- [ ] Add `GEMINI_API_KEY` as a server-side secret; never commit it.
- [ ] Add `GEMINI_MODEL` as `gemini-2.5-flash` only if that model is available for the account.
- [ ] Redeploy after setting variables.
- [ ] Test English and Arabic interface.
- [ ] Test empty input, normal input, and provider quota errors.
- [ ] Verify mobile layout and copy button.
- [ ] Review current AI provider privacy/terms and hosting quotas before sharing publicly.
