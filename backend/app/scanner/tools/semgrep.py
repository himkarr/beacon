import json
import subprocess
from pathlib import Path

from app.scanner.tools import SCAN_TIMEOUT_SECONDS


class SemgrepScanner:

    def scan(self, repository_path: Path):

        command = [
            "semgrep",
            "scan",
            "--config",
            "auto",
            "--json",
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
            raise RuntimeError("Semgrep timed out") from exc

        if result.returncode not in (0, 1):
            raise RuntimeError(result.stderr)

        output = json.loads(result.stdout)

        return output.get("results", [])
