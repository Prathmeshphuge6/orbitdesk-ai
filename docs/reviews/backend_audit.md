# Backend Audit Report
**Project:** OrbitDesk Local AI Support Agent  
**Reviewer:** Senior Python Backend Engineer  
**Date:** 2026-08-02  
**Scope:** Full audit of `src/`, `tests/`, `requirements.txt`, and `.env.example`. No code was modified.

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Folder Structure](#2-folder-structure)
3. [SOLID Principles](#3-solid-principles)
4. [DRY Violations](#4-dry-violations)
5. [Dead Code](#5-dead-code)
6. [Circular Imports](#6-circular-imports)
7. [Dependency Injection](#7-dependency-injection)
8. [Configuration Management](#8-configuration-management)
9. [Error Handling](#9-error-handling)
10. [Logging](#10-logging)
11. [Type Hints](#11-type-hints)
12. [Pydantic Models](#12-pydantic-models)
13. [LangGraph Workflow](#13-langgraph-workflow)
14. [Retrieval Pipeline](#14-retrieval-pipeline)
15. [FAISS Integration](#15-faiss-integration)
16. [Embedding Pipeline](#16-embedding-pipeline)
17. [FastAPI Routes](#17-fastapi-routes)
18. [Test Coverage](#18-test-coverage)
19. [Dependencies (requirements.txt)](#19-dependencies-requirementstxt)
20. [Issue Summary Table](#20-issue-summary-table)

---

## 1. Executive Summary

The codebase is well-structured for a prototype. The layered architecture (API → Service → Graph → LLM/Retriever) is sensible and mostly respected. Logging is pervasive, Pydantic is used at the right boundaries, and the test suite covers the critical paths. However, there are several issues that would cause problems in a real deployment or when onboarding contributors. The most impactful findings are:

- **The module-level singleton `AIService()` in `routes.py` is never wired to the compiled graph**, meaning every `/chat` call would raise `RuntimeError` in production unless the startup sequence is verified elsewhere.
- **`retrieved_cases` is declared in state and initialized in every workflow invocation but the retrieval node never populates it** — a silent gap between the architecture doc and implementation.
- **Hardcoded magic constants** (embedding dimension `384`, similarity threshold `0.5`, token multiplier `1.3`) appear in multiple modules with no centralization.
- **`src/utils/__init__.py` is an empty stub** declared in `ARCHITECTURE.md` as the home of JSON schema validation, but none of it was implemented.
- **`requirements.txt` pins versions that are severely outdated** (LangChain 0.1.x, LangGraph 0.0.60) relative to the NVIDIA API integration that was added later.

No critical security vulnerabilities were found. There are no circular imports.

---

## 2. Folder Structure

### Finding 2.1 — `src/utils/` is an empty stub
**Severity:** Medium  
**Why it matters:** `ARCHITECTURE.md` section 4.3 describes JSON schema validation against `output_schema.json` using `jsonschema`. This logic should live in `src/utils/`. It was never implemented. The verification node performs only citation-ID checking — it does not validate the response against `output_schema.json` at all. This is a silent capability gap that defeats one of the stated hallucination-prevention mechanisms.  
**Recommended fix:** Implement `src/utils/schema_validator.py` with a `validate_response(data: dict) -> tuple[bool, list[str]]` function that loads `OUTPUT_SCHEMA_PATH` from config and runs `jsonschema.validate()`. Call it from `verification_node`.  
**Estimated effort:** 2–3 hours.

---

### Finding 2.2 — Scaffold scripts at the project root are not excluded from production
**Severity:** Low  
**Why it matters:** `scaffold.py` and `scaffold_sprint2.py` at the workspace root are generation scripts. They will be picked up by `pytest` collection and potentially by any glob-based tool unless explicitly excluded. They are not in `.gitignore`.  
**Recommended fix:** Move to a `scripts/` directory and add to `.gitignore`, or ensure `pytest.ini` / `pyproject.toml` excludes them via `testpaths`.  
**Estimated effort:** 15 minutes.

---

### Finding 2.3 — No `pyproject.toml` or `setup.cfg`
**Severity:** Low  
**Why it matters:** There is no `pytest` configuration file. Test discovery currently relies on pytest defaults. `conftest.py` is absent, so fixtures are not shared across test files (each file reinvents its own mocks). There is also no `mypy` or `ruff` configuration.  
**Recommended fix:** Add a minimal `pyproject.toml` with `[tool.pytest.ini_options]`, `[tool.mypy]`, and `[tool.ruff]` sections.  
**Estimated effort:** 30 minutes.


---

## 3. SOLID Principles

### Finding 3.1 — Single Responsibility: `load_and_split_documents` does too much (SRP)
**Severity:** Medium  
**File:** `src/retriever/document_loader.py`  
**Why it matters:** The function reads files, parses frontmatter, splits text, validates chunks, computes statistics, **and** writes two JSON files to disk — six distinct responsibilities. This makes it impossible to unit-test the splitting logic without also hitting the filesystem, and impossible to run the pipeline without side effects.  
**Recommended fix:** Extract `_write_chunks_to_storage(chunks, stats)` as a separate function. The caller (`run_embedding_pipeline` or a CLI entrypoint) should decide when to persist. Tests can then call `load_and_split_documents` with `persist=False`.  
**Estimated effort:** 1–2 hours.

---

### Finding 3.2 — Single Responsibility: `run_embedding_pipeline` is a procedural script inside a module (SRP)
**Severity:** Low  
**File:** `src/retriever/embedding_generator.py`  
**Why it matters:** `run_embedding_pipeline()` is a top-level function that mixes orchestration, I/O, model initialization, and statistics writing. The module-level functions it calls (`load_processed_chunks`, `initialize_embedding_model`, `batch_embed_chunks`, `validate_and_filter_embeddings`) are well-separated, but the pipeline function re-introduces side effects at the top level. There is no CLI entrypoint that calls this; it is never invoked from `main.py` or any route.  
**Recommended fix:** Promote `run_embedding_pipeline` to a CLI script under `scripts/run_pipeline.py` or add a `if __name__ == "__main__"` guard. Keep `embedding_generator.py` as a pure library.  
**Estimated effort:** 30 minutes.

---

### Finding 3.3 — Open/Closed: `Nodes` class mixes node logic with retry feedback string building (OCP)
**Severity:** Low  
**File:** `src/graph/nodes.py`, `generation_node` (line ~55)  
**Why it matters:** The retry feedback string (`"CRITICAL WARNING: Your previous attempt failed..."`) is hardcoded inside `generation_node`. Adding a new feedback strategy (e.g., structured XML hints) requires modifying the node. This is a minor OCP violation.  
**Recommended fix:** Move the retry context injection into `PromptBuilder.build()` by passing `errors` and `retry_count` as optional parameters. The prompt template owns its own formatting decisions.  
**Estimated effort:** 30 minutes.

---

### Finding 3.4 — Interface Segregation: `BaseLLM` is minimal and correct (ISP — No Issue)
**Note:** `BaseLLM` exposes a single `generate(prompt) -> str` method. This is a clean, minimal interface. The `NVIDIABuildLLM` implementation respects it. No issue.

---

### Finding 3.5 — Dependency Inversion: `NVIDIABuildLLM` directly reads from the global `config` singleton (DIP)
**Severity:** Low  
**File:** `src/llm/nvidia.py`  
**Why it matters:** `NVIDIABuildLLM.__init__` reads `config.nvidia_api_key` and `config.nvidia_model` directly from the module-level `config` object. This couples the implementation to the global configuration, making it impossible to instantiate the class with a different key in tests without monkey-patching.  
**Recommended fix:** Accept `api_key: str` and `model: str` as constructor parameters with defaults pulled from config at the call site (in the composition root / `main.py`).  
**Estimated effort:** 30 minutes.


---

## 4. DRY Violations

### Finding 4.1 — Magic constant `384` repeated across four modules
**Severity:** Medium  
**Files:** `src/retriever/embedding_generator.py` (line ~84, ~103), `src/retriever/vector_index.py` (`__init__` default, dimension check), `tests/test_embedding_generator.py`, `tests/test_vector_index.py`  
**Why it matters:** The embedding dimension `384` is the dimension for `BAAI/bge-small-en-v1.5`. If the embedding model changes (e.g., to `bge-base-en-v1.5` which is 768-dimensional), this constant must be hunted down and updated in at least four places. A single missed update causes a silent dimension mismatch at runtime.  
**Recommended fix:** Add `embedding_dimension: int = 384` to `AppConfig` in `src/config.py`. All consumers should read `config.embedding_dimension`.  
**Estimated effort:** 30 minutes.

---

### Finding 4.2 — Initial graph state dict duplicated in three places
**Severity:** Medium  
**Files:** `src/services/ai_service.py` (`process_chat`), `src/evaluation/evaluator.py` (`run_evaluation`), `tests/test_graph.py` (`test_graph_compilation_and_execution`)  
**Why it matters:** The canonical initial state dictionary (with keys `question`, `classification`, `retrieved_docs`, `retrieved_cases`, `generation`, `parsed_json`, `errors`, `retry_count`) is copy-pasted in each location. Any future addition to `GraphState` (such as `context_str` or `session_id`) requires updating all three sites.  
**Recommended fix:** Add a factory function to `src/state.py`:
```python
def initial_state(question: str) -> GraphState:
    return GraphState(question=question, classification=None, retrieved_docs=[],
                      retrieved_cases=[], generation=None, parsed_json=None,
                      errors=[], retry_count=0)
```
**Estimated effort:** 30 minutes.

---

### Finding 4.3 — `STORAGE_DIR` path defined independently in three modules
**Severity:** Low  
**Files:** `src/retriever/document_loader.py`, `src/retriever/embedding_generator.py`, `src/retriever/vector_index.py`  
**Why it matters:** Each module defines `STORAGE_DIR = BASE_DIR / "storage"` independently. `BASE_DIR` is correctly imported from config, but the `"storage"` path segment is repeated. If storage layout changes, three files need updates.  
**Recommended fix:** Add `STORAGE_DIR: Path = BASE_DIR / "storage"` to `AppConfig` or as a module-level constant in `src/config.py`, then import it everywhere.  
**Estimated effort:** 20 minutes.

---

### Finding 4.4 — Similarity threshold `0.5` hardcoded as default in `RetrievalEngine.retrieve`
**Severity:** Low  
**File:** `src/retriever/retrieval_engine.py` (line ~80), and the default is also implicitly used in `nodes.py` which calls `retrieve` with no threshold argument  
**Why it matters:** The threshold is a tunable hyperparameter. It should be in config, not buried as a function default.  
**Recommended fix:** Add `retrieval_threshold: float = float(os.getenv("RETRIEVAL_THRESHOLD", "0.5"))` to `AppConfig` and pass it through `Nodes.retrieval_node`.  
**Estimated effort:** 20 minutes.

---

### Finding 4.5 — Token count heuristic `1.3` multiplier repeated twice
**Severity:** Low  
**File:** `src/retriever/document_loader.py` (lines in `validate_chunk` and `load_and_split_documents`)  
**Why it matters:** The formula `token_count = int(word_count * 1.3)` appears once inside `validate_chunk` (for the `oversized` check) and again inside the valid-chunk metadata block. Both need to stay in sync.  
**Recommended fix:** Extract `TOKENS_PER_WORD = 1.3` as a module-level constant.  
**Estimated effort:** 10 minutes.


---

## 5. Dead Code

### Finding 5.1 — `retrieved_cases` is declared and initialized but never populated
**Severity:** High  
**Files:** `src/state.py` (field declaration), `src/services/ai_service.py`, `src/evaluation/evaluator.py`, `tests/test_graph.py` (all initialize it to `[]`)  
**Why it matters:** `ARCHITECTURE.md` section 4.1 describes a second retrieval path for `resolved_cases.json`. `GraphState` includes `retrieved_cases: List[Dict[str, Any]]`. The initial state in every call site sets it to `[]`. The retrieval node never touches it. The generation prompt does not reference it. The evaluator records `retrieved_docs` but not `retrieved_cases`. This is a designed feature that was never built — it silently under-delivers on the stated capability.  
**Recommended fix:** Either implement the resolved-cases retrieval in `retrieval_node` (load and embed `resolved_cases.json` at startup, then query it during retrieval), or remove `retrieved_cases` from `GraphState` and all initialization sites, and remove it from the architecture docs until it is planned.  
**Estimated effort:** 4–8 hours to implement fully; 30 minutes to remove cleanly.

---

### Finding 5.2 — `llm_model_path` in config is never referenced in code
**Severity:** Medium  
**File:** `src/config.py`  
**Why it matters:** `llm_model_path` (`./models/llama-3-8b-instruct.gguf`) was the original local model path for `llama-cpp-python`. The implementation pivoted to the NVIDIA API (`NVIDIABuildLLM`). No code in `src/` reads `config.llm_model_path`. The field is dead configuration and misleads contributors into thinking a local GGUF model is still supported.  
**Recommended fix:** Remove the field from `AppConfig` and from `.env.example`. If local model support is planned, add it back with a comment when implementing.  
**Estimated effort:** 10 minutes.

---

### Finding 5.3 — `src/utils/__init__.py` is an empty stub (dead module)
**Severity:** Medium  
**File:** `src/utils/__init__.py`  
**Why it matters:** The module declares itself as the home of "JSON schema validation, text processing, and parsing" but contains no code. It is imported by nothing. It is tested by nothing. See also Finding 2.1.  
**Recommended fix:** Either implement the utilities described (JSON schema validation) or delete the package until needed.  
**Estimated effort:** Delete: 5 minutes. Implement: 2–3 hours.

---

### Finding 5.4 — `top_k_cases` config field is unused
**Severity:** Low  
**File:** `src/config.py`  
**Why it matters:** `top_k_cases: int` is defined but never read anywhere in the codebase. It pairs with the dead `retrieved_cases` feature (Finding 5.1).  
**Recommended fix:** Remove with `llm_model_path` and `retrieved_cases` as part of the same cleanup.  
**Estimated effort:** Covered by Finding 5.1.

---

### Finding 5.5 — `RequestLogger` in `src/observability/request_logger.py` is only partially used
**Severity:** Low  
**File:** `src/observability/request_logger.py`, `src/observability/tracer.py`  
**Why it matters:** `RequestLogger` has six static methods (`log_start`, `log_intent`, `log_retrieval`, `log_generation`, `log_verification`, `log_completion`). All six are called from `Tracer`. However, every method only logs the `request_id` — none of the richer state (classification, chunk count, latency) is passed to `RequestLogger`. The structured intent of this class (section-level structured logs) is not fulfilled. Given that `Tracer` already holds all this data and calls `get_logger` directly, `RequestLogger` is a thin wrapper that adds no value over calling `logger.info(...)` inline.  
**Recommended fix:** Fold `RequestLogger` into `Tracer` as private methods, or enrich `RequestLogger` to accept and log the actual metrics. The current class adds a layer of indirection with no benefit.  
**Estimated effort:** 1 hour.


---

## 6. Circular Imports

**Result: No circular imports detected.**

The import graph is clean and strictly directional:

```
src/api/main.py
  └─ src/api/routes.py
       └─ src/services/ai_service.py
            └─ src/observability/tracer.py
                 ├─ src/observability/models.py
                 ├─ src/observability/execution_trace.py  → src/observability/models.py
                 ├─ src/observability/request_logger.py  → src/logger.py
                 └─ src/observability/metrics.py         → src/observability/models.py
            └─ src/config.py  (leaf)
            └─ src/logger.py  (leaf)
  └─ src/graph/nodes.py
       ├─ src/llm/base.py     (leaf)
       ├─ src/llm/prompt.py   → src/logger.py
       ├─ src/llm/parser.py   → src/llm/base.py, src/logger.py
       └─ src/retriever/retrieval_engine.py → src/retriever/vector_index.py → src/logger.py, src/config.py
  └─ src/graph/workflow.py    → src/graph/nodes.py, src/state.py
```

`src/config.py` and `src/logger.py` are leaf nodes imported by everything but importing nothing from `src/`.

### Note 6.1 — `src/llm/nvidia.py` imports `src/config.config` at module level
This is not circular but is tight coupling (see Finding 3.5). It is worth noting that any test that imports `NVIDIABuildLLM` will trigger the `config.nvidia_api_key` read, which triggers `load_dotenv()`, which is a side effect at import time.

---

## 7. Dependency Injection

### Finding 7.1 — Module-level `AIService()` singleton in routes.py is never connected to a workflow
**Severity:** High  
**File:** `src/api/routes.py` (lines 16–18)  
**Why it matters:**  
```python
_ai_service = AIService()

def get_ai_service() -> AIService:
    return _ai_service
```
`AIService.__init__` accepts an optional `workflow_app` parameter. Here it is called with no argument, leaving `self.app = None`. The `process_chat` method starts with:
```python
if not self.app:
    raise RuntimeError("Workflow application not initialized in AIService.")
```
This means **every real `/chat` call will raise a `RuntimeError` unless something calls `_ai_service.set_app(...)` before the first request**. There is no `@app.on_event("startup")` or `lifespan` context in `main.py` that performs this wiring. The test suite bypasses this by overriding the dependency entirely. In production, the API is broken out of the box.  
**Recommended fix:** Use FastAPI's `lifespan` context manager to build the full dependency tree at startup and inject the compiled graph into the service:
```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Build pipeline here
    compiled_graph = build_and_compile_graph()
    get_ai_service().set_app(compiled_graph)
    yield

app = FastAPI(lifespan=lifespan, ...)
```
**Estimated effort:** 2–3 hours (includes writing the composition root that builds all pipeline components).

---

### Finding 7.2 — `Tracer` instantiates its own dependencies internally (tight coupling)
**Severity:** Low  
**File:** `src/observability/tracer.py`  
**Why it matters:** `Tracer.__init__` creates `TraceLogger()` and `MetricsCollector()` directly. This means:
- Tests that exercise `Tracer` always hit the real filesystem (mitigated in tests via `monkeypatch` on module globals, which is fragile).
- There is no way to swap in a no-op tracer for performance-sensitive paths.  
**Recommended fix:** Accept `trace_logger` and `metrics_collector` as optional constructor arguments, defaulting to the real implementations:
```python
def __init__(self, question: str, trace_logger=None, metrics_collector=None):
    self.trace_logger = trace_logger or TraceLogger()
    self.metrics_collector = metrics_collector or MetricsCollector()
```
**Estimated effort:** 30 minutes.


---

## 8. Configuration Management

### Finding 8.1 — `AppConfig` uses plain `os.getenv()` instead of Pydantic v2 `model_validator` / `Field`
**Severity:** Medium  
**File:** `src/config.py`  
**Why it matters:** The class inherits from `pydantic.BaseModel` but initializes fields with `os.getenv()` calls as default values. This means:
1. Pydantic's type coercion (`int(os.getenv(..., "32"))`) bypasses validation — if `EMBEDDING_BATCH_SIZE=abc` the `int()` call raises a bare `ValueError` at import time, not a clean `pydantic.ValidationError`.
2. The `os.getenv` calls are evaluated when the module is first imported, not when `AppConfig()` is instantiated. This makes it impossible to override environment variables between test cases without `monkeypatch`.
3. Using `pydantic-settings` (`BaseSettings`) is the idiomatic Pydantic v2 approach for this exact use-case.  
**Recommended fix:** Migrate to `pydantic-settings`:
```python
from pydantic_settings import BaseSettings

class AppConfig(BaseSettings):
    embedding_batch_size: int = 32
    nvidia_api_key: str = ""
    # ...
    class Config:
        env_file = ".env"
```
**Estimated effort:** 1 hour.

---

### Finding 8.2 — `NVIDIA_API_KEY` has no default in `.env.example`
**Severity:** Medium  
**File:** `.env.example`  
**Why it matters:** The `.env.example` file does not contain `NVIDIA_API_KEY` or `NVIDIA_MODEL`. A developer cloning the repo who copies `.env.example` to `.env` will get a silent empty string for the API key. The only warning is a `logger.warning` at instantiation of `NVIDIABuildLLM`. The first `/chat` request will fail with an HTTP 401 from the NVIDIA API with no clear diagnostic.  
**Recommended fix:** Add `NVIDIA_API_KEY=your_key_here` and `NVIDIA_MODEL=gemma-4-31b-it` to `.env.example` with a clear comment. Consider adding startup validation that raises `ValueError` if `nvidia_api_key` is empty.  
**Estimated effort:** 10 minutes.

---

### Finding 8.3 — `EMBEDDING_MODEL_NAME` default differs between `config.py` and `.env.example`
**Severity:** Medium  
**File:** `src/config.py` vs `.env.example`  
**Why it matters:** `config.py` defaults to `"BAAI/bge-small-en-v1.5"`. `.env.example` sets `EMBEDDING_MODEL_NAME=all-MiniLM-L6-v2`. These produce vectors of different dimensions (384 vs 384, coincidentally the same for these two, but they are different models with different semantic spaces). A developer following `.env.example` will use a different model than the one all hardcoded dimension checks and the FAISS index were built for. The vector space mismatch would be silent — queries would "work" but return degraded results.  
**Recommended fix:** Align both to `BAAI/bge-small-en-v1.5`. Remove `all-MiniLM-L6-v2` from `.env.example`.  
**Estimated effort:** 5 minutes.

---

### Finding 8.4 — `MAX_RETRIES` config field is not respected by the workflow
**Severity:** Medium  
**File:** `src/config.py`, `src/graph/workflow.py`  
**Why it matters:** `AppConfig` declares `max_retries: int = 2`. `route_verification` hardcodes the check as `if state.get("retry_count", 0) < 1`, which means the effective max retry is always 1, regardless of the config value. The config field is dead.  
**Recommended fix:** Import and use `config.max_retries` in `route_verification`:
```python
from src.config import config

def route_verification(state):
    if state.get("parsed_json") is not None:
        return "end"
    if state.get("retry_count", 0) < config.max_retries:
        return "generation"
    return "end"
```
**Estimated effort:** 15 minutes.


---

## 9. Error Handling

### Finding 9.1 — Bare `except Exception` in `load_and_split_documents` swallows all errors silently
**Severity:** Medium  
**File:** `src/retriever/document_loader.py` (bottom of per-file loop)  
**Why it matters:**
```python
except Exception as e:
    logger.error(f"Error processing file {file_path.name}: {e}")
```
If a file raises `PermissionError`, `MemoryError`, or a LangChain internal exception, the loop continues silently and the file is skipped without incrementing any counter in `stats`. The caller receives a silently incomplete chunk list with no signal that anything went wrong.  
**Recommended fix:** Catch specific exceptions (`IOError`, `UnicodeDecodeError`) explicitly. For unexpected exceptions, re-raise after logging, or at minimum increment a `stats["failed_files"]` counter and return it to the caller.  
**Estimated effort:** 30 minutes.

---

### Finding 9.2 — `NVIDIABuildLLM.generate` catches only `URLError`, not `json.JSONDecodeError` or `KeyError`
**Severity:** Medium  
**File:** `src/llm/nvidia.py`  
**Why it matters:** The response parsing:
```python
return result["choices"][0]["message"]["content"]
```
will raise `KeyError` if the NVIDIA API returns an unexpected schema (e.g., rate limit error body `{"error": "..."}`) and `json.JSONDecodeError` if the response body is not valid JSON (e.g., a 502 HTML response). Both of these would propagate as unhandled exceptions up to the FastAPI global handler, losing context about the actual API error.  
**Recommended fix:**  
```python
try:
    result = json.loads(response.read().decode("utf-8"))
    return result["choices"][0]["message"]["content"]
except (json.JSONDecodeError, KeyError, IndexError) as e:
    raise RuntimeError(f"Unexpected NVIDIA API response format: {e}. Body: {result}") from e
```
**Estimated effort:** 30 minutes.

---

### Finding 9.3 — `AIService.process_chat` catches all exceptions and re-raises as `RuntimeError`, discarding original type
**Severity:** Low  
**File:** `src/services/ai_service.py`  
**Why it matters:**
```python
except Exception as e:
    ...
    raise RuntimeError(f"Workflow execution failed: {e}")
```
The `raise RuntimeError(...) from None` pattern (effectively, since `from e` is omitted) converts `ValueError`, `FileNotFoundError`, `urllib.error.URLError`, etc. into a generic `RuntimeError`. The FastAPI `ValueError` handler (which returns a 400) will never trigger for a workflow `ValueError` because it becomes a `RuntimeError` here, causing it to return a 500 instead.  
**Recommended fix:** Use `raise RuntimeError(...) from e` to preserve the exception chain, or let specific exceptions propagate naturally and handle them in the route layer.  
**Estimated effort:** 15 minutes.

---

### Finding 9.4 — Double error handling in routes: both the route and the global handler respond to the same exception
**Severity:** Low  
**File:** `src/api/routes.py`, `src/api/main.py`  
**Why it matters:** All three route handlers wrap their calls in `try/except Exception` and re-raise as `HTTPException`. `main.py` also registers a global `@app.exception_handler(Exception)`. This means that any exception caught in a route and re-raised as `HTTPException` goes through FastAPI's built-in `HTTPException` handler (correct), while any exception that escapes the route goes through the global handler. The local catch-and-re-raise is redundant — a bare `raise HTTPException(500, detail=str(e))` is cleaner and achieves the same outcome.  
**Recommended fix:** Remove the try/except from individual routes. Let the global exception handler in `main.py` handle unexpected errors. Only catch domain-specific exceptions (e.g., `FileNotFoundError` → 404) directly in routes.  
**Estimated effort:** 30 minutes.

---

### Finding 9.5 — `MetricsCollector._load_metrics` silently returns a fresh `SystemMetrics` on any load error
**Severity:** Low  
**File:** `src/observability/metrics.py`  
**Why it matters:**
```python
except Exception:
    return SystemMetrics()
```
A corrupted `system_metrics.json` will silently reset all accumulated metrics to zero on the next request. The corruption will not be logged. Operational metrics will be lost without any alert.  
**Recommended fix:** Log the error with the exception detail before returning the fresh instance, and ideally rename/backup the corrupted file rather than silently dropping it.  
**Estimated effort:** 15 minutes.


---

## 10. Logging

### Finding 10.1 — Logger propagation disabled globally; root logger configuration is ignored
**Severity:** Low  
**File:** `src/logger.py`  
**Why it matters:** `logger.propagate = False` prevents the module logger from forwarding records to the root logger. This is intentional to avoid duplicate output, but it means that any log-level configuration applied to the root logger (e.g., by a production logging config via `logging.config.dictConfig`) will be ignored for all `src/` loggers. All loggers are permanently pinned to `INFO` level and a hardcoded `stdout` handler. There is no way to change the log level, add a file handler, or switch to structured JSON logging at runtime without modifying `logger.py`.  
**Recommended fix:** Accept an optional `level` parameter. Better: replace the custom `get_logger` with `logging.getLogger(name)` and configure the root logger once in `main.py` via `logging.basicConfig` or `logging.config.dictConfig`. This is the standard Python logging pattern.  
**Estimated effort:** 1 hour.

---

### Finding 10.2 — No structured (JSON) logging for production observability
**Severity:** Low  
**File:** `src/logger.py`  
**Why it matters:** The formatter produces human-readable text (`asctime - name - levelname - message`). In a production deployment with log aggregation (CloudWatch, Datadog, ELK), structured JSON logs are the standard. The current format requires regex parsing to extract fields.  
**Recommended fix:** Add a `JSON_LOGS=true` environment variable option that switches the formatter to `python-json-logger` or a manual `json.dumps` formatter.  
**Estimated effort:** 1–2 hours.

---

### Finding 10.3 — `PromptBuilder.build` logs "Building LLM prompt..." at INFO on every request
**Severity:** Low  
**File:** `src/llm/prompt.py`  
**Why it matters:** This is a noise log. At scale it generates two INFO log lines per request (one in `PromptBuilder`, one in `ResponseParser`) that convey no actionable information. Under load, these lines will drown out meaningful logs.  
**Recommended fix:** Downgrade to `DEBUG` level.  
**Estimated effort:** 5 minutes.

---

### Finding 10.4 — `analyze_query` logs extracted keywords at INFO, leaking query content
**Severity:** Medium  
**File:** `src/retriever/retrieval_engine.py`  
**Why it matters:** `logger.info(f"Extracted keywords: {keywords}")` logs user query content to stdout at INFO level. In a support tool context, user queries may contain sensitive operational details. INFO-level logs often go to shared log aggregators.  
**Recommended fix:** Downgrade to `DEBUG` level.  
**Estimated effort:** 5 minutes.


---

## 11. Type Hints

### Finding 11.1 — `GraphState` uses `List[Any]` for `retrieved_docs` instead of a typed schema
**Severity:** Low  
**File:** `src/state.py`  
**Why it matters:** `retrieved_docs: List[Any]` is a placeholder type. In practice the list contains dicts with the shape `{"chunk_id": str, "similarity_score": float, "metadata_reference": dict}`. Without a typed `TypedDict` or `dataclass` for retrieval results, mypy cannot validate any code that accesses `doc["chunk_id"]` or `doc["similarity_score"]`. Bugs like `doc["chunk-id"]` (dash vs underscore) are invisible to static analysis.  
**Recommended fix:** Define a `RetrievalResult(TypedDict)` in `src/retriever/retrieval_engine.py` and use `List[RetrievalResult]` in `GraphState`.  
**Estimated effort:** 30 minutes.

---

### Finding 11.2 — `build_workflow` return type is untyped
**Severity:** Low  
**File:** `src/graph/workflow.py`  
**Why it matters:** `def build_workflow(nodes: Nodes)` has no return annotation. The compiled LangGraph object has a type (`CompiledStateGraph` or similar) that mypy could use to validate `.invoke()` and `.stream()` calls.  
**Recommended fix:** Add `-> CompiledStateGraph` from `langgraph.graph` as the return annotation.  
**Estimated effort:** 10 minutes.

---

### Finding 11.3 — `AIService.set_app` parameter `app` is untyped
**Severity:** Low  
**File:** `src/services/ai_service.py`  
**Why it matters:** `def set_app(self, app)` accepts anything. It should accept the compiled LangGraph type.  
**Recommended fix:** Type it as the compiled graph type from langgraph, or at minimum `Any` with a comment.  
**Estimated effort:** 10 minutes.

---

### Finding 11.4 — `batch_embed_chunks` uses `config.embedding_batch_size` as a default argument value
**Severity:** Medium  
**File:** `src/retriever/embedding_generator.py`  
**Why it matters:**  
```python
def batch_embed_chunks(chunks, model, batch_size: int = config.embedding_batch_size):
```
Default argument values in Python are evaluated **once at function definition time** (module import time). If `config` is later reconfigured or the environment changes, the default does not update. This is a Python gotcha that is particularly problematic for tests that attempt to change config between calls.  
**Recommended fix:** Use `None` as the default and resolve inside the function body:
```python
def batch_embed_chunks(chunks, model, batch_size: int | None = None):
    if batch_size is None:
        batch_size = config.embedding_batch_size
```
**Estimated effort:** 10 minutes.


---

## 12. Pydantic Models

### Finding 12.1 — `AppConfig` inherits `BaseModel` but should use `BaseSettings`
**Severity:** Medium  
**File:** `src/config.py`  
**Why it matters:** See Finding 8.1 in detail. `pydantic.BaseModel` is for data validation, not environment-variable configuration. `pydantic-settings.BaseSettings` provides automatic `.env` file loading, env-var precedence, and proper type coercion with `ValidationError` — making `load_dotenv()` and all the `int(os.getenv(...))` calls unnecessary.  
**Recommended fix:** Use `pydantic-settings`. Add `pydantic-settings>=2.0` to `requirements.txt`.  
**Estimated effort:** 1 hour (includes findings 8.1 and 8.2).

---

### Finding 12.2 — `ChatResponse.citations` uses `List[Citation]` but the LLM output uses a different field name
**Severity:** Medium  
**File:** `src/api/schemas.py`, `src/llm/prompt.py`, `src/graph/nodes.py`  
**Why it matters:** The `PromptBuilder` instructs the LLM to produce JSON with key `"citations"` and the API schema has `citations: List[Citation]`. However, the assignment's `output_schema.json` uses `"sources"` as the array name, and some code paths (e.g., `test_api.py` MockApp) set `"citations"` on the dict while `verification_node` also reads `parsed.get("citations", [])`. The field name is consistent *within the codebase* but inconsistent *with the assignment spec*. Any external tool consuming the API spec (OpenAPI) will see `citations`, but the assignment spec would expect `sources`.  
**Recommended fix:** Decide on a canonical name. If the assignment spec must be respected, rename `Citation` → `Source` and the field `citations` → `sources` throughout, and update the prompt template.  
**Estimated effort:** 30 minutes.

---

### Finding 12.3 — `ExecutionTrace.timestamp` uses `datetime.utcnow()` which is deprecated in Python 3.12
**Severity:** Low  
**File:** `src/observability/models.py`  
**Why it matters:** `datetime.utcnow()` was deprecated in Python 3.12 in favour of `datetime.now(timezone.utc)`. With Python 3.12+ environments, this will generate deprecation warnings in every request's trace.  
**Recommended fix:**
```python
from datetime import datetime, timezone
timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
```
**Estimated effort:** 5 minutes.

---

### Finding 12.4 — `ChatRequest` has no minimum length validator on `question`
**Severity:** Low  
**File:** `src/api/schemas.py`  
**Why it matters:** A request with `{"question": ""}` will pass schema validation and flow through the entire LangGraph pipeline. The intent node will attempt to classify an empty string; the LLM call to NVIDIA will be billed for a trivial query; the result will be garbage.  
**Recommended fix:**
```python
question: str = Field(..., min_length=3, max_length=2000, description="The user's question.")
```
**Estimated effort:** 10 minutes.


---

## 13. LangGraph Workflow

### Finding 13.1 — `MAX_RETRIES` config is ignored; retry limit is hardcoded to 1
**Severity:** Medium  
**File:** `src/graph/workflow.py`  
**Why it matters:** See Finding 8.4. The effective retry logic is `retry_count < 1`, meaning only one retry ever occurs. `config.max_retries` defaults to 2 and is documented in `.env.example` as configurable, but the workflow ignores it entirely.

---

### Finding 13.2 — Non-`answerable` routes set `parsed_json` in `intent_node` but the response extraction in `AIService` does not handle all classification types uniformly
**Severity:** Medium  
**File:** `src/graph/nodes.py`, `src/services/ai_service.py`  
**Why it matters:** For `clarification`, `out_of_scope`, and `escalation`, `intent_node` sets `parsed_json` directly with a static response. `AIService.process_chat` extracts the response as `parsed.get("answer", "I encountered an error...")`. This works, but the `requires_human` field is only set to `True` for `escalation`. More importantly, the `confidence` field is absent from the static `parsed_json` dicts set in `intent_node` — so `ChatResponse` will always serialize `confidence=1.0` for non-answerable routes via the schema default, which is misleading (a clarification request is not a 1.0-confidence answer).  
**Recommended fix:** Add `"confidence": 0.0` to the static fallback dicts in `intent_node`, or add explicit confidence logic in `AIService`.  
**Estimated effort:** 15 minutes.

---

### Finding 13.3 — The graph workflow is rebuilt on every test invocation (no startup cost awareness)
**Severity:** Low  
**File:** `tests/test_graph.py`  
**Why it matters:** `build_workflow(nodes)` compiles the LangGraph state machine. In tests this is called once per test function, which is fine for unit tests. In production, however, there is no code that pre-builds and caches the compiled workflow — `AIService.set_app` must be called externally. Since no startup hook does this (Finding 7.1), the workflow would be built zero times in production.  
**Recommended fix:** Address via Finding 7.1.

---

### Finding 13.4 — `route_intent` considers `escalation` as non-answerable (skips retrieval)
**Severity:** Medium  
**File:** `src/graph/workflow.py`  
**Why it matters:** `ARCHITECTURE.md` section 3.3 states: "`Triage` routes to `Retrieve` (if `answerable` or `escalation`)". The implementation routes `escalation` directly to END with a static message, bypassing retrieval entirely. Escalation cases in the architecture were supposed to be retrieved with context so the agent can include relevant diagnostic information in the escalation message. The current implementation returns a hardcoded string with no KB grounding.  
**Recommended fix:** Either update the architecture doc to match the implementation, or modify `route_intent` to return `"retrieval"` for `"escalation"` as well, and update the generation prompt to produce an escalation-appropriate response that includes retrieved context.  
**Estimated effort:** 1–2 hours to implement correctly; 5 minutes to document the divergence.


---

## 14. Retrieval Pipeline

### Finding 14.1 — `RetrievalEngine.analyze_query` result is discarded
**Severity:** Medium  
**File:** `src/retriever/retrieval_engine.py`, `retrieve` method  
**Why it matters:**  
```python
self.analyze_query(query)       # returns keywords — result ignored
rewritten_query = self.rewrite_query(query)
```
`analyze_query` extracts keywords and logs them, but the returned keyword list is never used for anything (e.g., boosting, filtering, or hybrid search). The function exists, the keywords are extracted, and then discarded. This is dead computation on every request.  
**Recommended fix:** Either use the keywords (e.g., as a BM25 pre-filter or in the context builder) or remove the `analyze_query` call from `retrieve`. Do not call and discard a non-trivial function silently.  
**Estimated effort:** 30 minutes to remove; 4–8 hours to wire into a hybrid BM25+vector approach.

---

### Finding 14.2 — `ABBREVIATION_MAP` is case-sensitive but input query may not be lowercased
**Severity:** Low  
**File:** `src/retriever/retrieval_engine.py`, `rewrite_query` method  
**Why it matters:**  
```python
clean_word = re.sub(r'[^\w\s]', '', word.lower())
if clean_word in ABBREVIATION_MAP:
```
`clean_word` is lowercased, and the map keys are lowercase — so the lookup is correct. However, the **replacement** uses the original `word` casing to reconstruct the suffix:
```python
suffix = word[len(clean_word):] if word.lower().startswith(clean_word) else ""
rewritten.append(ABBREVIATION_MAP[clean_word] + suffix)
```
If `word` is `"Admin?"`, `clean_word` is `"admin"`, `suffix` is `"?"`, and the output is `"administrator?"` — correct. However, if `word` is `"ADMIN"`, `clean_word` is `"admin"` (4 chars), `word.lower().startswith("admin")` is `True`, `suffix` is `word[5:]` which is `""` (since `"ADMIN"` has 5 chars), and the output is `"administrator"` — also correct. The logic is subtly fragile but works for the current cases. Worth documenting.  
**Recommended fix:** Add a comment explaining the suffix logic and add a test case with mixed case input.  
**Estimated effort:** 15 minutes.

---

### Finding 14.3 — `text_lookup` in `RetrievalEngine` only indexes chunks with a `chunk_id` in metadata
**Severity:** Low  
**File:** `src/retriever/retrieval_engine.py`  
**Why it matters:**  
```python
cid = c.get("metadata", {}).get("chunk_id")
if cid:
    self.text_lookup[cid] = c.get("page_content", "")
```
If any chunk lacks a `chunk_id` (e.g., a manually crafted chunk, or a future data source), it is silently excluded from the lookup. `build_context` handles the miss with `"[TEXT NOT FOUND]"`, but there is no warning at construction time.  
**Recommended fix:** Log a warning when a chunk without a `chunk_id` is encountered during `RetrievalEngine.__init__`.  
**Estimated effort:** 10 minutes.


---

## 15. FAISS Integration

### Finding 15.1 — `VectorIndex.build` re-normalizes vectors that may already be normalized
**Severity:** Low  
**File:** `src/retriever/vector_index.py`  
**Why it matters:** `embedding_generator.py` initializes the `HuggingFaceEmbeddings` with `encode_kwargs={'normalize_embeddings': True}`, so the stored vectors in `embeddings.npy` are already L2-normalized. `VectorIndex.build` then normalizes them again. Double-normalization of unit vectors is a no-op (the result is still a unit vector), but it wastes CPU on every startup and indicates the two modules have implicit coupling that is not documented or tested.  
**Recommended fix:** Document the normalization expectation in both modules. Consider adding an `already_normalized: bool = False` parameter to `VectorIndex.build`.  
**Estimated effort:** 20 minutes.

---

### Finding 15.2 — FAISS index and metadata file paths are not in `AppConfig`
**Severity:** Low  
**File:** `src/retriever/vector_index.py`  
**Why it matters:** The paths to the FAISS index (`faiss.index`) and its metadata (`faiss_metadata.json`) are not defined anywhere in config. They are passed as arguments to `build`, `save`, and `load`. The composition root (which doesn't yet exist — see Finding 7.1) will need to define these paths. Without them in config, different callers could use different paths.  
**Recommended fix:** Add `faiss_index_path` and `faiss_metadata_path` to `AppConfig` pointing to `STORAGE_DIR / "faiss.index"` and `STORAGE_DIR / "faiss_metadata.json"`.  
**Estimated effort:** 20 minutes.

---

### Finding 15.3 — No thread-safety on `VectorIndex.search`
**Severity:** Low  
**File:** `src/retriever/vector_index.py`  
**Why it matters:** FastAPI with `uvicorn` runs in an async event loop. The `process_chat` path calls synchronous FAISS `search` from an async route handler. `faiss-cpu` is not GIL-free; concurrent reads on the same FAISS index from multiple threads are safe (IndexFlatIP is read-only after build), but this is not documented. If the index were ever mutable (e.g., incremental updates), this would be a data race.  
**Recommended fix:** Add a comment documenting that the current `IndexFlatIP` is read-only after construction and is safe for concurrent reads. If incremental updates are planned, introduce a `threading.RLock`.  
**Estimated effort:** 10 minutes.

---

## 16. Embedding Pipeline

### Finding 16.1 — `run_embedding_pipeline` is never called from any application entry point
**Severity:** High  
**File:** `src/retriever/embedding_generator.py`  
**Why it matters:** The pipeline must be run before the application can serve any chat requests — but there is no documented or wired entry point. No `Makefile`, no CLI script, no management command, no startup check. A developer cloning the repo has no clear way to initialize the system. The tests mock everything so they pass without the pipeline having been run.  
**Recommended fix:** Create a `scripts/initialize.py` (or add CLI commands via `typer`) that runs the full pipeline sequence: `load_and_split_documents → run_embedding_pipeline → VectorIndex.build → VectorIndex.save`. Document this in `README.md` as a setup prerequisite.  
**Estimated effort:** 2–3 hours (includes CLI setup and README update).

---

### Finding 16.2 — `batch_embed_chunks` produces a text progress bar via `logger.info` on every batch
**Severity:** Low  
**File:** `src/retriever/embedding_generator.py`  
**Why it matters:** Using `logger.info` to emit a progress bar (a string like `[=====     ] 32/128`) pollutes structured logs. In any log aggregation system, these lines are noise and inflate storage. The progress bar is also not rendered as an actual bar — it is a static string printed at each batch.  
**Recommended fix:** Downgrade to `DEBUG`. If a progress bar is needed for interactive CLI use, use `tqdm` or `rich.progress` that writes to stderr, not a logger.  
**Estimated effort:** 15 minutes.


---

## 17. FastAPI Routes

### Finding 17.1 — No CORS middleware configured
**Severity:** Medium  
**File:** `src/api/main.py`  
**Why it matters:** The frontend (Next.js on port 3000) calls the backend (uvicorn on port 8000). Without `CORSMiddleware`, all browser requests will be blocked by CORS policy. The current frontend workaround uses a Next.js API proxy route (`/api/chat`), but if any other client (mobile app, Postman web agent, another service) calls the API directly from a browser origin, it will fail.  
**Recommended fix:**  
```python
from fastapi.middleware.cors import CORSMiddleware
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:3000"],
                   allow_methods=["*"], allow_headers=["*"])
```
For production, load allowed origins from `AppConfig`.  
**Estimated effort:** 20 minutes.

---

### Finding 17.2 — Routes have no API prefix versioning
**Severity:** Low  
**File:** `src/api/main.py`, `src/api/routes.py`  
**Why it matters:** All routes are registered at root level (`/health`, `/chat`, `/evaluation`, `/metrics`). There is no `/api/v1/` prefix. Adding a breaking change later requires either renaming all routes (breaking clients) or mounting a second router.  
**Recommended fix:** `app.include_router(router, prefix="/api/v1")`.  
**Estimated effort:** 15 minutes (plus updating any clients or tests that use bare paths).

---

### Finding 17.3 — `GET /evaluation` and `GET /metrics` read from disk on every call with no caching
**Severity:** Low  
**File:** `src/services/ai_service.py`  
**Why it matters:** Both endpoints open and `json.load` the full evaluation report on every call. The evaluation report is a static file that only changes when `evaluator.generate_report()` is explicitly run. Under any moderate load this is unnecessary I/O.  
**Recommended fix:** Cache the report in `AIService` after the first load with a simple `self._cached_report` attribute, or add an HTTP `Cache-Control: max-age=3600` header to the response.  
**Estimated effort:** 30 minutes.

---

### Finding 17.4 — `/chat` route is synchronous inside an async handler
**Severity:** Low  
**File:** `src/api/routes.py`  
**Why it matters:** The route handler is declared `async def chat(...)` but `service.process_chat(...)` is a synchronous, CPU/IO-blocking function (it calls FAISS, LangGraph, and the NVIDIA API synchronously). Calling blocking code from an async route handler blocks the entire event loop for the duration of the LLM call (which can be several seconds).  
**Recommended fix:** Either convert `process_chat` to `async`, use `asyncio.to_thread(service.process_chat, request.question)` to run it in a thread pool, or configure uvicorn with multiple workers so one blocked worker does not stall others.  
**Estimated effort:** 1–2 hours (full async conversion is the right path but requires propagating `async` through `AIService` and the LLM layer).


---

## 18. Test Coverage

### Finding 18.1 — No test for the production startup path (AIService with a real compiled graph)
**Severity:** High  
**Why it matters:** `test_api.py` overrides the `get_ai_service` dependency with a `MockApp`. No test exercises the real `AIService(workflow_app=real_compiled_graph)` path. The production startup bug (Finding 7.1) is therefore invisible to the test suite.  
**Recommended fix:** Add an integration test (guarded by `pytest.mark.integration`) that builds the real workflow, injects it into `AIService`, and calls `process_chat`.  
**Estimated effort:** 2–3 hours (includes setting up a real FAISS index fixture).

---

### Finding 18.2 — Test fixtures redefine mock infrastructure instead of using a shared `conftest.py`
**Severity:** Low  
**Why it matters:** `MockApp`, `MockLLM`, `MockVectorIndex`, and `MockEmbeddings` are each defined in the test file that uses them. `MockApp` is defined twice (in `test_api.py` and `test_evaluation.py`) with slightly different behavior. This is a DRY violation in the test suite.  
**Recommended fix:** Create `tests/conftest.py` with shared pytest fixtures for `MockApp`, `MockLLM`, `MockVectorIndex`, and `MockEmbeddings`. Each test file can then parameterize these.  
**Estimated effort:** 1 hour.

---

### Finding 18.3 — `test_document_loader.py` writes to `BASE_DIR / storage` during test run
**Severity:** Medium  
**Why it matters:** `test_load_and_split_documents` asserts that `processed_chunks.json` and `chunk_statistics.json` exist at `BASE_DIR / "storage"` — the real application storage directory. This means running the test suite modifies the real data directory, can corrupt a running environment's data, and the test is not isolated.  
**Recommended fix:** Either mock `STORAGE_DIR` via `monkeypatch` (as done correctly in `test_observability.py`) or pass the storage path as a parameter to `load_and_split_documents`.  
**Estimated effort:** 30 minutes.

---

### Finding 18.4 — No test for the full `/chat` → NVIDIA API path
**Severity:** Low  
**Why it matters:** `NVIDIABuildLLM` is never tested. The `generate` method's error handling (Finding 9.2), the URL construction, and the timeout behavior are completely untested.  
**Recommended fix:** Add `tests/test_nvidia_llm.py` that uses `unittest.mock.patch` on `urllib.request.urlopen` to test the success path, the `URLError` path, and the malformed-response path.  
**Estimated effort:** 1 hour.

---

## 19. Dependencies (`requirements.txt`)

### Finding 19.1 — LangChain and LangGraph versions are severely outdated
**Severity:** High  
**Why it matters:**
| Package | Pinned | Current (Aug 2026) |
|---|---|---|
| `langchain` | 0.1.20 | 0.3.x |
| `langchain-community` | 0.0.38 | 0.3.x |
| `langgraph` | 0.0.60 | 0.2.x+ |
| `langchain-huggingface` | 0.0.3 | 0.1.x |

The 0.0.x versions of LangGraph have materially different `StateGraph` APIs, streaming behavior, and `END` constant locations from the 0.2.x series. The codebase uses `from langgraph.graph import StateGraph, END` which exists in both, but many APIs changed between these versions. Running a `pip install -r requirements.txt` will install versions that are incompatible with current security patches.  
**Recommended fix:** Upgrade to the latest stable versions, run the full test suite, and fix any API changes. Pin to a minor version range (e.g., `langgraph>=0.2,<0.3`) rather than an exact patch version.  
**Estimated effort:** 2–4 hours (dependency resolution and test fix-up).

---

### Finding 19.2 — `llama-cpp-python` is in requirements but the feature is dead code
**Severity:** Low  
**Why it matters:** `llama-cpp-python==0.2.77` is a heavy C++ extension (~200MB+ with GPU support). The local GGUF model path (`llm_model_path`) is dead config (Finding 5.2). Nothing in `src/` imports or uses `llama_cpp`. This package causes significant install time and is unnecessary.  
**Recommended fix:** Remove `llama-cpp-python` from `requirements.txt`. If local model support is planned, add it back with a comment.  
**Estimated effort:** 5 minutes.

---

### Finding 19.3 — `jsonschema` is in requirements but is never imported
**Severity:** Low  
**Why it matters:** `jsonschema==4.22.0` was listed (presumably for the `output_schema.json` validation that was never implemented — see Finding 2.1). Nothing imports it.  
**Recommended fix:** Remove for now. Re-add when `src/utils/schema_validator.py` is implemented.  
**Estimated effort:** 5 minutes.

---

### Finding 19.4 — `pydantic-settings` is missing from requirements
**Severity:** Medium  
**Why it matters:** Finding 12.1 and 8.1 recommend migrating to `pydantic-settings`. It is not in `requirements.txt`. It is a separate package from `pydantic` as of Pydantic v2.  
**Recommended fix:** Add `pydantic-settings>=2.0` when implementing the config migration.  
**Estimated effort:** Covered by Finding 8.1.


---

## 20. Issue Summary Table

| ID | File(s) | Category | Severity | Short Description |
|---|---|---|---|---|
| 7.1 | `routes.py`, `main.py` | Dependency Injection | **High** | `AIService` is never wired to the compiled graph — all `/chat` calls fail in production |
| 5.1 | `state.py`, `nodes.py` | Dead Code | **High** | `retrieved_cases` declared in state but never populated — silent feature gap |
| 16.1 | `embedding_generator.py` | Architecture | **High** | No entry point to run the embedding pipeline — setup is undocumented |
| 19.1 | `requirements.txt` | Dependencies | **High** | LangChain/LangGraph pinned to severely outdated 0.0.x/0.1.x versions |
| 18.1 | `tests/` | Tests | **High** | No integration test covers the real startup + workflow path |
| 8.4 | `config.py`, `workflow.py` | Configuration | **Medium** | `MAX_RETRIES` config field is silently ignored; hardcoded to 1 |
| 8.3 | `config.py`, `.env.example` | Configuration | **Medium** | Default embedding model name differs between config and env example |
| 8.2 | `.env.example` | Configuration | **Medium** | `NVIDIA_API_KEY` missing from `.env.example` |
| 8.1 | `config.py` | Configuration | **Medium** | `AppConfig` uses `BaseModel` + `os.getenv` instead of `pydantic-settings` |
| 9.1 | `document_loader.py` | Error Handling | **Medium** | Bare `except Exception` silently drops failed documents with no counter |
| 9.2 | `llm/nvidia.py` | Error Handling | **Medium** | Missing `KeyError`/`json.JSONDecodeError` handling on NVIDIA response parsing |
| 9.3 | `ai_service.py` | Error Handling | **Medium** | All exceptions converted to `RuntimeError`, breaking FastAPI's ValueError → 400 path |
| 3.1 | `document_loader.py` | SOLID / SRP | **Medium** | `load_and_split_documents` has 6 responsibilities; untestable without side-effects |
| 4.1 | multiple | DRY | **Medium** | Magic constant `384` for embedding dimension repeated in 4+ places |
| 4.2 | multiple | DRY | **Medium** | Initial graph state dict copy-pasted in 3 files |
| 2.1 | `src/utils/` | Architecture | **Medium** | `jsonschema` validation against `output_schema.json` planned but never implemented |
| 5.2 | `config.py` | Dead Code | **Medium** | `llm_model_path` config field is unused — local model support was abandoned |
| 5.3 | `src/utils/__init__.py` | Dead Code | **Medium** | Empty utility module — stub never implemented |
| 12.1 | `config.py` | Pydantic | **Medium** | `AppConfig` should use `pydantic-settings.BaseSettings` |
| 12.2 | `schemas.py` | Pydantic | **Medium** | API uses `citations` field; assignment spec uses `sources` — mismatch |
| 13.2 | `nodes.py`, `ai_service.py` | LangGraph | **Medium** | Non-answerable routes return `confidence=1.0` (schema default), misleading clients |
| 13.4 | `workflow.py` | LangGraph | **Medium** | `escalation` bypasses retrieval — contradicts architecture doc |
| 17.1 | `main.py` | FastAPI | **Medium** | No CORS middleware — browser clients blocked when calling API directly |
| 18.3 | `test_document_loader.py` | Tests | **Medium** | Test writes to real storage directory, not isolated |
| 19.4 | `requirements.txt` | Dependencies | **Medium** | `pydantic-settings` missing from requirements |
| 11.4 | `embedding_generator.py` | Type Hints | **Medium** | Mutable default from `config` in function signature — evaluated once at import |
| 10.4 | `retrieval_engine.py` | Logging | **Medium** | User query keywords logged at INFO level — potential data leakage |
| 3.5 | `llm/nvidia.py` | SOLID / DIP | **Low** | `NVIDIABuildLLM` reads from global `config` directly instead of via constructor |
| 4.3 | multiple | DRY | **Low** | `STORAGE_DIR` path repeated in 3 modules |
| 4.4 | `retrieval_engine.py` | DRY | **Low** | Similarity threshold `0.5` hardcoded; should be in config |
| 4.5 | `document_loader.py` | DRY | **Low** | Token multiplier `1.3` repeated twice in same file |
| 5.4 | `config.py` | Dead Code | **Low** | `top_k_cases` config field is unused |
| 5.5 | `request_logger.py` | Dead Code | **Low** | `RequestLogger` adds no value over direct logger calls — thin wrapper |
| 7.2 | `tracer.py` | DI | **Low** | `Tracer` creates its own `TraceLogger` and `MetricsCollector` — not injectable |
| 9.4 | `routes.py` | Error Handling | **Low** | Redundant try/except in routes — global handler already covers these |
| 9.5 | `metrics.py` | Error Handling | **Low** | Silent metrics reset on corrupt JSON — no warning logged |
| 10.1 | `logger.py` | Logging | **Low** | `propagate=False` prevents runtime log-level reconfiguration |
| 10.2 | `logger.py` | Logging | **Low** | No structured (JSON) logging option for production |
| 10.3 | `llm/prompt.py` | Logging | **Low** | "Building LLM prompt" logged at INFO — noise at scale |
| 11.1 | `state.py` | Type Hints | **Low** | `retrieved_docs: List[Any]` — no typed `RetrievalResult` TypedDict |
| 11.2 | `workflow.py` | Type Hints | **Low** | `build_workflow` missing return type annotation |
| 11.3 | `ai_service.py` | Type Hints | **Low** | `AIService.set_app` parameter `app` is untyped |
| 12.3 | `observability/models.py` | Pydantic | **Low** | `datetime.utcnow()` deprecated in Python 3.12+ |
| 12.4 | `schemas.py` | Pydantic | **Low** | `ChatRequest.question` has no `min_length` validator |
| 13.3 | `test_graph.py` | LangGraph | **Low** | Graph rebuilt per test; no startup cost concern in tests but reveals missing prod wiring |
| 14.1 | `retrieval_engine.py` | Retrieval | **Medium** | `analyze_query` result is discarded — dead computation on every request |
| 14.2 | `retrieval_engine.py` | Retrieval | **Low** | Abbreviation rewrite suffix logic is fragile — needs test and comment |
| 14.3 | `retrieval_engine.py` | Retrieval | **Low** | Chunks missing `chunk_id` silently excluded from lookup with no warning |
| 15.1 | `vector_index.py` | FAISS | **Low** | Double L2 normalization — vectors already normalized by embedding model |
| 15.2 | `vector_index.py` | FAISS | **Low** | FAISS file paths not in `AppConfig` |
| 15.3 | `vector_index.py` | FAISS | **Low** | No thread-safety comment on `search` — safe today but undocumented |
| 16.2 | `embedding_generator.py` | Embedding | **Low** | Progress bar logged at INFO — pollutes structured logs |
| 17.2 | `routes.py` | FastAPI | **Low** | No API version prefix (`/api/v1/`) |
| 17.3 | `ai_service.py` | FastAPI | **Low** | Evaluation report re-read from disk on every request — no caching |
| 17.4 | `routes.py` | FastAPI | **Low** | Synchronous blocking code in async route handler blocks event loop |
| 18.2 | `tests/` | Tests | **Low** | Mock classes redefined in each test file — no shared `conftest.py` |
| 18.4 | `tests/` | Tests | **Low** | `NVIDIABuildLLM` never tested |
| 19.2 | `requirements.txt` | Dependencies | **Low** | `llama-cpp-python` is dead dependency — heavy package, nothing uses it |
| 19.3 | `requirements.txt` | Dependencies | **Low** | `jsonschema` in requirements but never imported |
| 2.2 | root | Structure | **Low** | Scaffold scripts at project root not excluded from pytest/gitignore |
| 2.3 | root | Structure | **Low** | No `pyproject.toml` — missing pytest, mypy, ruff config |
| 3.2 | `embedding_generator.py` | SOLID / SRP | **Low** | `run_embedding_pipeline` is a side-effecting procedure in a library module |
| 3.3 | `nodes.py` | SOLID / OCP | **Low** | Retry feedback string hardcoded in node instead of in `PromptBuilder` |
| 3.4 | `llm/base.py` | SOLID | ✅ No Issue | `BaseLLM` interface is clean |
| 6.0 | all | Circular Imports | ✅ No Issue | No circular imports detected |

---

*Total findings: 57 (5 High, 22 Medium, 28 Low, 2 No Issue)*

*No code was modified during this audit. All findings require approval before any remediation begins.*
