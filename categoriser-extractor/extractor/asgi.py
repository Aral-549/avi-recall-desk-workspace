"""ASGI entrypoint for hosted deployments (e.g. Vercel Services): `extractor.asgi:app`.

Live mode only. Serverless filesystems are read-only except the temp dir, so the result
cache lives there (override with EXTRACTOR_CACHE_DIR).
"""

from __future__ import annotations

import logging
import os
import tempfile
from pathlib import Path

from .app import Extractor, create_app

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s %(levelname)s %(message)s")

_cache_dir = Path(os.environ.get("EXTRACTOR_CACHE_DIR") or Path(tempfile.gettempdir()) / "extractor-cache")

app = create_app(extractor=Extractor(cache_dir=_cache_dir))
