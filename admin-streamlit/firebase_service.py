"""Firebase Admin SDK (Firestore-only Spark Plan) service layer for Suguna Beauty Salon."""

from __future__ import annotations

import base64
import io
import json
import os
from pathlib import Path
from typing import Any

import firebase_admin
import streamlit as st
from firebase_admin import credentials, firestore
from PIL import Image, ImageOps


BASE_DIR = Path(__file__).resolve().parent
PRODUCTS_COLLECTION = "products"
MAX_IMAGE_WIDTH_PX = 900
MAX_IMAGE_BYTES = 200 * 1024  # 200 KB ceiling to keep Firestore documents lightweight


def _get_secret(key: str) -> str | None:
    """Read a setting from environment variables first, then Streamlit secrets."""
    env_val = os.environ.get(key)
    if env_val and env_val.strip():
        return env_val.strip()

    try:
        secret_val = st.secrets.get(key)
        if isinstance(secret_val, str) and secret_val.strip():
            return secret_val.strip()
    except Exception:
        pass
    return None


def _normalize_service_account_dict(sa_dict: dict[str, Any]) -> dict[str, Any]:
    """Normalize escaped private key newlines and token_uri from TOML/JSON secrets."""
    normalized = dict(sa_dict)
    if isinstance(normalized.get("private_key"), str):
        normalized["private_key"] = normalized["private_key"].replace("\\n", "\n")
    if normalized.get("token_uri") == "https://oauth2.google.com/token":
        normalized["token_uri"] = "https://oauth2.googleapis.com/token"
    return normalized


def _resolve_credentials() -> credentials.Certificate:
    """Resolve Firebase Admin credentials from env JSON, file path, or Streamlit secrets."""
    raw_json = _get_secret("FIREBASE_SERVICE_ACCOUNT_JSON")
    if raw_json:
        parsed = _normalize_service_account_dict(json.loads(raw_json))
        return credentials.Certificate(parsed)

    key_path_str = _get_secret("FIREBASE_SERVICE_ACCOUNT_PATH") or "serviceAccountKey.json"
    key_path = Path(key_path_str)
    if not key_path.is_absolute():
        key_path = BASE_DIR / key_path

    if key_path.exists():
        return credentials.Certificate(str(key_path))

    try:
        if "firebase_service_account" in st.secrets:
            sa_dict = _normalize_service_account_dict(dict(st.secrets["firebase_service_account"]))
            return credentials.Certificate(sa_dict)
    except Exception:
        pass

    raise FileNotFoundError(
        "Firebase service account credentials not found. Place 'serviceAccountKey.json' in "
        "'admin-streamlit/' or configure FIREBASE_SERVICE_ACCOUNT_PATH / .streamlit/secrets.toml."
    )


@st.cache_resource(show_spinner=False)
def get_firestore_client() -> firestore.Client:
    """Initialize Firebase Admin SDK once and return the Firestore client."""
    cred = _resolve_credentials()

    if not firebase_admin._apps:
        firebase_admin.initialize_app(cred)

    return firestore.client()


def _flatten_to_rgb(image: Image.Image) -> Image.Image:
    """Normalize orientation and composite transparency onto warm alabaster for clean JPEG output."""
    normalized = ImageOps.exif_transpose(image)
    if normalized.mode in ("RGBA", "LA") or (
        normalized.mode == "P" and "transparency" in normalized.info
    ):
        rgba = normalized.convert("RGBA")
        background = Image.new("RGB", rgba.size, (247, 245, 240))
        background.paste(rgba, mask=rgba.split()[3])
        return background
    if normalized.mode != "RGB":
        return normalized.convert("RGB")
    return normalized


