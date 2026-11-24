"""Persistencia opcional en Supabase para contador de exportaciones y horarios compartidos."""
from datetime import datetime, timezone
import logging
import os
import uuid

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass

logger = logging.getLogger(__name__)


class StorageUnavailableError(RuntimeError):
    """Se lanza cuando Supabase no está configurado en el entorno."""


class InvalidShareIdError(ValueError):
    """Se lanza cuando el identificador de enlace compartido no es un UUID válido."""


class ShareNotFoundError(LookupError):
    """Se lanza cuando no existe un horario con el ID indicado."""


class ShareExpiredError(LookupError):
    """Se lanza cuando un horario compartido superó su vigencia de 6 meses."""


class StorageError(RuntimeError):
    """Error genérico al comunicarse con la base de datos."""


_cliente = None
_inicializado = False


def _obtener_cliente():
    """Inicializa el cliente de Supabase una sola vez si existen credenciales en el entorno."""
    global _cliente, _inicializado
    if _inicializado:
        return _cliente

    _inicializado = True
    url = os.getenv('SUPABASE_URL')
    key = os.getenv('SUPABASE_SERVICE_KEY')
    if not url or not key:
        logger.info('Supabase no configurado; contador y enlaces compartidos desactivados.')
        return None

    from supabase import create_client
    _cliente = create_client(url, key)
    return _cliente


def esta_configurado():
    """Indica si la persistencia en Supabase está activa."""
    return _obtener_cliente() is not None


def obtener_contador():
    """Devuelve el contador global de exportaciones (0 si Supabase no está configurado)."""
    cliente = _obtener_cliente()
    if cliente is None:
        return 0
    try:
        response = cliente.table('export_stats').select('export_counter').eq('id', 1).execute()
        if response.data:
            return response.data[0]['export_counter']
        return 0
    except Exception as exc:
        logger.warning('Error obteniendo contador: %s', exc)
        return 0


def incrementar_contador():
    """Incrementa el contador de exportaciones usando RPC atómico con respaldo de update."""
    cliente = _obtener_cliente()
    if cliente is None:
        return None

    try:
        rpc_response = cliente.rpc('increment_export_counter').execute()
        if isinstance(rpc_response.data, int):
            return rpc_response.data
    except Exception:
        # Si la función SQL todavía no está creada en Supabase, usar el respaldo.
        pass

    try:
        nuevo_valor = obtener_contador() + 1
        cliente.table('export_stats').update({'export_counter': nuevo_valor}).eq('id', 1).execute()
        return nuevo_valor
    except Exception as exc:
        logger.warning('Error incrementando contador: %s', exc)
        return None


def guardar_horario_compartido(schedule_data):
    """Guarda un horario validado en Supabase y devuelve su UUID."""
    cliente = _obtener_cliente()
    if cliente is None:
        raise StorageUnavailableError('Compartir horarios no está disponible sin configurar Supabase.')

    try:
        response = cliente.table('shared_schedules').insert({'schedule_data': schedule_data}).execute()
    except Exception as exc:
        logger.warning('Error guardando horario compartido: %s', exc)
        raise StorageError('No se pudo guardar el calendario compartido.') from None

    if not response.data:
        raise StorageError('No se pudo guardar el calendario compartido.')
    return response.data[0]['id']


def obtener_horario_compartido(share_id):
    """Recupera un horario compartido por UUID y comprueba que no haya expirado."""
    try:
        uuid.UUID(share_id)
    except (ValueError, TypeError):
        raise InvalidShareIdError('El identificador del horario compartido no es válido.') from None

    cliente = _obtener_cliente()
    if cliente is None:
        raise StorageUnavailableError('Los horarios compartidos no están disponibles sin configurar Supabase.')

    try:
        response = cliente.table('shared_schedules').select('*').eq('id', share_id).execute()
    except Exception as exc:
        logger.warning('Error consultando horario compartido: %s', exc)
        raise StorageError('No se pudo consultar el calendario compartido.') from None

    if not response.data:
        raise ShareNotFoundError('Calendario no encontrado.')

    registro = response.data[0]
    expires_at = datetime.fromisoformat(registro['expires_at'].replace('Z', '+00:00'))
    if datetime.now(timezone.utc) > expires_at:
        raise ShareExpiredError('Este enlace ha expirado.')

    return {
        'schedule_data': registro['schedule_data'],
        'created_at': registro['created_at'],
        'expires_at': registro['expires_at'],
    }
