"""Complete five 10Block trials per B/D/E arm and three B controls per other game."""
import runpy
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from random import Random
runner=runpy.run_path(str(Path(__file__).resolve().parents[1]/'rea/run.py'))
jobs=[('10block',l,i) for l,start in [('B',2),('D',4),('E',4)] for i in range(start,6)]
jobs += [(g,'B',i) for g in ('sokoban','gomoku') for i in (2,3)]
Random(20261204).shuffle(jobs)
with ThreadPoolExecutor(max_workers=3) as pool:
    list(pool.map(runner['run'],jobs))
