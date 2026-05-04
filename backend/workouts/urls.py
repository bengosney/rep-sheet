from django.urls import path as django_path
from dmr.openapi import build_schema
from dmr.openapi.views import OpenAPIJsonView, RedocView, ScalarView, StoplightView, SwaggerView
from dmr.openapi.views.yaml import OpenAPIYamlView
from dmr.routing import Router, path

from .views import ExerciseListController, MuscleGroupListController, MuscleListController, WorkoutListController

router = Router(
    "api/",
    [
        path("exercises/", ExerciseListController.as_view(), name="exercises"),
        path("workouts/", WorkoutListController.as_view(), name="workouts"),
        path("muscles/", MuscleListController.as_view(), name="muscles"),
        path("muscle-groups/", MuscleGroupListController.as_view(), name="muscle_groups"),
    ],
)

schema = build_schema(router)

docs_urls = [
    django_path("swagger/", SwaggerView.as_view(schema=schema), name="api-docs-swagger"),
    django_path("redoc/", RedocView.as_view(schema=schema), name="api-docs-redoc"),
    django_path("scalar/", ScalarView.as_view(schema=schema), name="api-docs-scalar"),
    django_path("stoplight/", StoplightView.as_view(schema=schema), name="api-docs-stoplight"),
    django_path("schema.json", OpenAPIJsonView.as_view(schema=schema), name="api-schema-json"),
    django_path("schema.yaml", OpenAPIYamlView.as_view(schema=schema), name="api-schema-yaml"),
]
