import datetime as dt
from typing import TypedDict, override

import attrs
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from dmr import Body, Controller, modify
from dmr.exceptions import ValidationError as DMRValidationError
from dmr.plugins.msgspec import MsgspecSerializer
from dmr.security.jwt.views import (
    ObtainTokensPayload,
    ObtainTokensResponse,
    ObtainTokensSyncController,
    RefreshTokenPayload,
    RefreshTokenSyncController,
)

User = get_user_model()


class EmailAuthPayload(TypedDict):
    email: str
    password: str


@attrs.define
class RegisterPayload:
    email: str
    password: str


@attrs.define
class RegisterResponse:
    id: int
    email: str


class RegisterController(Controller[MsgspecSerializer]):
    """Registration"""

    @modify(auth=None)
    def post(self, parsed_body: Body[RegisterPayload]) -> RegisterResponse:
        """Register a new account with an email and password."""
        if User.objects.filter(email=parsed_body.email).exists():
            raise DMRValidationError([{"msg": "Email already taken", "loc": ["email"]}])

        try:
            validate_password(parsed_body.password)
        except ValidationError as e:
            raise DMRValidationError([{"msg": msg, "loc": ["password"]} for msg in e.messages]) from e

        user = User.objects.create_user(
            username=parsed_body.email,
            email=parsed_body.email,
            password=parsed_body.password,
        )
        return RegisterResponse(id=user.pk, email=user.email)


class ObtainTokensController(
    ObtainTokensSyncController[
        MsgspecSerializer,
        EmailAuthPayload,
        ObtainTokensResponse,
    ],
):
    auth = None
    """Authentication"""

    @override
    def convert_auth_payload(self, payload: EmailAuthPayload) -> ObtainTokensPayload:
        return {"username": payload["email"], "password": payload["password"]}

    @override
    def make_api_response(self) -> ObtainTokensResponse:
        now = dt.datetime.now(dt.UTC)
        return {
            "access_token": self.create_jwt_token(
                expiration=now + self.jwt_expiration,
                token_type="access",  # noqa: S106
            ),
            "refresh_token": self.create_jwt_token(
                expiration=now + self.jwt_refresh_expiration,
                token_type="refresh",  # noqa: S106
            ),
        }


class RefreshTokenController(
    RefreshTokenSyncController[
        MsgspecSerializer,
        RefreshTokenPayload,
        ObtainTokensResponse,
    ],
):
    auth = None
    """Token Refresh"""

    @override
    def convert_refresh_payload(self, payload: RefreshTokenPayload) -> str:
        return payload["refresh_token"]

    @override
    def make_api_response(self) -> ObtainTokensResponse:
        now = dt.datetime.now(dt.UTC)
        return {
            "access_token": self.create_jwt_token(
                expiration=now + self.jwt_expiration,
                token_type="access",  # noqa: S106
            ),
            "refresh_token": self.create_jwt_token(
                expiration=now + self.jwt_refresh_expiration,
                token_type="refresh",  # noqa: S106
            ),
        }
