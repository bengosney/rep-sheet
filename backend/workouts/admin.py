from django.contrib import admin

from .models import Exercise, Workout, WorkoutSet


class WorkoutSetInline(admin.TabularInline[WorkoutSet, Workout]):
    model = WorkoutSet
    extra = 0


@admin.register(Exercise)
class ExerciseAdmin(admin.ModelAdmin[Exercise]):
    list_display = ("name", "created", "last_updated")
    search_fields = ("name",)


@admin.register(Workout)
class WorkoutAdmin(admin.ModelAdmin[Workout]):
    list_display = ("pk", "user", "created", "last_updated")
    list_filter = ("user",)
    inlines = (WorkoutSetInline,)


@admin.register(WorkoutSet)
class WorkoutSetAdmin(admin.ModelAdmin[WorkoutSet]):
    list_display = ("pk", "workout", "exercise", "reps", "weight", "created")
    list_filter = ("exercise",)
    search_fields = ("workout__user__username", "exercise__name")
