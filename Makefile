.PHONY: help clean install init dev preview
.DEFAULT_GOAL := install
.PRECIOUS: backend/requirements.%.txt

BACKEND_DIR:=backend
FRONTEND_DIR:=frontend
ARTIFACTS_DIR:=artifacts

REQS=$(shell python -c "import tomllib; print(' '.join(f'$(BACKEND_DIR)/requirements.{k}.txt' for k in tomllib.load(open('$(BACKEND_DIR)/pyproject.toml', 'rb')).get('project', {}).get('optional-dependencies', {}).keys()))")

SYSTEM_PYTHON_VERSION:=$(shell ls /usr/bin/python* | grep -Eo '[0-9]+\.[0-9]+' | sort -V | tail -n 1)
UV_PATH:=~/.cargo/bin/uv
VENV_PATH:=$(BACKEND_DIR)/.venv
PIP_PATH:=$(VENV_PATH)/bin/pip
WHEEL_PATH:=$(VENV_PATH)/bin/wheel
PRE_COMMIT_PATH:=~/.cargo/bin/prek
NODE_MODULES:=$(FRONTEND_DIR)/node_modules
PIP_INSTALLED:=$(VENV_PATH)/.pip-installed

help: ## Display this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-30s\033[0m %s\n", $$1, $$2}'

.gitignore:
	curl -sS "https://www.toptal.com/developers/gitignore/api/visualstudiocode,python,direnv,node" > $@

.git: .gitignore
	git init

.pre-commit-config.yaml: | $(PRE_COMMIT_PATH) .git
	curl -sS https://gist.githubusercontent.com/bengosney/4b1f1ab7012380f7e9b9d1d668626143/raw/.pre-commit-config.yaml > $@
	$(PRE_COMMIT_PATH) autoupdate
	@touch $@

$(BACKEND_DIR) $(ARTIFACTS_DIR) $(FRONTEND_DIR):
	@mkdir -p $@
	@touch $@

$(BACKEND_DIR)/pyproject.toml: | $(BACKEND_DIR) $(UV_PATH)
	curl -sS https://gist.githubusercontent.com/bengosney/f703f25921628136f78449c32d37fcb5/raw/pyproject.toml > $@
	@touch $@

$(BACKEND_DIR)/requirements.%.txt: $(BACKEND_DIR)/pyproject.toml | $(BACKEND_DIR) $(UV_PATH)
	@echo "Building $@"
	$(UV_PATH) pip compile --generate-hashes -q --extra $* -o $@ $<
	@touch $@

$(BACKEND_DIR)/requirements.txt: $(BACKEND_DIR)/pyproject.toml | $(BACKEND_DIR) $(UV_PATH)
	@echo "Building $@"
	$(UV_PATH) pip compile --generate-hashes -q -o $@ $<
	@touch $@

$(VENV_PATH): | $(UV_PATH) .envrc
	$(UV_PATH) venv --managed-python --python $(SYSTEM_PYTHON_VERSION) $(VENV_PATH)
	@touch $@

.git/hooks/pre-commit: .git $(PRE_COMMIT_PATH) .pre-commit-config.yaml
	$(PRE_COMMIT_PATH) install

.envrc:
	@echo "Setting up .envrc then stopping"
	@echo 'if [ ! -d $(VENV_PATH) ]; then' > $@
	@echo '    make $(VENV_PATH)' >> $@
	@echo 'fi' >> $@
	@echo '' >> $@
	@echo 'PATH_add "$(VENV_PATH)/bin"' >> $@
	@echo 'export VIRTUAL_ENV="$$PWD/$(VENV_PATH)"' >> $@
	@echo 'export VIRTUAL_ENV_PROMPT="$$(basename $$PWD)"' >> $@
	@echo 'watch_file $(VENV_PATH)' >> $@
	@touch -d '+1 minute' $@
	@false

$(UV_PATH):
	@echo "Error: uv is not installed. Install it from https://github.com/astral-sh/uv" && false

$(PRE_COMMIT_PATH): $(UV_PATH) $(VENV_PATH)
	@echo "Error: prek is not installed. Install it `uv tool install prek`" && false

$(NODE_MODULES): $(FRONTEND_DIR)/package.json | $(FRONTEND_DIR)
	cd $(FRONTEND_DIR) && npm install --legacy-peer-deps
	@touch $@

init: .envrc $(UV_PATH) $(BACKEND_DIR)/requirements.txt $(BACKEND_DIR)/requirements.dev.txt .git/hooks/pre-commit $(NODE_MODULES) ## Initalise a enviroment

clean: ## Remove all build files
	find $(BACKEND_DIR) -name '*.pyc' -delete
	find $(BACKEND_DIR) -type d -name '__pycache__' -delete
	rm -rf $(BACKEND_DIR)/.pytest_cache
	rm -f $(BACKEND_DIR)/.testmondata
	rm -rf $(FRONTEND_DIR)/dist
	rm -rf $(ARTIFACTS_DIR)/*

$(PIP_INSTALLED): $(BACKEND_DIR)/requirements.txt $(REQS) | $(VENV_PATH)
	$(UV_PATH) pip sync --python $(VENV_PATH)/bin/python $^
	@touch $@

install: $(PIP_INSTALLED) $(NODE_MODULES) ## Install all requirements (default)

dev: install ## Run backend and frontend dev servers
	honcho start

preview: install ## Build frontend and run backend + preview server
	cd $(FRONTEND_DIR) && npm run build
	honcho start -f Procfile.preview

$(ARTIFACTS_DIR)/schema.yaml: | $(ARTIFACTS_DIR)
	python $(BACKEND_DIR)/manage.py dmr_export_schema --format yaml -v 3 workouts.urls:schema > $@

$(FRONTEND_DIR)/src/lib/api/v1.d.ts: $(ARTIFACTS_DIR)/schema.yaml | $(FRONTEND_DIR)
	cd $(FRONTEND_DIR) && npx openapi-typescript ../$< -o ../$@

schema: $(FRONTEND_DIR)/src/lib/api/v1.d.ts ## Build the schema
