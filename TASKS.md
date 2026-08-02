# Project Tasks

- `[ ]` Setup Python 3.11 virtual environment and `requirements.txt`.
- `[ ]` Copy provided `knowledge_base/`, `resolved_cases.json`, and `sample_questions.json` into project folder.
- `[ ]` Write ingestion script to chunk Markdown KBs by headers and embed into FAISS.
- `[ ]` Embed `resolved_cases.json` into a separate FAISS index.
- `[ ]` Initialize local LLM wrapper (e.g. `llama-cpp-python` with a small GGUF model).
- `[ ]` Define LangGraph `GraphState` TypedDict.
- `[ ]` Implement `Triage` node to classify query intent.
- `[ ]` Implement `Retrieve` node to fetch KB chunks and relevant cases (tagging superseded ones).
- `[ ]` Implement `Generate` node with strict system prompts targeting `output_schema.json`.
- `[ ]` Implement `Verify` node to validate JSON output and citations.
- `[ ]` Wire nodes in LangGraph with conditional retry logic.
- `[ ]` Create automated test runner for the 5 sample questions.
- `[ ]` Write `README.md` containing model names, hardware requirements, and AI disclosures.
- `[ ]` Record 4-7 minute video walkthrough.
- `[ ]` Submit Google Form with repo link, graph diagram, and video link.
