"""Modelos de validación Pydantic para las entradas de la API."""
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

if __package__:
    from .generar_horarios import normalizar_materia, parsear_horario
else:
    from generar_horarios import normalizar_materia, parsear_horario

Dia = Literal['L', 'A', 'M', 'J', 'V', 'S', 'D']
HORA_PATTERN = r'^(?:[01]\d|2[0-3]):[0-5]\d$'


class Materia(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='ignore')

    nrc: str = Field(pattern=r'^\d{5}$')
    materia: str = Field(min_length=1, max_length=200)
    profesor: str = Field(min_length=1, max_length=200)
    horario: str = Field(min_length=1, max_length=4000)
    seccion: str = Field(default='', max_length=20)
    aclaraciones: str = Field(default='', max_length=1000)

    @field_validator('horario')
    @classmethod
    def horario_valido(cls, value):
        parsear_horario(value)
        return value


class RestriccionDia(BaseModel):
    habilitado: bool = True
    horaInicio: str = Field(default='07:00', pattern=HORA_PATTERN)
    horaFin: str = Field(default='22:00', pattern=HORA_PATTERN)

    @model_validator(mode='after')
    def rango_valido(self):
        if self.habilitado and self.horaInicio >= self.horaFin:
            raise ValueError('La hora inicial debe ser anterior a la final.')
        return self


class Configuracion(BaseModel):
    minMaterias: int = Field(default=1, ge=1, le=20, strict=True)
    maxMaterias: int = Field(default=6, ge=1, le=20, strict=True)
    maxHorasEstancia: float = Field(default=10, gt=0, le=24, allow_inf_nan=False)
    restricciones: dict[Dia, RestriccionDia] | None = None

    @model_validator(mode='after')
    def rango_valido(self):
        if self.minMaterias > self.maxMaterias:
            raise ValueError('El mínimo de materias no puede superar el máximo.')
        return self


class SolicitudHorarios(BaseModel):
    materias: list[Materia] = Field(min_length=1, max_length=500)
    nrcs: list[str] = Field(min_length=1, max_length=20)
    config: Configuracion

    @model_validator(mode='after')
    def seleccion_valida(self):
        disponibles = [m.nrc for m in self.materias]
        if len(disponibles) != len(set(disponibles)):
            raise ValueError('Los NRC del catálogo deben ser únicos.')
        if len(self.nrcs) != len(set(self.nrcs)) or not set(self.nrcs) <= set(disponibles):
            raise ValueError('Selecciona NRC únicos que existan en el catálogo.')
        total_materias = len({normalizar_materia(m.materia) for m in self.materias if m.nrc in self.nrcs})
        if self.config.maxMaterias > total_materias:
            raise ValueError('El máximo no puede superar la cantidad de materias distintas seleccionadas.')
        return self


# --- Modelos para compartir horarios (Supabase) ---


class BloqueCompartido(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='ignore')

    dia: Dia
    nombreDia: str = Field(default='', max_length=20)
    inicio: str = Field(pattern=HORA_PATTERN)
    fin: str = Field(pattern=HORA_PATTERN)
    salon: str = Field(min_length=1, max_length=100)

    @model_validator(mode='after')
    def rango_valido(self):
        if self.inicio >= self.fin:
            raise ValueError('La hora inicial del bloque debe ser anterior a la final.')
        return self


class MateriaCompartida(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='ignore')

    id: int | None = Field(default=None, ge=1)
    nrc: str = Field(pattern=r'^\d{5}$')
    nombre: str = Field(min_length=1, max_length=200)
    profesor: str = Field(min_length=1, max_length=200)
    bloques: list[BloqueCompartido] = Field(min_length=1, max_length=21)


class MetadataCompartida(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra='ignore')

    version: str = Field(default='1.0', max_length=20)
    fechaCreacion: str = Field(default='', max_length=64)
    aplicacion: str = Field(default='', max_length=100)
    combinacionNumero: int | None = Field(default=None, ge=1)
    totalCombinaciones: int | None = Field(default=None, ge=1)


class HorarioCompartido(BaseModel):
    model_config = ConfigDict(extra='ignore')

    totalMaterias: int | None = Field(default=None, ge=1, le=20)
    materias: list[MateriaCompartida] = Field(min_length=1, max_length=20)


class DatosHorarioCompartido(BaseModel):
    model_config = ConfigDict(extra='ignore')

    metadata: MetadataCompartida | None = None
    horario: HorarioCompartido


class SolicitudCompartir(BaseModel):
    schedule_data: DatosHorarioCompartido
