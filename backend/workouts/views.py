from typing import Any, TypeVar

from django.contrib.auth.models import User
from django.core.exceptions import ObjectDoesNotExist, PermissionDenied
from django.http import Http404, HttpResponseBase
from dmr import Body, Controller, Path
from dmr.plugins.msgspec import MsgspecSerializer
from dmr.serializer import BaseSerializer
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

_SerializerT = TypeVar("_SerializerT", bound=BaseSerializer)


class LoginRequiredController(Controller[_SerializerT]):
    @property
    def user(self) -> User:
        if not isinstance(self.user, User):
            raise PermissionDenied
        return self.user

    def dispatch(
        self,
        *args: Any,
        **kwargs: Any,
    ) -> HttpResponseBase:
        if not self.request.user.is_authenticated:
            raise PermissionDenied
        return super().dispatch(*args, **kwargs)


class MuscleListController(LoginRequiredController[MsgspecSerializer]):
    """Muscles"""

    def get(self) -> list[MuscleSchema]:
        """List all muscles with their associated muscle groups."""
        return Query(Muscle.objects.all(), MuscleSchema).all()

    def post(self, parsed_body: Body[MuscleWriteSchema]) -> MuscleSchema:
        """Create a muscle and assign it to one or more muscle groups."""
        muscle = create(Muscle, parsed_body)
        return convert(muscle, MuscleSchema)


class MuscleDetailController(LoginRequiredController[MsgspecSerializer]):
    """Muscle Details"""

    def get(self, parsed_path: Path[MusclePath]) -> MuscleSchema:
        """Get a muscle by ID, including its muscle groups."""
        try:
            return Query(Muscle.objects.filter(pk=parsed_path.id), MuscleSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e

    def put(self, parsed_path: Path[MusclePath], parsed_body: Body[MuscleWriteSchema]) -> MuscleSchema:
        """Update a muscle's name and muscle group assignments."""
        try:
            muscle = Muscle.objects.get(pk=parsed_path.id)
        except ObjectDoesNotExist as e:
            raise Http404 from e
        muscle = update(muscle, parsed_body)
        return convert(muscle, MuscleSchema)


class MuscleGroupListController(LoginRequiredController[MsgspecSerializer]):
    """Muscle Groups"""

    def get(self) -> list[MuscleGroupSchema]:
        """List all muscle groups with their muscles."""
        return Query(MuscleGroup.objects.all(), MuscleGroupSchema).all()

    def post(self, parsed_body: Body[MuscleGroupWriteSchema]) -> MuscleGroupSchema:
        """Create a new muscle group."""
        muscle_group = create(MuscleGroup, parsed_body)
        return convert(muscle_group, MuscleGroupSchema)


class MuscleGroupDetailController(LoginRequiredController[MsgspecSerializer]):
    """Muscle Group Details"""

    def get(self, parsed_path: Path[MuscleGroupPath]) -> MuscleGroupSchema:
        """Get a muscle group by ID, including its muscles."""
        try:
            return Query(MuscleGroup.objects.filter(pk=parsed_path.id), MuscleGroupSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e

    def put(self, parsed_path: Path[MuscleGroupPath], parsed_body: Body[MuscleGroupWriteSchema]) -> MuscleGroupSchema:
        """Update a muscle group's name."""
        try:
            muscle_group = MuscleGroup.objects.get(pk=parsed_path.id)
        except ObjectDoesNotExist as e:
            raise Http404 from e
        muscle_group = update(muscle_group, parsed_body)
        return convert(muscle_group, MuscleGroupSchema)


class ExerciseListController(LoginRequiredController[MsgspecSerializer]):
    """Exercises"""

    def get(self) -> list[ExerciseSchema]:
        """List all exercises with their primary and secondary muscles."""
        return Query(Exercise.objects.all(), ExerciseSchema).all()

    def post(self, parsed_body: Body[ExerciseWriteSchema]) -> ExerciseSchema:
        """Create an exercise with primary and secondary muscle assignments."""
        exercise = create(Exercise, parsed_body)
        return convert(exercise, ExerciseSchema)


class ExerciseDetailController(LoginRequiredController[MsgspecSerializer]):
    """Exercise Details"""

    def get(self, parsed_path: Path[ExercisePath]) -> ExerciseSchema:
        """Get an exercise by ID, including its muscle assignments."""
        try:
            return Query(Exercise.objects.filter(pk=parsed_path.id), ExerciseSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e

    def put(self, parsed_path: Path[ExercisePath], parsed_body: Body[ExerciseWriteSchema]) -> ExerciseSchema:
        """Update an exercise's name and muscle assignments."""
        try:
            exercise = Exercise.objects.get(pk=parsed_path.id)
        except ObjectDoesNotExist as e:
            raise Http404 from e
        exercise = update(exercise, parsed_body)
        return convert(exercise, ExerciseSchema)


class WorkoutListController(LoginRequiredController[MsgspecSerializer]):
    """Workouts"""

    def get(self) -> list[WorkoutSchema]:
        """List all workouts for the current user, including their sets."""
        return Query(Workout.objects.filter(user=self.user), WorkoutSchema).all()

    def post(self) -> WorkoutSchema:
        """Start a new workout."""
        workout = create(Workout, WorkoutCreateSchema(user=self.user.pk))
        return convert(workout, WorkoutSchema)


class WorkoutDetailController(LoginRequiredController[MsgspecSerializer]):
    """Workout Details"""

    def get(self, parsed_path: Path[WorkoutPath]) -> WorkoutSchema:
        """Get a workout by ID, including all its sets."""
        try:
            return Query(Workout.objects.filter(pk=parsed_path.id, user=self.user), WorkoutSchema).get()
        except ObjectDoesNotExist as e:
            raise Http404 from e


class WorkoutSetListController(LoginRequiredController[MsgspecSerializer]):
    """Workout Sets"""

    def get(self, parsed_path: Path[WorkoutSetPath]) -> list[WorkoutSetSchema]:
        """List all sets in a workout."""
        return Query(
            WorkoutSet.objects.filter(workout_id=parsed_path.workout_id, workout__user=self.user),
            WorkoutSetSchema,
        ).all()

    def post(self, parsed_path: Path[WorkoutSetPath], parsed_body: Body[WorkoutSetWriteSchema]) -> WorkoutSetSchema:
        """Add a set to a workout with an exercise, reps, and weight."""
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


class WorkoutSetDetailController(LoginRequiredController[MsgspecSerializer]):
    """Workout Set Details"""

    def get(self, parsed_path: Path[WorkoutSetDetailPath]) -> WorkoutSetSchema:
        """Get a single set from a workout."""
        return Query(
            WorkoutSet.objects.filter(
                pk=parsed_path.id,
                workout_id=parsed_path.workout_id,
                workout__user=self.user,
            ),
            WorkoutSetSchema,
        ).get()

    def put(
        self, parsed_path: Path[WorkoutSetDetailPath], parsed_body: Body[WorkoutSetWriteSchema]
    ) -> WorkoutSetSchema:
        """Update a set's exercise, reps, or weight."""
        try:
            workout_set = WorkoutSet.objects.get(
                pk=parsed_path.id,
                workout_id=parsed_path.workout_id,
                workout__user=self.user,
            )
        except ObjectDoesNotExist as e:
            raise Http404 from e
        workout_set = update(workout_set, parsed_body)
        return convert(workout_set, WorkoutSetSchema)
