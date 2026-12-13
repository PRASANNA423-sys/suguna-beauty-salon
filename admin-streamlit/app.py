"""Suguna Beauty Salon — Private Owner Inventory Portal (Streamlit)."""

from __future__ import annotations

import base64
import hmac
import os
from pathlib import Path
from urllib.parse import urlparse

import streamlit as st
from dotenv import load_dotenv

from firebase_service import (
    create_product,
    delete_product,
    encode_product_image_to_data_url,
    get_firestore_client,
    list_products,
    toggle_product_stock,
    update_product,
)

load_dotenv(Path(__file__).resolve().parent / ".env")

st.set_page_config(
    page_title="Suguna Beauty Salon · Owner Portal",
    page_icon="✦",
    layout="wide",
    initial_sidebar_state="expanded",
)


def inject_editorial_css() -> None:
    st.markdown(
        """
        <style>
        .stApp {
            background-color: #F7F5F0;
            color: #1C1B1A;
        }
        [data-testid="stSidebar"] {
            background-color: #EFECE6;
            border-right: 1px solid #DCD6CC;
        }
        .editorial-header {
            border-bottom: 1px solid #DCD6CC;
            padding-bottom: 1rem;
            margin-bottom: 1.5rem;
        }
        .editorial-kicker {
            font-size: 0.72rem;
            letter-spacing: 0.18em;
            text-transform: uppercase;
            color: #A67B5B;
            margin-bottom: 0.25rem;
        }
        .editorial-title {
            font-family: Georgia, serif;
            font-size: 2rem;
            font-weight: 500;
            color: #1C1B1A;
            margin: 0;
        }
        .editorial-sub {
            font-size: 0.85rem;
            color: #5C5852;
            margin-top: 0.25rem;
        }
        </style>
        """,
        unsafe_allow_html=True,
    )


def get_configured_admin_password() -> str | None:
    env_pw = os.environ.get("ADMIN_PASSWORD")
    if env_pw and env_pw.strip():
        return env_pw.strip()
    try:
        secret_pw = st.secrets.get("ADMIN_PASSWORD")
        if isinstance(secret_pw, str) and secret_pw.strip():
            return secret_pw.strip()
    except Exception:
        pass
    return None


def is_valid_http_url(url: str) -> bool:
    try:
        parsed = urlparse(url.strip())
        return parsed.scheme in {"http", "https"} and bool(parsed.netloc)
    except Exception:
        return False


def format_inr(amount: float) -> str:
    return f"₹{amount:,.0f}" if amount.is_integer() else f"₹{amount:,.2f}"


def resolve_display_image(image_source: str) -> bytes | str | None:
    """Decode Base64 data URLs to bytes for reliable Streamlit rendering, or pass through HTTP URLs."""
    if not image_source:
        return None
    if image_source.startswith("data:image/") and ";base64," in image_source:
        try:
            _, b64_part = image_source.split(";base64,", 1)
            return base64.b64decode(b64_part)
        except Exception:
            return None
    return image_source


