## Summary

<!-- Briefly describe what this pull request changes and why. -->

## Changes Made

- <!-- Key change 1 -->
- <!-- Key change 2 -->

## Related Issue

<!-- e.g., Fixes #12, Relates to #34, or N/A -->

## Testing Performed

<!-- List the exact commands you ran and their results. -->

- [ ] Backend unit tests: `cd backend && uv run pytest -v`
- [ ] Frontend build: `cd frontend && npm run build`
- [ ] Frontend lint: `cd frontend && npm run lint` *(note if failing only due to pre-existing errors)*
- [ ] Manual verification (describe steps below if applicable)

## Security Considerations

<!-- Address any impact on URL validation, git cloning, subprocess execution, auth/JWTs, database queries, secrets, or AI prompts. Write "None" if not applicable. -->

- [ ] No secrets, API keys, `.env` files, or local databases (`*.db`) are included.
- [ ] External inputs remain validated and subprocess calls do not use `shell=True`.

## Screenshots (if applicable)

<!-- Attach before/after screenshots for UI changes. Remove this section if not needed. -->

## Checklist

- [ ] My changes follow the repository's coding conventions and stay focused on the task.
- [ ] I have added or updated tests for behavioral changes (where applicable).
- [ ] I have updated relevant documentation (`README.md`, `backend/README.md`, `frontend/README.md`, `.env.example`) if behavior or configuration changed.
