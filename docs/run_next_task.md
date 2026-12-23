Read .github/copilot-instructions.md and docs/frontend_task_prompts.md.

1. Find the next task. Open docs/frontend_progress.md: the next task is the first one in docs/frontend_task_prompts.md not marked done. If that file does not exist, infer progress from what is already in frontend/ (Task 1 = scaffold, tokens, src/lib/capture.ts, src/api/types.ts; Task 2 = src/api/client.ts, AuthContext, ProtectedRoute, hooks), and say in the PR description which task you inferred. If nothing exists in frontend/, the next task is Task 1. If the previous task's files are missing, stop and explain in the PR description instead of guessing.

2. Implement only that task, exactly as the prompt under its heading describes, following every rule in the instructions file. Do not start any other task. Do not modify the Python code, data/, models/, or any .env file.

3. Create or update docs/frontend_progress.md: mark the task done with today's date, and list follow-ups and anything you could not verify.

4. In frontend/, run npm install, npm run lint and npm run build, and fix failures before opening the pull request. If a check cannot run, say so.

5. Open a pull request titled as given at the end of that task's prompt. In the description, list what you built, the files changed, any dependencies you added, screenshots of each screen and state you built (mock API responses for screenshots only; do not commit the mocks), and anything you could not verify.