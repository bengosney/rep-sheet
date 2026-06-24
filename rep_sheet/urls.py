from django.conf import settings
from django.contrib import admin
from django.urls import include, path

from workouts.urls import docs_urls, router

urlpatterns = [
    path("admin/", admin.site.urls),
    path(router.prefix, include((router.urls, "rest_app"), namespace="api")),
    path("docs/", include(docs_urls)),
]


if settings.DEBUG:
    urlpatterns += [
        path("schema/", include("schematic.urls")),
    ]
