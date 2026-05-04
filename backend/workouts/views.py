from dmr import Controller
from dmr.plugins.msgspec import MsgspecSerializer
from mantle import Query

from .models import Exercise
from .schemas import ExerciseSchema


class ExerciseController(Controller[MsgspecSerializer]):
    def get(self) -> list[ExerciseSchema]:
        exercises = Query(Exercise.objects.all(), ExerciseSchema)
        return exercises.all()
