from attrs import AttrsInstance
from cattrs import Converter
from django.db.models import Model
from django_readers import specs  # type: ignore[import-untyped]
from mantle.db import default_converter
from mantle.readers import to_spec


def convert[S: AttrsInstance](model: Model, shape_class: type[S], converter: Converter | None = None) -> S:
    _converter = converter or default_converter
    spec = to_spec(shape_class)
    _, project = specs.process(spec)
    data = project(model)
    return _converter.structure(data, shape_class)
