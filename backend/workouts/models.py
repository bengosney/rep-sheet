from django.db import models
from django_extensions.db.fields import AutoSlugField


class MuscleGroup(models.Model):
    name = models.CharField(max_length=50)
    last_updated = models.DateTimeField(auto_now=True, editable=False)
    created = models.DateTimeField(auto_now_add=True, editable=False)
    slug = AutoSlugField(populate_from="name", unique=True)

    class Meta:
        pass

    def __str__(self) -> str:
        return str(self.name)


class Muscle(models.Model):
    groups = models.ManyToManyField("workouts.MuscleGroup", related_name="muscles")

    name = models.CharField(max_length=50)
    last_updated = models.DateTimeField(auto_now=True, editable=False)
    created = models.DateTimeField(auto_now_add=True, editable=False)
    slug = AutoSlugField(populate_from="name", unique=True)

    class Meta:
        pass

    def __str__(self) -> str:
        return str(self.name)


class Exercise(models.Model):
    primary_muscles = models.ManyToManyField("workouts.Muscle", related_name="primary_exercises")
    secondary_muscles = models.ManyToManyField("workouts.Muscle", related_name="secondary_exercises", blank=True)

    name = models.CharField(max_length=50)
    last_updated = models.DateTimeField(auto_now=True, editable=False)
    created = models.DateTimeField(auto_now_add=True, editable=False)
    slug = AutoSlugField(populate_from="name", unique=True)

    class Meta:
        pass

    def __str__(self) -> str:
        return str(self.name)


class Workout(models.Model):
    user = models.ForeignKey("auth.User", on_delete=models.CASCADE, related_name="workouts")

    created = models.DateTimeField(auto_now_add=True, editable=False)
    last_updated = models.DateTimeField(auto_now=True, editable=False)

    class Meta:
        pass

    def __str__(self) -> str:
        return str(self.pk)


class WorkoutSet(models.Model):
    workout = models.ForeignKey("workouts.Workout", on_delete=models.CASCADE, related_name="sets")
    exercise = models.ForeignKey("workouts.Exercise", on_delete=models.CASCADE, related_name="workout_sets")

    weight = models.DecimalField(max_digits=10, decimal_places=2)
    reps = models.IntegerField()
    last_updated = models.DateTimeField(auto_now=True, editable=False)
    created = models.DateTimeField(auto_now_add=True, editable=False)

    class Meta:
        pass

    def __str__(self) -> str:
        return str(self.pk)
