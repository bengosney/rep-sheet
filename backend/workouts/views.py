from django.core.exceptions import ObjectDoesNotExist, PermissionDenied
from django.http import Http404
from dmr import Body, Controller, Path
from dmr.plugins.msgspec import MsgspecSerializer
from mantle import Query, create, update

from .models import Exercise, Muscle, MuscleGroup, Workout, WorkoutSet
from .schemas import (
    ExercisePath,
    ExerciseSchema,
    ExerciseWriteSchema,
    MuscleGroupPath,
    MuscleGroupSchema,
    MuscleGroupWriteSchema,
    MusclePath,
    MuscleSchema,
    MuscleWriteSchema,
    WorkoutCreateSchema,
    WorkoutPath,
    WorkoutSchema,
    WorkoutSetCreateSchema,
    WorkoutSetDetailPath,
    WorkoutSetPath,
    WorkoutSetSchema,
    WorkoutSetWriteSchema,
)
from .utils import convert

# Muscle controllers


class MuscleListController(Controller[MsgspecSerializer]):
    def get(self) -> list[MuscleSchema]:
        return Query(Muscle.objects.all(), MuscleSchema).all()

    def post(self, parsed_body: Body[MuscleWriteSchema]) -> MuscleSchema:
        muscle = create(Muscle, parsed_body)
        return convert(muscle, MuscleSchema)


class MuscleDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[MusclePath]) -> MuscleSchema:
        try:
            return Query(Muscle.objects.filter(pk=parsed_path.id), MuscleSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e

    def put(self, parsed_path: Path[MusclePath], parsed_body: Body[MuscleWriteSchema]) -> MuscleSchema:
        try:
            muscle = Muscle.objects.get(pk=parsed_path.id)
        except ObjectDoesNotExist as e:
            raise Http404 from e
        muscle = update(muscle, parsed_body)
        return convert(muscle, MuscleSchema)


# Muscle group controllers


class MuscleGroupListController(Controller[MsgspecSerializer]):
    def get(self) -> list[MuscleGroupSchema]:
        return Query(MuscleGroup.objects.all(), MuscleGroupSchema).all()

    def post(self, parsed_body: Body[MuscleGroupWriteSchema]) -> MuscleGroupSchema:
        muscle_group = create(MuscleGroup, parsed_body)
        return convert(muscle_group, MuscleGroupSchema)


class MuscleGroupDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[MuscleGroupPath]) -> MuscleGroupSchema:
        try:
            return Query(MuscleGroup.objects.filter(pk=parsed_path.id), MuscleGroupSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e

    def put(self, parsed_path: Path[MuscleGroupPath], parsed_body: Body[MuscleGroupWriteSchema]) -> MuscleGroupSchema:
        try:
            muscle_group = MuscleGroup.objects.get(pk=parsed_path.id)
        except ObjectDoesNotExist as e:
            raise Http404 from e
        muscle_group = update(muscle_group, parsed_body)
        return convert(muscle_group, MuscleGroupSchema)


# Exercise controllers


class ExerciseListController(Controller[MsgspecSerializer]):
    def get(self) -> list[ExerciseSchema]:
        return Query(Exercise.objects.all(), ExerciseSchema).all()

    def post(self, parsed_body: Body[ExerciseWriteSchema]) -> ExerciseSchema:
        exercise = create(Exercise, parsed_body)
        return convert(exercise, ExerciseSchema)


class ExerciseDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[ExercisePath]) -> ExerciseSchema:
        try:
            return Query(Exercise.objects.filter(pk=parsed_path.id), ExerciseSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e

    def put(self, parsed_path: Path[ExercisePath], parsed_body: Body[ExerciseWriteSchema]) -> ExerciseSchema:
        try:
            exercise = Exercise.objects.get(pk=parsed_path.id)
        except ObjectDoesNotExist as e:
            raise Http404 from e
        exercise = update(exercise, parsed_body)
        return convert(exercise, ExerciseSchema)


# Workout controllers


class WorkoutListController(Controller[MsgspecSerializer]):
    def get(self) -> list[WorkoutSchema]:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        return Query(Workout.objects.filter(user=self.request.user), WorkoutSchema).all()

    def post(self) -> WorkoutSchema:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        workout = create(Workout, WorkoutCreateSchema(user=self.request.user.pk))
        return convert(workout, WorkoutSchema)


class WorkoutDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[WorkoutPath]) -> WorkoutSchema:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        try:
            return Query(Workout.objects.filter(pk=parsed_path.id, user=self.request.user), WorkoutSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e


# Workout set controllers


class WorkoutSetListController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[WorkoutSetPath]) -> list[WorkoutSetSchema]:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        return Query(
            WorkoutSet.objects.filter(workout_id=parsed_path.workout_id, workout__user=self.request.user),
            WorkoutSetSchema,
        ).all()

    def post(self, parsed_path: Path[WorkoutSetPath], parsed_body: Body[WorkoutSetWriteSchema]) -> WorkoutSetSchema:
        if not self.request.user.is_authenticated:
            raise PermissionDenied

        workout_set = create(
            WorkoutSet,
            WorkoutSetCreateSchema(
                workout=parsed_path.workout_id,
                exercise=parsed_body.exercise,
                reps=parsed_body.reps,
                weight=parsed_body.weight,
            ),
        )
        return convert(workout_set, WorkoutSetSchema)


class WorkoutSetDetailController(Controller[MsgspecSerializer]):
    def get(self, parsed_path: Path[WorkoutSetDetailPath]) -> WorkoutSetSchema:
        if not self.request.user.is_authenticated:
            raise PermissionDenied

        return Query(
            WorkoutSet.objects.filter(
                pk=parsed_path.id,
                workout_id=parsed_path.workout_id,
                workout__user=self.request.user,
            ),
            WorkoutSetSchema,
        ).get()

    def put(
        self, parsed_path: Path[WorkoutSetDetailPath], parsed_body: Body[WorkoutSetWriteSchema]
    ) -> WorkoutSetSchema:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        try:
            workout_set = WorkoutSet.objects.get(
                pk=parsed_path.id,
                workout_id=parsed_path.workout_id,
                workout__user=self.request.user,
            )
        except ObjectDoesNotExist as e:
            raise Http404 from e
        workout_set = update(workout_set, parsed_body)
        return convert(workout_set, WorkoutSetSchema)
