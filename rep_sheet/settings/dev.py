import django_stubs_ext

from rep_sheet.settings.base import *  # noqa: F403

django_stubs_ext.monkeypatch()

DEBUG = True

ALLOWED_HOSTS = ["*"]

EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://localhost:5173",
    "http://localhost:4173",
]

INSTALLED_APPS += [  # noqa: F405
    "schematic",
]
