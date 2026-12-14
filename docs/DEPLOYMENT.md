# Native Vercel deployment preparation

No deployment has been executed or authorized. Connect GitHub only after owner deployment approval because importing a project can immediately build and publish it.

## Configuration

Use the Next.js preset, repository root, Node.js 24.x, npm ci and npm run build. Keep framework output defaults. Set production branch main. Native Git integration supplies preview deployments for feature branches and PRs and production deployments after approved merges into main. Require CI before merge through branch protection. This must be configured in GitHub settings and is not enforced by the workflow file alone. Native deployments can build independently of GitHub CI, so merge policy is the production gate. No deployment token workflow is needed.

Set CANALIX_LIVE_ENABLED=false, GUARD_FALLBACK_ENABLED=false, OMNIROUTE_ENABLED=false and CANALIX_ALLOW_CREDIT_FALLBACK=false in both Preview and Production. Do not add provider credentials for the disabled release. Omitted live flag also disables inference. Never use NEXT_PUBLIC_ for credentials. All remaining server-only placeholders and bounded limits are documented in .env.example. Keep LangChain tracing disabled.

Future activation requires owner approval, reliable primary input/output guard validation, a separately validated token budget, privacy/spending controls and shared rate limiting behind trusted ingress. Current process-local limits are insufficient for distributed live inference. Keep the complete interface and backend available while the API returns a no-store unavailable response.

## Hobby eligibility and limits

Repository inspection identified a public repository owned by a personal GitHub user. Vercel Hobby is for personal non-commercial use. The owner must confirm that this portfolio's use qualifies. Public personal repositories avoid the private-organization repository limitation, but commit authorship/account linking and Vercel permissions still need dashboard verification.

The optimized videos are 19,955,494 and 7,324,969 bytes. Native static paths are /videos/devsim-ai.mp4 and /videos/studentops-ai.mp4. They are compatible with ordinary Next.js static delivery. Vercel documents a 100 MB Hobby CLI source-upload limit, which is not a per-video Git-integration limit. Demo traffic consumes included transfer. Confirm current account quotas before connection. Verify range responses, caching and mobile playback on an approved preview before release.

Keep existing security headers. Motion lab and character states remain available as completed functionality. Restrict them at deployment routing only if the owner requests it.

## Rollback

For an approved deployment, select a previously verified deployment in Vercel and use its rollback control, confirming plan eligibility. Alternatively revert the faulty merge through a reviewed GitHub PR and merge after CI, allowing native Git integration to rebuild. Keep live inference disabled in all rollback environments. Environment changes require a new deployment to take effect. Preserve existing Git branches and checkpoints.

## Sources

- https://vercel.com/docs/git
- https://vercel.com/docs/plans/hobby
- https://vercel.com/docs/limits
- https://vercel.com/docs/deployments/troubleshoot-project-collaboration

CI runs on GitHub-hosted Ubuntu with read-only contents permission, Node 24, lockfile installation and no provider secrets. No paid infrastructure or custom deployment credentials are introduced.
