# API Reference

The FastAPI backend exposes the following primary endpoints.

## `GET /health`
Returns the status of the API.

**Response**
```json
{
  "status": "ok",
  "version": "1.0.0"
}
```

## `POST /chat`
Submits a user query to the AI pipeline.

**Request**
```json
{
  "question": "How do I reset my password?"
}
```

**Response**
```json
{
  "answer": "To reset your password, visit the settings page...",
  "citations": [
    {
      "source_id": "doc_123",
      "passage": "Password reset instructions: ..."
    }
  ],
  "confidence": 0.95,
  "intent": "account_management",
  "requires_human": false
}
```

## `GET /evaluation`
Returns the comprehensive evaluation report for the RAG pipeline.

**Response**
```json
{
  "metrics": {
    "retrieval_success_rate": 95.0,
    "citation_accuracy": 92.5,
    "json_validity": 100.0,
    "average_latency": 1200,
    "retry_count": 0,
    "escalation_rate": 2.5,
    "questions_processed": 1042
  },
  "results": [...]
}
```

## `GET /metrics`
Returns only the high-level metrics without the detailed results payload.

**Response**
```json
{
  "metrics": {
    "retrieval_success_rate": 95.0,
    "citation_accuracy": 92.5,
    "json_validity": 100.0,
    "average_latency": 1200,
    "retry_count": 0,
    "escalation_rate": 2.5,
    "questions_processed": 1042
  }
}
```
