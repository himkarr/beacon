import pytest

from app.repository.parser import parse_github_url


def test_parses_public_repository():
    assert parse_github_url("https://github.com/himkarr/beacon") == {
        "owner": "himkarr",
        "repository": "beacon",
    }


def test_strips_git_suffix():
    repo = parse_github_url("https://github.com/himkarr/beacon.git")
    assert repo["repository"] == "beacon"


@pytest.mark.parametrize(
    "url",
    [
        "http://github.com/himkarr/beacon",
        "https://gitlab.com/himkarr/beacon",
        "https://github.com/himkarr",
        "https://github.com/himkarr/beacon/tree/main",
        "https://user:pass@github.com/himkarr/beacon",
    ],
)
def test_rejects_unsupported_urls(url):
    with pytest.raises(ValueError):
        parse_github_url(url)
