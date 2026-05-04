from django.db import migrations
from django.db.backends.base.schema import BaseDatabaseSchemaEditor
from django.db.migrations.state import StateApps
from django.utils.text import slugify


def populate_slugs(apps: StateApps, schema_editor: BaseDatabaseSchemaEditor) -> None:
    MuscleGroup = apps.get_model("workouts", "MuscleGroup")
    Exercise = apps.get_model("workouts", "Exercise")

    for obj in MuscleGroup.objects.filter(slug=""):
        obj.slug = slugify(obj.name)
        obj.save(update_fields=["slug"])

    for obj in Exercise.objects.filter(slug=""):
        obj.slug = slugify(obj.name)
        obj.save(update_fields=["slug"])


class Migration(migrations.Migration):

    dependencies = [
        ('workouts', '0009_exercise_slug_musclegroup_slug'),
    ]

    operations = [
        migrations.RunPython(populate_slugs, migrations.RunPython.noop),
    ]
