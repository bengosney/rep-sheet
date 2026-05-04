from django.core.exceptions import PermissionDenied
from dmr import Controller
from dmr.plugins.msgspec import MsgspecSerializer
from mantle import Query

from .models import Exercise, Workout
from .schemas import ExerciseSchema, WorkoutSchema


class ExerciseListController(Controller[MsgspecSerializer]):
    def get(self) -> list[ExerciseSchema]:
        exercises = Query(Exercise.objects.all(), ExerciseSchema)
        return exercises.all()


class WorkoutListController(Controller[MsgspecSerializer]):
    def get(self) -> list[WorkoutSchema]:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        workouts = Query(Workout.objects.filter(user=self.request.user), WorkoutSchema)
        return workouts.all()
