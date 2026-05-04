from dmr.routing import Router, path

from .views import ExerciseController

router = Router(
    "api/",
    [
        path("exercise/", ExerciseController.as_view(), name="exercise"),
    ],
)
