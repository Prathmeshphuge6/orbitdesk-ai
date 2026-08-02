# Implementation Plan

## Phase 1: Environment & Setup
1. **Repository Setup**: Initialize Git repo and virtual environment (`Python 3.11`).
2. **Dependencies**: `langgraph`, `langchain-huggingface`, `faiss-cpu`, `pydantic`, `jsonschema`, `llama-cpp-python` (or `ollama`).
3. **Data Loading**: Move the provided `knowledge_base/`, `resolved_cases.json`, and `sample_questions.json` into a `data/` directory. 

## Phase 2: Ingestion & Retrieval
1. **Document Parsing**: Read markdown documents. Extract `document_id` and `tags` from the YAML frontmatter.
2. **Chunking**: Use `MarkdownHeaderTextSplitter` to chunk documents by headers, maintaining context.
3. **Embeddings**: Instantiate local HuggingFace embeddings (`all-MiniLM-L6-v2`).
4. **Vector Store**: Create two FAISS indices (one for KBs, one for resolved cases).

## Phase 3: LangGraph Setup
1. **State Definition**: Implement the `GraphState` TypedDict.
2. **Triage Node**: Uses the LLM to classify user intent (Answerable, Clarification, Escalation, Out of Scope).
3. **Retrieve Node**: Queries FAISS. Identifies `superseded` cases and injects warning context.
4. **Generate Node**: Generates the response. Uses few-shot prompt combining schema, instructions, KBs, and cases.
5. **Verify Node**: 
   - Parse LLM output.
   - Run `jsonschema.validate` against `output_schema.json`.
   - Check if citations in `sources` exist in retrieved metadata.

## Phase 4: Main Loop & Edge Cases
1. **Routing**: Connect Triage -> Retrieve/Format, Retrieve -> Generate -> Verify -> Output/Retry.
2. **Retries**: If Verify fails, inject error list into the state and loop back to Generate (max 2 retries). After max retries, emit `safe_failure`.

## Phase 5: Evaluation & Submission
1. **Testing**: Create an automated test script that loops through the 5 queries in `sample_questions.json` and evaluates the Graph routing behavior.
2. **Documentation**: Update `README.md` to disclose AI assistant usage, hardware requirements, model revisions, and instructions to run offline.
3. **Recording**: Create the required 4-7 minute video demonstrating node responsibilities, local model loading, 3 live runs (answerable + out-of-scope), logs, verification paths, and design tradeoffs.
