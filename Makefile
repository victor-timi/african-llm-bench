# Common tasks. Every target runs through uv, so the pinned versions in uv.lock apply.
UV ?= uv
ALB = $(UV) run albench
ARGS ?=

.PHONY: setup download test guards verify estimate smoke smoke-local run token-tax report rating-page og watch watch-install paper hf-export

setup:            ## install pinned dependencies into .venv
	$(UV) sync

download:         ## fetch open datasets (and FLORES+ when HF_TOKEN is set), build language ID profiles
	$(ALB) download
	$(ALB) build-langid

test:             ## run the test suite with credentials blanked
	OPENROUTER_API_KEY= HF_TOKEN= LOCAL_API_KEY= $(UV) run pytest

guards:           ## fast offline checks: the test suite plus a mock smoke run
	$(MAKE) test
	$(ALB) smoke --limit 1 > /dev/null

verify: guards    ## the full gate before a commit

estimate:         ## print expected tokens and cost per model; makes no API call
	$(ALB) estimate $(ARGS)

smoke:            ## three items per task and language against the offline mock model
	$(ALB) smoke $(ARGS)

smoke-local:      ## the same against the local endpoint model (start Ollama or LM Studio yourself)
	$(ALB) smoke --local $(ARGS)

run:              ## paid run; prints the estimate and stops unless ARGS includes --confirm
	$(ALB) run $(ARGS)

token-tax:        ## token tax: free counts from public tokenizers; paid counts only when ARGS includes --confirm
	$(ALB) token-tax $(ARGS)

og:               ## draw each page's share card into web/src/assets/og (start the site first: devup albench)
	cd web && nice -n 19 node scripts/og-cards.mjs

report:           ## rebuild results/summary.md and results/chart.svg
	$(ALB) report

paper:            ## technical report: tables from the current results, then the PDF if tectonic or pdflatex is installed
	$(UV) run python paper/build_tables.py
	@cd paper && if command -v tectonic >/dev/null 2>&1; then tectonic main.tex; \
	elif command -v pdflatex >/dev/null 2>&1; then pdflatex -interaction=nonstopmode main && bibtex main && pdflatex -interaction=nonstopmode main && pdflatex -interaction=nonstopmode main; \
	else echo "No TeX engine (tectonic or pdflatex) found: tables written to paper/generated, PDF not built"; fi

hf-export:        ## Hugging Face release files (scores, writing judge, token tax) into hf/out
	$(UV) run python hf/export.py

rating-page:      ## build results/rating/rate.html for native raters
	$(ALB) rating-page

watch:            ## new models on OpenRouter and Hugging Face, each reported once; free, no key, never runs paid steps
	$(ALB) watch $(ARGS)

# The daily run is 09:00 West Africa Time (08:00 UTC). launchd uses the Mac's local clock, so the hour is worked
# out at install time from the zone set then (03:00 under EST, 04:00 under EDT, 08:00 under GMT). Run `make watch-install` again after a clock or zone change.
# A run missed while the Mac sleeps starts when it wakes. Stop it with `launchctl bootout gui/$(id -u)/com.albench.watch`.
WATCH_PLIST = $(HOME)/Library/LaunchAgents/com.albench.watch.plist

watch-install:    ## install the daily watch as a launchd job under nice -n 19 (macOS)
	mkdir -p data/watch $(dir $(WATCH_PLIST))
	hour=$$($(UV) run python -c "from datetime import datetime, timezone; print(datetime.now(timezone.utc).replace(hour=8, minute=0).astimezone().hour)"); \
	sed -e "s|@REPO@|$(CURDIR)|g" -e "s|@UV@|$$(command -v $(UV))|g" -e "s|@HOUR@|$$hour|g" ops/watch.plist.in > $(WATCH_PLIST); \
	launchctl bootout gui/$$(id -u)/com.albench.watch 2>/dev/null || true; \
	launchctl bootstrap gui/$$(id -u) $(WATCH_PLIST) && echo "watch installed: daily at $$hour:00 local (09:00 WAT)"
