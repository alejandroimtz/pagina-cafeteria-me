"""Contraseñas: cómo se guardan, cómo se comprueban y cuáles se aceptan.

Se guarda un HASH, no la contraseña cifrada. Cifrar es reversible (quien tenga la llave la lee);
un hash solo va en una dirección: ni nosotros podemos saber cuál era.
"""

import secrets
import unicodedata
from threading import BoundedSemaphore

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

MIN_LENGTH = 12
MAX_LENGTH = 128  # sin tope, alguien podría mandar un texto de 100 MB para saturar el servidor
MIN_DISTINCT = 5

# Lo primero que probaría alguien que quisiera entrar a ESTE panel (se comparan sin números ni signos)
_OBVIOUS = {
    '',  # solo números o signos: "123456789012"
    'contraseña',
    'contrasena',
    'password',
    'administrador',
    'admin',
    'qwerty',
    'qwertyuiop',
    'cafeteria',
    'mientrasespero',
    'mientrasesperocafe',
    'mientrasesperoforo',
    'foroycafe',
    'tehuacan',
}

# Argon2id con los parámetros recomendados por la librería (RFC 9106). Es LENTO y usa mucha memoria a
# propósito: a una persona no le importa esperar 50 ms, pero a quien prueba millones de claves sí.
_hasher = PasswordHasher()
# Cada cálculo usa 64 MB: con un máximo de 4 a la vez, muchos intentos juntos hacen fila
# en lugar de agotar la memoria del servidor.
_slots = BoundedSemaphore(4)


def _normalize(password: str) -> str:
    """La "ñ" puede llegar como 1 carácter o como 2 (n + ~) según el teclado. Se unifican:
    si no, la misma contraseña funcionaría en la computadora y fallaría en el celular."""
    return unicodedata.normalize('NFKC', password)


def hash_password(password: str) -> str:
    """Cada llamada da un resultado distinto: incluye una "sal" aleatoria. Así, dos personas con la
    misma contraseña tienen hashes diferentes y no sirven las tablas precalculadas."""
    with _slots:
        return _hasher.hash(_normalize(password))


# Hash de relleno, para cuando el usuario no existe (ver verify_password)
_DUMMY_HASH = hash_password('relleno-sin-usuario')


def verify_password(password: str, password_hash: str | None) -> bool:
    """¿La contraseña corresponde al hash? Pasa None si el usuario no existe.

    Aun sin usuario hace el mismo trabajo y siempre responde False. Si contestara al instante, midiendo
    el tiempo se podría averiguar qué usuarios existen.
    """
    if len(password) > MAX_LENGTH:
        return False
    try:
        with _slots:
            matches = _hasher.verify(password_hash or _DUMMY_HASH, _normalize(password))
    except VerificationError, InvalidHashError:
        return False
    return matches and password_hash is not None


def needs_rehash(password_hash: str) -> bool:
    """true si se creó con parámetros viejos: al iniciar sesión se aprovecha para renovarlo."""
    return _hasher.check_needs_rehash(password_hash)


# Sin 0/o, 1/l/i ni vocales: se puede dictar por teléfono sin confusiones y no forma palabras
_TEMPORARY_ALPHABET = 'bcdfghjkmnpqrstvwxyz23456789'


def temporary_password() -> str:
    """Contraseña al azar, como "k7mw-p3xq-9tbd-hz4r". secrets y no random: random es predecible."""
    groups = (''.join(secrets.choice(_TEMPORARY_ALPHABET) for _ in range(4)) for _ in range(4))
    return '-'.join(groups)


def password_problem(password: str, username: str) -> str | None:
    """Explica por qué no se acepta una contraseña nueva, o None si está bien.

    Importa la LONGITUD y que no sea obvia. No se exigen mayúsculas ni símbolos: eso produce
    "Password1!" y no ayuda (es también la recomendación actual del NIST).
    """
    password = _normalize(password)
    if len(password) < MIN_LENGTH:
        return f'Usa al menos {MIN_LENGTH} caracteres. Una frase de varias palabras es fácil de recordar.'
    if len(password) > MAX_LENGTH:
        return f'Usa como máximo {MAX_LENGTH} caracteres.'
    if len(set(password)) < MIN_DISTINCT:
        return 'Repite demasiado los mismos caracteres.'

    plain = password.casefold()
    if username.casefold() in plain:
        return 'No debe contener tu nombre de usuario.'
    if ''.join(char for char in plain if char.isalpha()) in _OBVIOUS:
        return 'Es demasiado fácil de adivinar. Prueba con una frase de varias palabras.'
    return None
