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
