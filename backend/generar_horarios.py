import pandas as pd
from itertools import combinations
from datetime import datetime, timedelta

def parsear_horario(horario_str):
    """
    Convierte string de horario a lista de bloques.
    Entrada: "L 09:00-10:59 | 1CCO2/208\nJ 09:00-10:59 | 1CCO4/401"
    Salida: [{'dia': 'L', 'inicio': '09:00', 'fin': '10:59', 'salon': '1CCO2/208'}, ...]
    """
    bloques = []
    lineas = horario_str.strip().split('\n')
    
    for linea in lineas:
        if '|' not in linea:
            continue
        
        partes = linea.split('|')
        horario_parte = partes[0].strip()
        salon = partes[1].strip() if len(partes) > 1 else ''
        
        # Parsear: "L 09:00-10:59"
        tokens = horario_parte.split()
        if len(tokens) >= 2:
            dia = tokens[0]
            rango = tokens[1]
            inicio, fin = rango.split('-')
            
            bloques.append({
                'dia': dia,
                'inicio': inicio,
                'fin': fin,
                'salon': salon
            })
    
    return bloques

def hay_conflicto(bloques1, bloques2):
    """
    Verifica si dos conjuntos de bloques tienen conflicto de horario.
    """
    for b1 in bloques1:
        for b2 in bloques2:
            if b1['dia'] == b2['dia']:
                # Comparar horas
                inicio1 = datetime.strptime(b1['inicio'], '%H:%M')
                fin1 = datetime.strptime(b1['fin'], '%H:%M')
                inicio2 = datetime.strptime(b2['inicio'], '%H:%M')
                fin2 = datetime.strptime(b2['fin'], '%H:%M')
                
                # Hay conflicto si se solapan
                if not (fin1 <= inicio2 or fin2 <= inicio1):
                    return True
    
    return False

def cumple_restricciones_dia(bloques, restricciones):
    """
    Verifica si los bloques cumplen las restricciones de días y horas.
    restricciones: { 'L': { 'habilitado': True, 'horaInicio': '07:00', 'horaFin': '22:00' }, ... }
    """
    if not restricciones:
        return True
    
    for bloque in bloques:
        dia = bloque['dia']
        
        # Verificar si el día está habilitado
        if dia not in restricciones or not restricciones[dia]['habilitado']:
            return False
        
        # Verificar si la hora está dentro del rango permitido
        inicio_bloque = datetime.strptime(bloque['inicio'], '%H:%M')
        fin_bloque = datetime.strptime(bloque['fin'], '%H:%M')
        
        hora_min = datetime.strptime(restricciones[dia]['horaInicio'], '%H:%M')
        hora_max = datetime.strptime(restricciones[dia]['horaFin'], '%H:%M')
        
        if inicio_bloque < hora_min or fin_bloque > hora_max:
            return False
    
    return True

def calcular_horas_estancia_dia(bloques, dia):
    """
    Calcula las horas de estancia en un día específico.
    Retorna la diferencia entre la primera clase y la última.
    """
    bloques_dia = [b for b in bloques if b['dia'] == dia]
    if not bloques_dia:
        return 0
    
    inicios = [datetime.strptime(b['inicio'], '%H:%M') for b in bloques_dia]
    fines = [datetime.strptime(b['fin'], '%H:%M') for b in bloques_dia]
    
    primera_clase = min(inicios)
    ultima_clase = max(fines)
    
    estancia = (ultima_clase - primera_clase).total_seconds() / 3600
    return estancia

def generar_combinaciones(df_materias, nrcs_seleccionados, config):
    """
    Genera todas las combinaciones válidas de horarios.
    
    Args:
        df_materias: DataFrame con todas las materias (incluye columnas privadas _dias, _horas_inicio, etc.)
        nrcs_seleccionados: Lista de NRCs seleccionados por el usuario
        config: {
            'minMaterias': int,
            'maxMaterias': int,
            'maxHorasEstancia': int,
            'restricciones': dict o None
        }
    
    Returns:
        Lista de combinaciones válidas, cada una es lista de diccionarios de materias
    """
    # Filtrar solo las materias seleccionadas
    df_filtrado = df_materias[df_materias['nrc'].isin(nrcs_seleccionados)].copy()
    
    if df_filtrado.empty:
        return []
    
    # Parsear todos los horarios
    df_filtrado['bloques'] = df_filtrado['horario'].apply(parsear_horario)
    
    combinaciones_validas = []
    
    # Generar combinaciones de diferentes tamaños
    for num_materias in range(config['minMaterias'], config['maxMaterias'] + 1):
        if num_materias > len(df_filtrado):
            continue
        
        for combo in combinations(df_filtrado.itertuples(index=False), num_materias):
            # Verificar que no haya materias duplicadas (misma materia, diferente sección)
            nombres_materias = [materia.materia for materia in combo]
            if len(nombres_materias) != len(set(nombres_materias)):
                # Hay materias duplicadas, saltar esta combinación
                continue
            
            # Verificar conflictos entre materias
            valida = True
            todos_bloques = []
            
            for i, materia in enumerate(combo):
                bloques_materia = materia.bloques
                todos_bloques.extend(bloques_materia)
                
                # Verificar restricciones de día/hora
                if not cumple_restricciones_dia(bloques_materia, config.get('restricciones')):
                    valida = False
                    break
                
                # Verificar conflictos con otras materias
                for j in range(i + 1, len(combo)):
                    if hay_conflicto(bloques_materia, combo[j].bloques):
                        valida = False
                        break
                
                if not valida:
                    break
            
            if not valida:
                continue
            
            # Verificar horas máximas de estancia por día
            max_estancia = config.get('maxHorasEstancia', 24)
            dias_unicos = set(b['dia'] for b in todos_bloques)
            
            for dia in dias_unicos:
                estancia_dia = calcular_horas_estancia_dia(todos_bloques, dia)
                if estancia_dia > max_estancia:
                    valida = False
                    break
            
            if valida:
                # Convertir a formato JSON-serializable
                combo_dict = []
                for materia in combo:
                    combo_dict.append({
                        'nrc': materia.nrc,
                        'materia': materia.materia,
                        'profesor': materia.profesor,
                        'horario': materia.horario,
                        'bloques': materia.bloques
                    })
                combinaciones_validas.append(combo_dict)
    
    print(f"EXITO: Se generaron {len(combinaciones_validas)} combinaciones validas")
    return combinaciones_validas
