from django.urls import path as django_path
from dmr.openapi import build_schema
from dmr.openapi.views import OpenAPIJsonView, RedocView, ScalarView, StoplightView, SwaggerView
from dmr.openapi.views.yaml import OpenAPIYamlView
from dmr.routing import Router, path

from .auth import ObtainTokensController, RefreshTokenController, RegisterController
from .views import (
    ExerciseDetailController,
    ExerciseListController,
    MuscleDetailController,
    MuscleGroupDetailController,
    MuscleGroupListController,
    MuscleListController,
    WorkoutDetailController,
    WorkoutListController,
    WorkoutSetDetailController,
    WorkoutSetListController,
)

router = Router(
    "api/",
    [
        path("exercises/", ExerciseListController.as_view(), name="exercises"),
        path("exercises/<int:id>/", ExerciseDetailController.as_view(), name="exercise_detail"),
        path("workouts/", WorkoutListController.as_view(), name="workouts"),
        path("workouts/<int:id>/", WorkoutDetailController.as_view(), name="workout_detail"),
        path("workouts/<int:workout_id>/sets/", WorkoutSetListController.as_view(), name="workout_sets"),
        path(
            "workouts/<int:workout_id>/sets/<int:id>/", WorkoutSetDetailController.as_view(), name="workout_set_detail"
        ),
        path("muscles/", MuscleListController.as_view(), name="muscles"),
        path("muscles/<int:id>/", MuscleDetailController.as_view(), name="muscle_detail"),
        path("muscle-groups/", MuscleGroupListController.as_view(), name="muscle_groups"),
        path("muscle-groups/<int:id>/", MuscleGroupDetailController.as_view(), name="muscle_group_detail"),
        path("auth/register/", RegisterController.as_view(), name="register"),
        path("auth/token/", ObtainTokensController.as_view(), name="obtain_tokens"),
        path("auth/token/refresh/", RefreshTokenController.as_view(), name="refresh_token"),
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
