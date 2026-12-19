from app.models.finding import Finding


# Semgrep reports ERROR / WARNING / INFO, while the dashboard expects the
# CRITICAL / HIGH / MEDIUM / LOW scale used by the other tools.
SEMGREP_SEVERITY = {
    "ERROR": "HIGH",
    "WARNING": "MEDIUM",
    "INFO": "LOW",
    "CRITICAL": "CRITICAL",
    "HIGH": "HIGH",
    "MEDIUM": "MEDIUM",
    "LOW": "LOW",
}


def normalize_semgrep(results):

    findings = []

    for item in results:

        extra = item.get("extra", {})
        metadata = extra.get("metadata") or {}

        category = metadata.get("category")
        if isinstance(category, list):
            category = category[0] if category else None

        findings.append(
            Finding(
                tool="Semgrep",
                severity=SEMGREP_SEVERITY.get(
                    str(extra.get("severity", "INFO")).upper(),
                    "INFO",
                ),
                title=item.get("check_id", "Unknown"),
                message=extra.get("message", ""),
                file=item.get("path", ""),
                line=item.get("start", {}).get("line"),
                category=category,
            )
        )

    return findings


def normalize_gitleaks(results):

    findings = []

    for item in results:

        findings.append(
            Finding(
                tool="Gitleaks",
                severity="HIGH",
                title=item.get("RuleID", "Secret"),
                message=f"Potential secret detected ({item.get('Description', '')})",
                file=item.get("File", ""),
                line=item.get("StartLine"),
                category="Secret",
            )
        )

    return findings


def normalize_bandit(results):

    findings = []

    severity_map = {
        "LOW": "LOW",
        "MEDIUM": "MEDIUM",
        "HIGH": "HIGH",
    }

    for item in results:

        findings.append(
            Finding(
                tool="Bandit",
                severity=severity_map.get(
                    item.get("issue_severity", "LOW"),
                    "LOW",
                ),
                title=item.get("test_name", "Bandit Finding"),
                message=item.get("issue_text", ""),
                file=item.get("filename", ""),
                line=item.get("line_number"),
                category=item.get("test_id"),
            )
        )

    return findings


def normalize_trivy(results):

    findings = []

    severity_map = {
        "UNKNOWN": "INFO",
        "LOW": "LOW",
        "MEDIUM": "MEDIUM",
        "HIGH": "HIGH",
        "CRITICAL": "CRITICAL",
    }

    for result in results:

        target = result.get("Target", "")

        for vuln in result.get("Vulnerabilities", []):

            findings.append(
                Finding(
                    tool="Trivy",
                    severity=severity_map.get(
                        vuln.get("Severity", "LOW"),
                        "LOW",
                    ),
                    title=vuln.get("VulnerabilityID", ""),
                    message=vuln.get("Title")
                    or vuln.get("Description", ""),
                    file=target,
                    line=None,
                    category="Dependency",
                    package=vuln.get("PkgName"),
                )
            )

        for secret in result.get("Secrets", []):

            findings.append(
                Finding(
                    tool="Trivy",
                    severity=severity_map.get(
                        secret.get("Severity", "LOW"),
                        "LOW",
                    ),
                    title=secret.get("RuleID", "Secret"),
                    message=secret.get("Title", secret.get("Category", "Secret detected")),
                    file=target,
                    line=secret.get("StartLine"),
                    category="Secret",
                )
            )

        for misconfig in result.get("Misconfigurations", []):

            findings.append(
                Finding(
                    tool="Trivy",
                    severity=severity_map.get(
                        misconfig.get("Severity", "LOW"),
                        "LOW",
                    ),
                    title=misconfig.get("ID", "Misconfiguration"),
                    message=misconfig.get("Title", misconfig.get("Message", "")),
                    file=target,
                    line=misconfig.get("StartLine"),
                    category="Misconfiguration",
                )
            )

    return findings
