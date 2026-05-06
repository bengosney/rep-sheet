from django.core.exceptions import ObjectDoesNotExist, PermissionDenied
from django.http import Http404
from dmr import Body, Controller, Path
from dmr.plugins.msgspec import MsgspecSerializer
from mantle import Query, create, update

from .models import Exercise, Muscle, MuscleGroup, Workout
from .schemas import (
    ExercisePath,
    ExerciseSchema,
    MuscleCreateSchema,
    MuscleGroupPath,
    MuscleGroupSchema,
    MusclePath,
    MuscleSchema,
    WorkoutPath,
    WorkoutSchema,
)
from .utils import convert


class MuscleListController(Controller[MsgspecSerializer]):
    def get(self) -> list[MuscleSchema]:
        muscles = Query(Muscle.objects.all(), MuscleSchema)
        return muscles.all()

    def post(self, parsed_body: Body[MuscleCreateSchema]) -> MuscleSchema:
        muscle = create(Muscle, parsed_body)
        return convert(muscle, MuscleSchema)


class MuscleDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[MusclePath]) -> MuscleSchema:
        try:
            return Query(Muscle.objects.filter(pk=parsed_path.id), MuscleSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e

    def put(self, parsed_path: Path[MusclePath], parsed_body: Body[MuscleCreateSchema]) -> MuscleSchema:
        try:
            muscle = Muscle.objects.get(pk=parsed_path.id)
        except ObjectDoesNotExist as e:
            raise Http404 from e
        muscle = update(muscle, parsed_body)
        return convert(muscle, MuscleSchema)


class MuscleGroupListController(Controller[MsgspecSerializer]):
    def get(self) -> list[MuscleGroupSchema]:
        muscle_groups = Query(MuscleGroup.objects.all(), MuscleGroupSchema)
        return muscle_groups.all()


class MuscleGroupDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[MuscleGroupPath]) -> MuscleGroupSchema:
        try:
            return Query(MuscleGroup.objects.filter(pk=parsed_path.id), MuscleGroupSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e


class ExerciseListController(Controller[MsgspecSerializer]):
    def get(self) -> list[ExerciseSchema]:
        exercises = Query(Exercise.objects.all(), ExerciseSchema)
        return exercises.all()


class ExerciseDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[ExercisePath]) -> ExerciseSchema:
        try:
            return Query(Exercise.objects.filter(pk=parsed_path.id), ExerciseSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e


class WorkoutListController(Controller[MsgspecSerializer]):
    def get(self) -> list[WorkoutSchema]:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        workouts = Query(Workout.objects.filter(user=self.request.user), WorkoutSchema)
        return workouts.all()


class WorkoutDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[WorkoutPath]) -> WorkoutSchema:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        try:
            return Query(Workout.objects.filter(pk=parsed_path.id, user=self.request.user), WorkoutSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e