def render_auth_gate() -> bool:
    """Enforce environment-variable password gate before exposing any inventory controls."""
    configured_password = get_configured_admin_password()

    if st.session_state.get("authenticated", False):
        return True

    st.markdown(
        """
        <div class="editorial-header">
            <div class="editorial-kicker">Private Owner Portal</div>
            <h1 class="editorial-title">Suguna Beauty Salon</h1>
            <div class="editorial-sub">M.M.S Complex, Pudupattinam, Kalpakkam</div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    if not configured_password:
        st.error(
            "ADMIN_PASSWORD is not configured. Set the ADMIN_PASSWORD environment variable "
            "(or add it to .env / .streamlit/secrets.toml) and restart Streamlit."
        )
        return False

    _, col_center, _ = st.columns([1, 1.4, 1])
    with col_center:
        with st.form("owner_login_form"):
            st.subheader("Owner Sign In")
            password_input = st.text_input(
                "Admin Password",
                type="password",
                placeholder="Enter ADMIN_PASSWORD",
            )
            submitted = st.form_submit_button("Unlock Inventory Portal", use_container_width=True)

        if submitted:
            if hmac.compare_digest(password_input.strip(), configured_password):
                st.session_state["authenticated"] = True
                st.rerun()
            else:
                st.error("Incorrect password. Please try again.")

    return False


def render_add_product_tab() -> None:
    st.subheader("Add New Product to Live Storefront")
    st.caption(
        "Uploaded images are resized (max 900px), compressed under 200 KB, and saved directly in Firestore."
    )

    with st.form("add_product_form", clear_on_submit=True):
        col1, col2 = st.columns(2)

        with col1:
            name = st.text_input("Product Name *", placeholder="e.g., Botanical Barrier Serum")
            brand = st.text_input("Brand (Optional)", placeholder="e.g., Forest Essentials")
            category = st.text_input(
                "Category *",
                placeholder="e.g., Skincare, Haircare, Serums",
                help="Categories are dynamically shown in the customer storefront filter bar.",
            )
            price = st.number_input("Price (INR ₹) *", min_value=0.0, step=50.0, format="%.2f")
            volume = st.text_input("Volume / Size (Optional)", placeholder="e.g., 50 ml")

        with col2:
            order_url = st.text_input(
                "External Order Link *",
                placeholder="https://wa.me/91XXXXXXXXXX?text=Order...",
                help="Customers clicking 'Order Product' are routed directly to this URL.",
            )
            uploaded_image = st.file_uploader(
                "Product Photography *",
                type=["png", "jpg", "jpeg", "webp"],
                help="Automatically optimized under 200 KB for free Spark-plan Firestore storage.",
            )
            in_stock = st.checkbox("In Stock (Available for ordering)", value=True)

        description = st.text_area(
            "Short Editorial Description *",
            placeholder="Concise, refined description of texture, finish, and key benefit...",
            height=100,
        )
        col_spec1, col_spec2 = st.columns(2)
        with col_spec1:
            ingredients = st.text_area(
                "Key Ingredients & Composition (Optional)",
                placeholder="e.g., Cold-pressed rosehip, niacinamide, botanical squalane...",
                height=90,
            )
        with col_spec2:
            usage = st.text_area(
                "Application & Ritual (Optional)",
                placeholder="e.g., Warm 2–3 drops between palms and press gently onto damp skin...",
                height=90,
            )

        submitted = st.form_submit_button("Publish Product", type="primary", use_container_width=True)

    if submitted:
        errors: list[str] = []
        if not name.strip():
            errors.append("Product Name is required.")
        if not category.strip():
            errors.append("Category is required.")
        if not description.strip():
            errors.append("Short Editorial Description is required.")
        if not is_valid_http_url(order_url):
            errors.append("External Order Link must be a valid http:// or https:// URL.")
        if uploaded_image is None:
            errors.append("Please upload a product image.")

        if errors:
            for err in errors:
                st.error(err)
            return

        try:
            with st.spinner("Optimizing image and saving product to Firestore..."):
                image_data_url = encode_product_image_to_data_url(uploaded_image)
                create_product(
                    {
                        "name": name.strip(),
                        "brand": brand.strip(),
                        "category": category.strip(),
                        "price": float(price),
                        "volume": volume.strip(),
                        "description": description.strip(),
                        "ingredients": ingredients.strip(),
                        "usage": usage.strip(),
                        "orderUrl": order_url.strip(),
                        "imageUrl": image_data_url,
                        "inStock": bool(in_stock),
                    }
                )
            st.success(f"Published '{name.strip()}' to the live storefront.")
            st.rerun()
        except Exception as exc:
            st.error(f"Failed to publish product: {exc}")


def render_inventory_tab(products: list[dict]) -> None:
    st.subheader("Live Inventory Manager")

    if not products:
        st.info(
            "No products are currently in Firestore. Switch to the 'Add New Product' tab to publish your first item."
        )
        return

    categories = ["All"] + sorted({p["category"] for p in products if p["category"]})

    filter_col1, filter_col2, filter_col3 = st.columns([2, 1.2, 1.2])
    with filter_col1:
        search_query = st.text_input("Search by name, brand, or category", placeholder="Filter inventory...")
    with filter_col2:
        selected_category = st.selectbox("Category", categories)
    with filter_col3:
        stock_filter = st.selectbox("Stock Status", ["All", "In Stock", "Out of Stock"])

    filtered = []
    q = search_query.strip().lower()
    for item in products:
        if selected_category != "All" and item["category"] != selected_category:
            continue
        if stock_filter == "In Stock" and not item["inStock"]:
            continue
        if stock_filter == "Out of Stock" and item["inStock"]:
            continue
        if q and q not in f"{item['name']} {item['brand']} {item['category']}".lower():
            continue
        filtered.append(item)

    st.caption(f"Displaying {len(filtered)} of {len(products)} products")

    for item in filtered:
        doc_id = item["id"]
        stock_label = "In Stock" if item["inStock"] else "Out of Stock"

        with st.container(border=True):
            img_col, info_col, action_col = st.columns([1, 2.6, 1.4])

            with img_col:
                display_img = resolve_display_image(item["imageUrl"])
                if display_img is not None:
                    st.image(display_img, use_container_width=True)
                else:
                    st.markdown("*No image*")

            with info_col:
                brand_prefix = f"{item['brand']} · " if item["brand"] else ""
                st.markdown(f"**{item['name']}**")
                st.caption(f"{brand_prefix}{item['category'] or 'Uncategorized'} · {stock_label}")
                st.markdown(f"**Price:** {format_inr(item['price'])}")
                if item["volume"]:
                    st.caption(f"Edition / Size: {item['volume']}")
                if item["description"]:
                    st.write(item["description"])
                if item["orderUrl"]:
                    st.markdown(f"Order Link: [{item['orderUrl']}]({item['orderUrl']})")

            with action_col:
                toggle_label = "Mark Out of Stock" if item["inStock"] else "Mark In Stock"
                if st.button(toggle_label, key=f"toggle_{doc_id}", use_container_width=True):
                    try:
                        toggle_product_stock(doc_id, not item["inStock"])
                        st.rerun()
                    except Exception as exc:
                        st.error(f"Stock update failed: {exc}")

                confirm_delete = st.checkbox("Confirm delete", key=f"confirm_del_{doc_id}")
                if st.button(
                    "Delete Product",
                    key=f"delete_{doc_id}",
                    disabled=not confirm_delete,
                    use_container_width=True,
                ):
                    try:
                        delete_product(doc_id)
                        st.success(f"Deleted '{item['name']}'.")
                        st.rerun()
                    except Exception as exc:
                        st.error(f"Delete failed: {exc}")

            with st.expander(f"Edit '{item['name']}'"):
                with st.form(f"edit_form_{doc_id}"):
                    e_col1, e_col2 = st.columns(2)
                    with e_col1:
                        new_name = st.text_input("Product Name *", value=item["name"])
                        new_brand = st.text_input("Brand", value=item["brand"])
                        new_category = st.text_input("Category *", value=item["category"])
                        new_price = st.number_input(
                            "Price (INR ₹) *",
                            min_value=0.0,
                            step=50.0,
                            value=float(item["price"]),
                            format="%.2f",
                        )
                    with e_col2:
                        new_volume = st.text_input("Volume / Size", value=item["volume"])
                        new_order_url = st.text_input("External Order Link *", value=item["orderUrl"])
                        new_in_stock = st.checkbox("In Stock", value=item["inStock"])
                        replacement_image = st.file_uploader(
                            "Replace Image (Optional)",
                            type=["png", "jpg", "jpeg", "webp"],
                            key=f"replace_img_{doc_id}",
                        )

                    new_description = st.text_area(
                        "Short Editorial Description *",
                        value=item["description"],
                        height=90,
                    )
                    e_spec1, e_spec2 = st.columns(2)
                    with e_spec1:
                        new_ingredients = st.text_area(
                            "Key Ingredients & Composition",
                            value=item["ingredients"],
                            height=80,
                        )
                    with e_spec2:
                        new_usage = st.text_area(
                            "Application & Ritual",
                            value=item["usage"],
                            height=80,
                        )

                    save_clicked = st.form_submit_button("Save Changes", type="primary")

                if save_clicked:
                    edit_errors: list[str] = []
                    if not new_name.strip():
                        edit_errors.append("Product Name cannot be empty.")
                    if not new_category.strip():
                        edit_errors.append("Category cannot be empty.")
                    if not new_description.strip():
                        edit_errors.append("Description cannot be empty.")
                    if not is_valid_http_url(new_order_url):
                        edit_errors.append("External Order Link must be a valid http:// or https:// URL.")

                    if edit_errors:
                        for err in edit_errors:
                            st.error(err)
                    else:
                        try:
                            update_payload = {
                                "name": new_name.strip(),
                                "brand": new_brand.strip(),
                                "category": new_category.strip(),
                                "price": float(new_price),
                                "volume": new_volume.strip(),
                                "description": new_description.strip(),
                                "ingredients": new_ingredients.strip(),
                                "usage": new_usage.strip(),
                                "orderUrl": new_order_url.strip(),
                                "inStock": bool(new_in_stock),
                            }
                            if replacement_image is not None:
                                update_payload["imageUrl"] = encode_product_image_to_data_url(
                                    replacement_image
                                )

                            update_product(doc_id, update_payload)
                            st.success(f"Updated '{new_name.strip()}'.")
                            st.rerun()
                        except Exception as exc:
                            st.error(f"Update failed: {exc}")


def main() -> None:
    inject_editorial_css()

    if not render_auth_gate():
        return

    with st.sidebar:
        st.markdown("### Suguna Beauty Salon")
        st.caption("M.M.S Complex, Pudupattinam, Kalpakkam")
        st.divider()
        if st.button("Refresh Live Inventory", use_container_width=True):
            st.rerun()
        if st.button("Sign Out", use_container_width=True):
            st.session_state["authenticated"] = False
            st.rerun()

    st.markdown(
        """
        <div class="editorial-header">
            <div class="editorial-kicker">Private Owner Inventory Console</div>
            <h1 class="editorial-title">Suguna Beauty Salon</h1>
            <div class="editorial-sub">M.M.S Complex, Pudupattinam, Kalpakkam · Direct Firestore Sync</div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    try:
        get_firestore_client()
        products = list_products()
    except Exception as exc:
        st.error(f"Firebase connection error: {exc}")
        st.info(
            "Verify that serviceAccountKey.json (or .streamlit/secrets.toml) is configured correctly."
        )
        return

    in_stock_count = sum(1 for item in products if item["inStock"])
    out_of_stock_count = len(products) - in_stock_count
    category_count = len({item["category"] for item in products if item["category"]})

    m1, m2, m3, m4 = st.columns(4)
    m1.metric("Total Products", len(products))
    m2.metric("In Stock", in_stock_count)
    m3.metric("Out of Stock", out_of_stock_count)
    m4.metric("Categories", category_count)

    tab_inventory, tab_add = st.tabs(["Live Inventory Manager", "Add New Product"])
    with tab_inventory:
        render_inventory_tab(products)
    with tab_add:
        render_add_product_tab()


if __name__ == "__main__":
    main()
