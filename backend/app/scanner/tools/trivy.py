import json
import subprocess
from pathlib import Path

from app.scanner.tools import SCAN_TIMEOUT_SECONDS


class TrivyScanner:

    def scan(self, repository_path: Path):

        command = [
            "trivy",
            "fs",
            "--format",
            "json",
            "--quiet",
            "--scanners",
            "vuln,secret,misconfig",
            str(repository_path),
        ]

        try:
            result = subprocess.run(
                command,
                capture_output=True,
                text=True,
                timeout=SCAN_TIMEOUT_SECONDS,
            )
        except subprocess.TimeoutExpired as exc:
            raise RuntimeError("Trivy timed out") from exc

        if result.returncode not in (0, 5):
            raise RuntimeError(result.stderr)

        if not result.stdout.strip():
            return []

        output = json.loads(result.stdout)

        return output.get("Results", [])
