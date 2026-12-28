# Security

Report vulnerabilities through GitHub private vulnerability reporting.
Do not post credentials, production captures or exploit details in issues.

Treat all data as text. Keep URLs application-controlled and serve only
trusted, escaped fragments. The path check does not authorize a request.
Protect state changes and configure CSP in the application. Serve local
assets with nosniff, preserve integrity hashes and license notices, and
never enable arbitrary expressions for user-provided values.

When upgrading, inspect upstream advisories, distribution manifests and
licenses. Verify each new digest against the reviewed upstream commit and
rerun the cross-language and browser checks. Do not deploy unverified bytes.
