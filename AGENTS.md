# Agent Model Information

This document outlines the correct models to be used for AI generation in this project.

## Gemini Models

- **Primary Model:** `gemini-2.5-flash`
  - This is a multi-modal model capable of processing both text and images in a single request.
  - It should be used for all generation tasks in this application to ensure stability and simplify the code.

### Usage Pattern

The standard pattern in this application is to construct a single request containing a text prompt and all relevant images (both user-uploaded and gold standard) and send it to the `gemini-2.5-flash` model.
