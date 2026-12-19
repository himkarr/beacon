import hashlib


def fingerprint(finding) -> str:
    """Stable identity for a finding so the same issue is counted once."""
    raw = f"{finding.tool}|{finding.file}|{finding.line}|{finding.title}"
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()


def dedupe(findings):
    seen = set()
    unique = []

    for finding in findings:
        key = fingerprint(finding)
        if key in seen:
            continue

        seen.add(key)
        finding.fingerprint = key
        unique.append(finding)

    return unique
