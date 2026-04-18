from logging.config import fileConfig

from sqlalchemy import engine_from_config
from sqlalchemy import pool

from alembic import context
import os
import sys
from dotenv import load_dotenv
from pathlib import Path
import urllib.parse
import re

sys.path.insert(0, str(Path(__file__).parent.parent))

load_dotenv(Path(__file__).parent.parent / '.env')

from database import Base
from models import Person, Face, Image, FaceImage, Folder

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

raw_url = os.environ.get('DATABASE_URL', '')
match = re.match(r'(postgresql://[^:]+):(.+)@([^@]+)$', raw_url)
if match:
    prefix, password, host_db = match.groups()
    encoded_password = urllib.parse.quote_plus(password)
    db_url = f"{prefix}:{encoded_password}@{host_db}"
else:
    db_url = raw_url

target_metadata = Base.metadata

def run_migrations_offline() -> None:
    context.configure(
        url=db_url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    from sqlalchemy import create_engine
    connectable = create_engine(db_url, poolclass=pool.NullPool)

    with connectable.connect() as connection:
        context.configure(
            connection=connection, target_metadata=target_metadata
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
