import attrs


@attrs.define
class MuscleCreateSchema:
    name: str
    groups: list[str]


@attrs.define
class MuscleBaseSchema:
    slug: str
    name: str


@attrs.define
class MuscleGroupBaseSchema:
    slug: str
    name: str


@attrs.define
class MuscleGroupSchema:
    slug: str
    name: str
    muscles: list[MuscleBaseSchema]


@attrs.define
class MuscleSchema:
    name: str
    slug: str
    groups: list[MuscleGroupBaseSchema]


@attrs.define
class ExerciseSchema:
    slug: str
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


@attrs.define
class ExercisePath:
    slug: str


@attrs.define
class MusclePath:
    slug: str


@attrs.define
class MuscleGroupPath:
    slug: str
