"""Fechas en la hora de cada casa."""

import datetime as dt
from zoneinfo import ZoneInfo


def today_in(time_zone: str) -> dt.date:
    """Hoy según esa zona, no según el servidor (que en la nube suele estar en UTC)."""
    return dt.datetime.now(ZoneInfo(time_zone)).date()
