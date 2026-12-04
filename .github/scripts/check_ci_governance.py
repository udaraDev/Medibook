import glob
import os
import re
import sys


def main() -> int:
    wf_files = sorted(
        p.replace("\\", "/")
        for p in glob.glob(".github/workflows/*.yml") + glob.glob(".github/workflows/*.yaml")
    )
    if os.path.exists(".github/workflows/deploy.yml"):
        print("BLOCKED: Legacy push-to-deploy workflow .github/workflows/deploy.yml must not exist in HEAD.", file=sys.stderr)
        return 1
    if not wf_files:
        print("BLOCKED: No active governance CI workflow found under .github/workflows/.", file=sys.stderr)
        return 1

    sha_ref = re.compile(r"uses:\s*([^\s#]+)")
    sha_pinned = re.compile(r"^[^@]+@[0-9a-f]{40}$")
    forbidden = [
        "appleboy/",
        "pull_request_target",
        "packages: write",
        "docker/build-push-action",
        "docker/login-action",
        "OCI_HOST",
        "OCI_SSH_KEY",
    ]

    for path in wf_files:
        with open(path, "r", encoding="utf-8") as fh:
            txt = fh.read()
        if re.search(r"(?m)^\s*push\s*:", txt) or re.search(r"(?m)^\s*on\s*:\s*\[[^\]]*\bpush\b", txt):
            print(f"BLOCKED: {path} declares an automatic push trigger during deployment isolation.", file=sys.stderr)
            return 1
        if "permissions: {}" not in txt:
            print(f"BLOCKED: {path} must declare top-level permissions: {{}}.", file=sys.stderr)
            return 1
        if "timeout-minutes:" not in txt:
            print(f"BLOCKED: {path} must declare explicit job timeout-minutes.", file=sys.stderr)
            return 1
        if "concurrency:" not in txt:
            print(f"BLOCKED: {path} must declare concurrency controls.", file=sys.stderr)
            return 1
        for tok in forbidden:
            if tok in txt:
                print(f'BLOCKED: Forbidden deployment/registry token "{tok}" detected in {path}.', file=sys.stderr)
                return 1
        for ref in sha_ref.findall(txt):
            if not sha_pinned.match(ref):
                print(f'BLOCKED: Unpinned GitHub Action "{ref}" in {path}; 40-char commit SHA required.', file=sys.stderr)
                return 1

    print(f"GOVERNANCE PASS: Verified {len(wf_files)} isolated CI workflow(s); automatic deploy disabled.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
