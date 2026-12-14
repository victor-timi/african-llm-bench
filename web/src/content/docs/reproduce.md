---
title: "Reproduce a score"
lead: "Install the runner, fetch the datasets and rerun any model from the cache or from scratch."
group: start
order: 2
icon: code
updated: "2026-12-12"
---

The runner is a small Python package. It needs [uv](https://docs.astral.sh/uv/) and Python 3.11 or newer.

## Set up

```sh
make setup       # install pinned dependencies
make download    # fetch the open datasets and build the language ID profiles
make test        # run the tests, offline
make smoke       # three questions per task against an offline mock model
```

## Check the cost first

```sh
make estimate    # expected tokens and dollars per model, no API call
```

> **Paid calls need two switches.** A run calls a paid API only when the model is confirmed in `config/bench.toml` and you pass `--confirm`. Without it the command prints the estimate and stops.

## Run

```sh
cp .env.example .env               # add OPENROUTER_API_KEY, and HF_TOKEN for FLORES+
make run ARGS="--limit 5 --confirm"
make run ARGS="--confirm"          # the full run
make report                        # summary tables and chart
```

Narrow a run with `--models`, `--tasks`, `--langs` and `--limit`. Every response is cached, so a rerun with the same settings costs nothing.

## Build the site

```sh
uv run albench site-data --results results   # leaderboard.json, history.json and a dated snapshot
cd web && npm install && npm run build       # static site in web/dist
```