def encode_product_image_to_data_url(uploaded_file: Any) -> str:
    """Resize (max width 900px) and compress an uploaded image under 200 KB as a Base64 JPEG data URL."""
    raw_bytes = uploaded_file.getvalue()
    with Image.open(io.BytesIO(raw_bytes)) as img:
        working = _flatten_to_rgb(img)

        if working.width > MAX_IMAGE_WIDTH_PX:
            ratio = MAX_IMAGE_WIDTH_PX / float(working.width)
            target_height = max(1, int(round(working.height * ratio)))
            working = working.resize((MAX_IMAGE_WIDTH_PX, target_height), Image.Resampling.LANCZOS)

        best_bytes: bytes | None = None

        # Step down quality first, then dimensions if needed, until under 200 KB
        current = working
        for scale_step in (1.0, 0.85, 0.72, 0.6):
            if scale_step < 1.0:
                scaled_w = max(320, int(round(working.width * scale_step)))
                scaled_h = max(1, int(round(working.height * scale_step)))
                current = working.resize((scaled_w, scaled_h), Image.Resampling.LANCZOS)

            for quality in (84, 76, 68, 60, 52, 44):
                buffer = io.BytesIO()
                current.save(buffer, format="JPEG", quality=quality, optimize=True, progressive=True)
                candidate = buffer.getvalue()
                best_bytes = candidate
                if len(candidate) <= MAX_IMAGE_BYTES:
                    encoded = base64.b64encode(candidate).decode("ascii")
                    return f"data:image/jpeg;base64,{encoded}"

        if best_bytes is None:
            raise ValueError("Unable to compress uploaded image.")

        encoded = base64.b64encode(best_bytes).decode("ascii")
        return f"data:image/jpeg;base64,{encoded}"


def _timestamp_to_epoch(value: Any) -> float:
    if value is None:
        return 0.0
    if hasattr(value, "timestamp"):
        return float(value.timestamp())
    return 0.0


def list_products() -> list[dict[str, Any]]:
    """Fetch all products from Firestore sorted newest-first."""
    db = get_firestore_client()
    docs = db.collection(PRODUCTS_COLLECTION).stream(timeout=12.0)

    items: list[dict[str, Any]] = []
    for doc in docs:
        data = doc.to_dict() or {}
        items.append(
            {
                "id": doc.id,
                "name": str(data.get("name", "")).strip(),
                "brand": str(data.get("brand", "")).strip(),
                "category": str(data.get("category") or data.get("brandCategory") or "").strip(),
                "price": float(data.get("price", 0) or 0),
                "volume": str(data.get("volume", "")).strip(),
                "description": str(data.get("description", "")).strip(),
                "ingredients": str(data.get("ingredients", "")).strip(),
                "usage": str(data.get("usage", "")).strip(),
                "orderUrl": str(data.get("orderUrl", "")).strip(),
                "imageUrl": str(data.get("imageUrl") or data.get("imageData") or "").strip(),
                "inStock": bool(data.get("inStock", True)),
                "createdAtEpoch": _timestamp_to_epoch(data.get("createdAt")),
            }
        )

    items.sort(key=lambda item: (-item["createdAtEpoch"], item["name"].lower()))
    return items


def create_product(payload: dict[str, Any]) -> str:
    """Create a new product document in Firestore and return its document ID."""
    db = get_firestore_client()
    doc_ref = db.collection(PRODUCTS_COLLECTION).document()
    record = {
        **payload,
        "createdAt": firestore.SERVER_TIMESTAMP,
        "updatedAt": firestore.SERVER_TIMESTAMP,
    }
    doc_ref.set(record)
    return doc_ref.id


def update_product(doc_id: str, payload: dict[str, Any]) -> None:
    """Update fields on an existing Firestore product document."""
    db = get_firestore_client()
    doc_ref = db.collection(PRODUCTS_COLLECTION).document(doc_id)
    doc_ref.update(
        {
            **payload,
            "updatedAt": firestore.SERVER_TIMESTAMP,
        }
    )


def toggle_product_stock(doc_id: str, in_stock: bool) -> None:
    """Toggle inStock boolean on a Firestore product document."""
    update_product(doc_id, {"inStock": bool(in_stock)})


def delete_product(doc_id: str) -> None:
    """Delete a product document from Firestore."""
    db = get_firestore_client()
    db.collection(PRODUCTS_COLLECTION).document(doc_id).delete()
