from typing import Any

from django.core.management.base import BaseCommand

from workouts.models import Exercise, Muscle, MuscleGroup

MUSCLE_GROUPS = {
    "Chest": ["Pectoralis Major", "Pectoralis Minor"],
    "Back": ["Latissimus Dorsi", "Trapezius", "Rhomboids", "Erector Spinae"],
    "Shoulders": ["Anterior Deltoid", "Lateral Deltoid", "Posterior Deltoid"],
    "Arms": ["Biceps Brachii", "Triceps Brachii", "Brachialis", "Forearms"],
    "Core": ["Rectus Abdominis", "Obliques", "Transverse Abdominis"],
    "Legs": ["Quadriceps", "Hamstrings", "Gastrocnemius", "Soleus", "Hip Flexors"],
    "Glutes": ["Gluteus Maximus", "Gluteus Medius", "Gluteus Minimus"],
}

EXERCISES = {
    "Bench Press": (["Pectoralis Major"], ["Anterior Deltoid", "Triceps Brachii"]),
    "Incline Bench Press": (["Pectoralis Major", "Pectoralis Minor"], ["Anterior Deltoid", "Triceps Brachii"]),
    "Push Up": (["Pectoralis Major"], ["Anterior Deltoid", "Triceps Brachii"]),
    "Pull Up": (["Latissimus Dorsi"], ["Biceps Brachii", "Trapezius", "Rhomboids"]),
    "Lat Pulldown": (["Latissimus Dorsi"], ["Biceps Brachii", "Trapezius"]),
    "Barbell Row": (["Latissimus Dorsi", "Rhomboids"], ["Trapezius", "Biceps Brachii", "Erector Spinae"]),
    "Deadlift": (["Erector Spinae", "Gluteus Maximus", "Hamstrings"], ["Trapezius", "Forearms"]),
    "Romanian Deadlift": (["Hamstrings", "Gluteus Maximus"], ["Erector Spinae"]),
    "Overhead Press": (["Anterior Deltoid", "Lateral Deltoid"], ["Triceps Brachii", "Trapezius"]),
    "Lateral Raise": (["Lateral Deltoid"], []),
    "Face Pull": (["Posterior Deltoid", "Rhomboids"], ["Trapezius"]),
    "Barbell Curl": (["Biceps Brachii"], ["Brachialis"]),
    "Hammer Curl": (["Brachialis"], ["Biceps Brachii", "Forearms"]),
    "Tricep Pushdown": (["Triceps Brachii"], []),
    "Skull Crusher": (["Triceps Brachii"], []),
    "Squat": (["Quadriceps", "Gluteus Maximus"], ["Hamstrings", "Erector Spinae"]),
    "Front Squat": (["Quadriceps"], ["Gluteus Maximus", "Erector Spinae"]),
    "Leg Press": (["Quadriceps"], ["Gluteus Maximus", "Hamstrings"]),
    "Leg Curl": (["Hamstrings"], []),
    "Leg Extension": (["Quadriceps"], []),
    "Calf Raise": (["Gastrocnemius"], ["Soleus"]),
    "Hip Thrust": (["Gluteus Maximus"], ["Gluteus Medius", "Hamstrings"]),
    "Glute Bridge": (["Gluteus Maximus", "Gluteus Medius"], []),
    "Plank": (["Rectus Abdominis", "Transverse Abdominis"], ["Obliques"]),
    "Crunch": (["Rectus Abdominis"], []),
    "Cable Crunch": (["Rectus Abdominis"], ["Obliques"]),
}


class Command(BaseCommand):
    help = "Seed the database with muscles, muscle groups, and exercises"

    def handle(self, *args: tuple[Any], **options: dict[str, Any]) -> None:
        self._seed_muscles()
        self._seed_exercises()

    def _seed_muscles(self) -> None:
        for group_name, muscle_names in MUSCLE_GROUPS.items():
            group, _ = MuscleGroup.objects.get_or_create(name=group_name)
            for muscle_name in muscle_names:
                muscle, _ = Muscle.objects.get_or_create(name=muscle_name)
                muscle.groups.add(group)
        self.stdout.write(self.style.SUCCESS("Seeded muscle groups and muscles"))

    def _seed_exercises(self) -> None:
        for exercise_name, (primary, secondary) in EXERCISES.items():
            exercise, _ = Exercise.objects.get_or_create(name=exercise_name)
            exercise.primary_muscles.set(Muscle.objects.filter(name__in=primary))
            exercise.secondary_muscles.set(Muscle.objects.filter(name__in=secondary))
        self.stdout.write(self.style.SUCCESS("Seeded exercises"))
