import attrs


@attrs.define
class MuscleBaseSchema:
    id: int
    name: str


@attrs.define
class MuscleGroupBaseSchema:
    id: int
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


@attrs.define
class ExerciseSchema:
    id: int
    name: str
    primary_muscles: list[MuscleSchema]
    secondary_muscles: list[MuscleSchema]


@attrs.define
class WorkoutSetSchema:
    id: int
    exercise: ExerciseSchema
    reps: int
    weight: float


@attrs.define
class WorkoutSchema:
    id: int
    sets: list[WorkoutSetSchema]


@attrs.define
class WorkoutPath:
    pk: int
