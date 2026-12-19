import pytest

from app.auth.security import (
    create_access_token,
    decode_access_token,
    hash_password,
    verify_password,
)


def test_password_hash_round_trip():
    hashed = hash_password("secret123")

    assert hashed != "secret123"
    assert verify_password("secret123", hashed)
    assert not verify_password("wrong-password", hashed)


def test_token_round_trip():
    token = create_access_token("user-1")

    assert decode_access_token(token) == "user-1"


@pytest.mark.parametrize("token", ["", "not-a-token", "a.b.c"])
def test_invalid_token_is_rejected(token):
    assert decode_access_token(token) is None
