"""ReadWell document extraction service.

Run with: uvicorn app:app --host 127.0.0.1 --port 8787
Install requirements.txt first. Keep this service private behind an authenticated
application gateway; do not expose raw file processing directly to the internet.
"""
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pathlib import Path
import csv, io, json
app = FastAPI(title="ReadWell Document Services", version="0.1.0")
app.add_middleware(CORSMiddleware, allow_origins=[], allow_methods=["POST"], allow_headers=["Authorization","Content-Type"])
MAX_BYTES = 12 * 1024 * 1024
TEXT_TYPES = {".txt", ".md", ".csv", ".json", ".ipynb"}
ALLOWED = TEXT_TYPES | {".pdf", ".docx", ".xlsx", ".xls"}
def extract_text(name: str, raw: bytes) -> tuple[str, str]:
    ext = Path(name).suffix.lower()
    if ext not in ALLOWED: raise ValueError("Unsupported file format")
    if ext in {".txt", ".md"}: return raw.decode("utf-8", errors="replace"), "text"
    if ext == ".json":
        return json.dumps(json.loads(raw), ensure_ascii=False, indent=2)[:100000], "json"
    if ext == ".ipynb":
        nb = json.loads(raw)
        chunks = []
        for cell in nb.get("cells", []):
            source = "".join(cell.get("source", []))
            if source: chunks.append(f"[{cell.get('cell_type','cell').upper()}]\n{source}")
            for out in cell.get("outputs", []):
                text = out.get("text")
                if text: chunks.append("".join(text))
        return "\n\n".join(chunks)[:100000], "notebook"
    if ext == ".csv":
        rows = list(csv.reader(io.StringIO(raw.decode("utf-8-sig", errors="replace"))))
        return "\n".join(" | ".join(row) for row in rows[:500]), "spreadsheet"
    if ext == ".pdf":
        from pypdf import PdfReader
        reader = PdfReader(io.BytesIO(raw))
        return "\n\n".join(page.extract_text() or "" for page in reader.pages[:100])[:100000], "pdf"
    if ext == ".docx":
        from docx import Document
        doc = Document(io.BytesIO(raw))
        return "\n".join(p.text for p in doc.paragraphs)[:100000], "document"
    if ext in {".xlsx", ".xls"}:
        import pandas as pd
        book = pd.ExcelFile(io.BytesIO(raw))
        chunks = []
        for sheet in book.sheet_names[:10]:
            frame = pd.read_excel(book, sheet_name=sheet, nrows=500)
            chunks.append(f"[SHEET: {sheet}]\n{frame.to_csv(index=False)}")
        return "\n\n".join(chunks)[:100000], "spreadsheet"
    raise ValueError("Unsupported file format")
@app.get("/health")
def health(): return {"service":"readwell-documents","status":"ok"}
@app.post("/extract")
async def extract(file: UploadFile = File(...)):
    name = file.filename or "upload"
    if Path(name).suffix.lower() not in ALLOWED: raise HTTPException(415, "Unsupported file type")
    raw = await file.read(MAX_BYTES + 1)
    if len(raw) > MAX_BYTES: raise HTTPException(413, "File exceeds the 12 MB processing limit")
    try:
        text, kind = extract_text(name, raw)
        return {"filename": Path(name).name, "kind": kind, "characters": len(text), "text": text}
    except Exception as exc:
        raise HTTPException(422, f"Could not read this file: {type(exc).__name__}") from exc
