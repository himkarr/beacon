import shutil

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query
from git.exc import GitCommandError

from app.ai.service import AIAnalysisError, analyze_findings
from app.auth.deps import get_current_user
from app.models.user import User
from app.repository.clone import clone_repository
from app.repository.parser import parse_github_url
from app.repository.schemas import GitHubRepoRequest
from app.scanner.manager import ScanManager
from app.shared.job_store import (
    create_scan,
    fail_scan,
    get_scan,
    list_scans,
    save_result,
    update_scan,
)

router = APIRouter()

# Scanner manager instance
scanner = ScanManager()


@router.get("/health")
async def health():
    return {
        "status": "healthy",
        "service": "Beacon Backend",
    }


@router.post("/scan/github")
async def scan_repository(
    data: GitHubRepoRequest,
    background_tasks: BackgroundTasks,
    user: User = Depends(get_current_user),
):
    try:
        repo = parse_github_url(str(data.github_url))
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc

    job_id = create_scan(repo["owner"], repo["repository"], user_id=user.id)
    background_tasks.add_task(run_scan_job, job_id, repo)

    return {"job_id": job_id, "status": "QUEUED"}


@router.get("/scans")
def scan_history(
    limit: int = Query(20, ge=1, le=100),
    user: User = Depends(get_current_user),
):
    return {"scans": list_scans(user.id, limit)}


@router.get("/scan/job/{job_id}")
def scan_job(job_id: str, user: User = Depends(get_current_user)):
    job = get_scan(job_id, user.id)

    if job is None:
        raise HTTPException(
            status_code=404,
            detail="Job not found",
        )

    return {"job_id": job_id, **job}


def run_scan_job(job_id: str, repo: dict[str, str]) -> None:
    update_scan(job_id, status="RUNNING")

    path = None

    try:
        path = clone_repository(repo["owner"], repo["repository"])
        results = scanner.run(path)

        try:
            ai_analysis = analyze_findings(results["findings"], results["summary"])
            results["ai_analysis"] = ai_analysis.model_dump()
            results["ai_error"] = None
        except AIAnalysisError as exc:
            results["ai_analysis"] = None
            results["ai_error"] = str(exc)

        save_result(job_id, results)
    except GitCommandError:
        fail_scan(
            job_id,
            "Unable to clone the repository. Verify that it exists and is public.",
        )
    except Exception as exc:
        fail_scan(job_id, str(exc))
    finally:
        if path is not None:
            shutil.rmtree(path, ignore_errors=True)
