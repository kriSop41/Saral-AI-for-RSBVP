# SARAL AI exhibition demo

## Short demo flow

1. Introduce the problem: long school and public documents can be difficult to read or understand.
2. Open the dashboard and select a prepared, non-private English PDF. Show that its pages appear beside the original.
3. Select a clear scan or image, choose the language printed in it, and compare the recognized text with the source.
4. If the OpenAI key is configured and network access is available, explain the data sharing note and ask before pressing **Make a summary**. Show the result as a generated summary, not a replacement for the source.
5. Close by describing the current limits: Hindi OCR may be inaccurate, and text should be checked against the original.

## Before the exhibition

- Start the backend and frontend using the README instructions; check `/api/health`.
- Test with the exact demo PDF and image on the computer that will be used.
- If demonstrating summaries, add a valid OpenAI API key to the local backend `.env`, check network access, and account for possible API charges. Do not display or share the key.
- Use only sample documents that contain no personal or confidential information.
- Keep a local copy of the sample files and a screenshot of a successful result in case Wi-Fi or OCR model downloads are unavailable.

## What the prototype does

It reads text from PDFs, images, and scans, displays results page by page, and can request an optional English or Hindi summary from OpenAI. It does not save uploaded files. OCR quality depends on print clarity, layout, and language; the summary may also be wrong, so compare both with the source.
