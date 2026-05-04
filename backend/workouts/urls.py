from dmr.routing import Router, path

from .views import ExerciseListController, WorkoutListController

router = Router(
    "api/",
    [
        path("exercises/", ExerciseListController.as_view(), name="exercises"),
        path("workouts/", WorkoutListController.as_view(), name="workouts"),
    ],
)
