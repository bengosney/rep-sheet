import datetime

import attrs

# Muscle schemas


@attrs.define
class MusclePath:
    id: int


@attrs.define
class MuscleBaseSchema:
    id: int
    name: str


@attrs.define
class MuscleWriteSchema:
    name: str
    groups: list[int]


# Muscle group schemas


@attrs.define
class MuscleGroupPath:
    id: int


@attrs.define
class MuscleGroupBaseSchema:
    id: int
    name: str


@attrs.define
class MuscleGroupWriteSchema:
    name: str


@attrs.define
class MuscleGroupSchema:
    id: int
    name: str
    muscles: list[MuscleBaseSchema]


@attrs.define
class MuscleSchema:
    id: int
    name: str
    groups: list[MuscleGroupBaseSchema]


# Exercise schemas


@attrs.define
class ExercisePath:
    id: int


@attrs.define
class ExerciseWriteSchema:
    name: str
    primary_muscles: list[int]
    secondary_muscles: list[int]


@attrs.define
class ExerciseSchema:
    id: int
    name: str
    primary_muscles: list[MuscleSchema]
    secondary_muscles: list[MuscleSchema]


# Workout schemas


@attrs.define
class WorkoutPath:
    id: int


@attrs.define
class WorkoutCreateSchema:
    user_id: int


@attrs.define
class WorkoutSetPath:
    workout_id: int


@attrs.define
class WorkoutSetDetailPath:
    workout_id: int
    id: int


@attrs.define
class WorkoutSetWriteSchema:
    exercise_id: int
    reps: int
    weight: float


@attrs.define
class WorkoutSetCreateSchema:
    workout_id: int
    exercise_id: int
    reps: int
    weight: float


@attrs.define
class WorkoutSetSchema:
    id: int
    exercise: ExerciseSchema
    reps: int
    weight: float
    workout_id: int


@attrs.define
class WorkoutSchema:
    id: int
    created: datetime.datetime
    sets: list[WorkoutSetSchema]
