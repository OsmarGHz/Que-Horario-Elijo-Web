"""Motor de generación y filtrado de combinaciones de horarios sin conflictos."""
from datetime import datetime
from itertools import combinations
import logging

logger = logging.getLogger(__name__)

DIAS = set('LAMJVSD')


def normalizar_materia(nombre):
    """Clave para comparar materias ignorando mayúsculas y espacios repetidos."""
    return ' '.join(nombre.split()).upper()


def parsear_horario(horario_str):
    """
    Convierte un texto de horario en una lista de bloques por día.

    Entradas válidas:
        "LJ 09:00-10:59 | 1CCO2/208"
        "LJ 09:00-10:59" (cuando el PDF no incluye columna de salón)
    Salida: [
        {'dia': 'L', 'inicio': '09:00', 'fin': '10:59', 'salon': '1CCO2/208'},
        {'dia': 'J', 'inicio': '09:00', 'fin': '10:59', 'salon': '1CCO2/208'},
    ]
    """
    bloques = []
    for linea in horario_str.strip().splitlines():
        try:
            if '|' in linea:
                horario, salon = linea.split('|', 1)
                salon = salon.strip()
                if not salon:
                    raise ValueError
            else:
                horario, salon = linea, ''
            dias, rango = horario.split()
            inicio, fin = rango.split('-')
            t_inicio = datetime.strptime(inicio, '%H:%M')
            t_fin = datetime.strptime(fin, '%H:%M')
            if (
                not dias
                or not set(dias) <= DIAS
                or len(set(dias)) != len(dias)
                or t_inicio >= t_fin
                or t_inicio.strftime('%H:%M') != inicio
                or t_fin.strftime('%H:%M') != fin
            ):
                raise ValueError
        except (ValueError, TypeError):
            raise ValueError('Horario inválido. Usa días L/A/M/J/V/S/D y HH:MM-HH:MM (salón opcional tras "|").') from None

        # Los PDFs pueden agrupar varios días (por ejemplo "LJ"). Cada día es un bloque.
        for dia in dias:
            bloques.append({'dia': dia, 'inicio': inicio, 'fin': fin, 'salon': salon})

    if not bloques:
        raise ValueError('Cada materia debe tener al menos un bloque horario.')
    return bloques


def hay_conflicto(bloques1, bloques2):
    """Devuelve True si dos conjuntos de bloques se empalman en algún día (intervalo [inicio, fin))."""
    for b1 in bloques1:
        for b2 in bloques2:
            if b1['dia'] != b2['dia']:
                continue
            inicio1 = datetime.strptime(b1['inicio'], '%H:%M')
            fin1 = datetime.strptime(b1['fin'], '%H:%M')
            inicio2 = datetime.strptime(b2['inicio'], '%H:%M')
            fin2 = datetime.strptime(b2['fin'], '%H:%M')
            if not (fin1 <= inicio2 or fin2 <= inicio1):
                return True
    return False


def cumple_restricciones_dia(bloques, restricciones):
    """Comprueba que todos los bloques caigan en días habilitados y dentro del rango de horas."""
    if not restricciones:
        return True

    for bloque in bloques:
        dia = bloque['dia']
        regla = restricciones.get(dia)
        if not regla or not regla['habilitado']:
            return False

        inicio_bloque = datetime.strptime(bloque['inicio'], '%H:%M')
        fin_bloque = datetime.strptime(bloque['fin'], '%H:%M')
        hora_min = datetime.strptime(regla['horaInicio'], '%H:%M')
        hora_max = datetime.strptime(regla['horaFin'], '%H:%M')

        if inicio_bloque < hora_min or fin_bloque > hora_max:
            return False

    return True


def calcular_horas_estancia_dia(bloques, dia):
    """Calcula las horas entre la primera y la última clase de un día (incluyendo huecos)."""
    bloques_dia = [b for b in bloques if b['dia'] == dia]
    if not bloques_dia:
        return 0

    primera_clase = min(datetime.strptime(b['inicio'], '%H:%M') for b in bloques_dia)
    ultima_clase = max(datetime.strptime(b['fin'], '%H:%M') for b in bloques_dia)
    return (ultima_clase - primera_clase).total_seconds() / 3600


def _combinacion_valida(combo, config):
    """Verifica que una combinación no repita materia, cumpla restricciones, no choque ni exceda estancia."""
    nombres = [normalizar_materia(m.materia) for m in combo]
    if len(nombres) != len(set(nombres)):
        return False

    restricciones = config.get('restricciones')
    todos_bloques = []

    for i, materia in enumerate(combo):
        bloques_materia = materia.bloques
        if not cumple_restricciones_dia(bloques_materia, restricciones):
            return False
        for j in range(i + 1, len(combo)):
            if hay_conflicto(bloques_materia, combo[j].bloques):
                return False
        todos_bloques.extend(bloques_materia)

    max_estancia = config.get('maxHorasEstancia', 24)
    dias_unicos = {b['dia'] for b in todos_bloques}
    for dia in dias_unicos:
        if calcular_horas_estancia_dia(todos_bloques, dia) > max_estancia:
            return False

    return True


def generar_combinaciones(df_materias, nrcs_seleccionados, config, max_resultados=5000):
    """
    Enumera combinaciones de las secciones seleccionadas y filtra las válidas.

    Lanza ValueError si se supera `max_resultados` para evitar truncar en silencio.
    """
    df_filtrado = df_materias[df_materias['nrc'].isin(nrcs_seleccionados)].copy()
    if df_filtrado.empty:
        return []

    df_filtrado['bloques'] = df_filtrado['horario'].apply(parsear_horario)
    combinaciones_validas = []

    for num_materias in range(config['minMaterias'], config['maxMaterias'] + 1):
        if num_materias > len(df_filtrado):
            continue

        for combo in combinations(df_filtrado.itertuples(index=False), num_materias):
            if not _combinacion_valida(combo, config):
                continue

            combinaciones_validas.append([
                {
                    'nrc': materia.nrc,
                    'materia': materia.materia,
                    'profesor': materia.profesor,
                    'horario': materia.horario,
                    'bloques': materia.bloques,
                }
                for materia in combo
            ])
            if len(combinaciones_validas) > max_resultados:
                raise ValueError('Demasiados horarios. Selecciona menos secciones o ajusta las restricciones.')

    logger.info('Se generaron %d combinaciones válidas.', len(combinaciones_validas))
    return combinaciones_validas
