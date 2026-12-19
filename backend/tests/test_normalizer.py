from app.models.finding import Finding
from app.scanner.dedupe import dedupe
from app.scanner.normalizer import normalize_bandit, normalize_semgrep


def test_semgrep_severity_is_mapped_to_dashboard_scale():
    results = [
        {
            "check_id": "python.lang.security.audit.eval",
            "path": "app.py",
            "start": {"line": 12},
            "extra": {
                "severity": "ERROR",
                "message": "Avoid eval",
                "metadata": {"category": "security"},
            },
        }
    ]

    [finding] = normalize_semgrep(results)

    assert finding.severity == "HIGH"
    assert finding.category == "security"
    assert finding.line == 12


def test_bandit_keeps_test_id_as_category():
    results = [
        {
            "test_name": "subprocess_popen_with_shell_equals_true",
            "test_id": "B602",
            "issue_severity": "HIGH",
            "issue_text": "shell=True",
            "filename": "run.py",
            "line_number": 8,
        }
    ]

    [finding] = normalize_bandit(results)

    assert finding.severity == "HIGH"
    assert finding.category == "B602"


def test_dedupe_keeps_one_copy_and_sets_fingerprint():
    first = Finding(
        tool="Semgrep",
        severity="HIGH",
        title="SQL injection",
        message="",
        file="db.py",
        line=4,
    )
    second = Finding(
        tool="Semgrep",
        severity="HIGH",
        title="SQL injection",
        message="",
        file="db.py",
        line=4,
    )

    findings = dedupe([first, second])

    assert len(findings) == 1
    assert findings[0].fingerprint
