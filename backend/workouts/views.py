from dmr import Controller
from dmr.plugins.msgspec import MsgspecSerializer

from .models import Exercise
from .schemas import ExerciseSchema


class ExerciseController(Controller[MsgspecSerializer]):
    def get(self) -> list[ExerciseSchema]:
        exercises = Exercise.objects.all()
        return [ExerciseSchema(id=e.pk, name=e.name, muscles=[]) for e in exercises]
