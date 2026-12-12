#!/usr/bin/env python3
"""Superseded (GYM-266, issue 928 part A).

src/data/model-manifest.json (the top 250) used to be built here from the whole model files. The bucket now holds a
small file per exercise (its own movement and equipment, without the shared Studio clay body), for all 2,871
exercises, and one script makes both lists from those small files:

    node scripts/make-library-models.mjs            (from gymbro/; add --check to compare without writing)

It writes src/data/model-manifest.json in the same form as before (slug, path <slug>/<sha12>.glb, bytes, sha256) and
src/data/library-models.json for the whole library. This file is kept only so older notes that name it lead here.
"""
import sys

sys.exit(__doc__)
