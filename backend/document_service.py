
import os
import json
import uuid
from io import BytesIO
from pathlib import Path

from pypdf import PdfReader
from docx import Document


BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = BASE_DIR / "uploads"
STORE_FILE = BASE_DIR / "file_store.json"

UPLOAD_DIR.mkdir(exist_ok=True)

ALLOWED_EXTENSIONS = {".pdf", ".docx", ".txt"}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10 MB


def load_files():
    if not STORE_FILE.exists():
        return []

    try:
        with open(STORE_FILE, "r", encoding="utf-8") as file:
            return json.load(file)
    except (json.JSONDecodeError, OSError):
        return []


def save_files(files):
    with open(STORE_FILE, "w", encoding="utf-8") as file:
        json.dump(files, file, indent=4, ensure_ascii=False)


def extract_text(filename, content):
    extension = Path(filename).suffix.lower()

    if extension == ".pdf":
        reader = PdfReader(BytesIO(content))
        text = "\n".join(
            page.extract_text() or "" for page in reader.pages
        )

    elif extension == ".docx":
        document = Document(BytesIO(content))
        text = "\n".join(
            paragraph.text for paragraph in document.paragraphs
        )

    elif extension == ".txt":
        text = content.decode("utf-8", errors="ignore")

    else:
        raise ValueError("Only PDF, DOCX and TXT files are supported.")

    if not text.strip():
        raise ValueError(
            "No readable text found. The document may be scanned or empty."
        )

    return text[:25000]


def upload_document(filename, content):
    original_name = Path(filename).name
    extension = Path(original_name).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise ValueError("Upload only PDF, DOCX or TXT files.")

    if len(content) > MAX_FILE_SIZE:
        raise ValueError("File size must be less than 10 MB.")

    extracted_text = extract_text(original_name, content)

    file_id = str(uuid.uuid4())
    saved_name = f"{file_id}{extension}"
    saved_path = UPLOAD_DIR / saved_name

    with open(saved_path, "wb") as file:
        file.write(content)

    files = load_files()

    file_data = {
        "id": file_id,
        "name": original_name,
        "type": extension.replace(".", "").upper(),
        "text": extracted_text
    }

    files.append(file_data)
    save_files(files)

    return {
        "id": file_id,
        "name": original_name,
        "type": file_data["type"]
    }


def get_documents():
    files = load_files()

    return [
        {
            "id": item["id"],
            "name": item["name"],
            "type": item["type"]
        }
        for item in files
    ]


def get_document(file_id):
    files = load_files()

    for item in files:
        if item["id"] == file_id:
            return item

    return None


def delete_document(file_id):
    files = load_files()
    document = next(
        (item for item in files if item["id"] == file_id),
        None
    )

    if document is None:
        return False

    extension = "." + document["type"].lower()
    saved_path = UPLOAD_DIR / f"{file_id}{extension}"

    if saved_path.exists():
        os.remove(saved_path)

    files = [item for item in files if item["id"] != file_id]
    save_files(files)

    return True
