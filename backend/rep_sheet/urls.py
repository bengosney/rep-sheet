from django.contrib import admin
from django.urls import include, path

from workouts.urls import router

urlpatterns = [
    path("admin/", admin.site.urls),
    path(router.prefix, include((router.urls, "rest_app"), namespace="api")),
]
