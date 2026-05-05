import django_stubs_ext

from rep_sheet.settings.base import *  # noqa: F403

django_stubs_ext.monkeypatch()

DEBUG = True

ALLOWED_HOSTS = ["*"]

EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

INSTALLED_APPS += [  # noqa: F405
    "schematic",
]
