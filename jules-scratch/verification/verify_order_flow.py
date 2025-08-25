from playwright.sync_api import sync_playwright, Page, expect

def run_verification(page: Page):
    """
    This script verifies the entire e-commerce flow:
    1. Views the homepage and product cards.
    2. Opens the order modal for a product.
    3. Fills out and submits the order form.
    4. Navigates to the admin panel to see the new order.
    """

    # 1. Go to homepage and take a screenshot
    page.goto("http://localhost:3000/", timeout=60000)
    expect(page.get_by_role("heading", name="Welcome to Libero")).to_be_visible()
    page.screenshot(path="jules-scratch/verification/01_homepage.png")

    # 2. Click "Order Now" on the first product
    first_product_order_button = page.get_by_role("button", name="Order Now").first
    first_product_order_button.click()

    # 3. Wait for modal and fill it out
    expect(page.get_by_role("heading", name="Place Your Order")).to_be_visible()

    page.get_by_label("Full Name").fill("Jules Verne")
    page.get_by_label("Phone Number").fill("0912345678")
    page.get_by_label("Address").fill("123 Imagination Street, Nautilus City")
    page.get_by_label("Quantity").fill("2")

    # Take a screenshot of the filled modal
    page.screenshot(path="jules-scratch/verification/02_order_modal.png")

    # 4. Submit the order
    page.get_by_role("button", name="Confirm Order").click()

    # The confirmation is an alert, we can just dismiss it.
    # Playwright handles this automatically by default.

    # 5. Navigate to the admin page
    page.goto("http://localhost:3000/admin", timeout=60000)
    expect(page.get_by_role("heading", name="Admin Dashboard")).to_be_visible()

    # 6. Check for the new order in the table
    # The new order should be for "Jules Verne"
    expect(page.get_by_role("cell", name="Jules Verne")).to_be_visible()

    # Take a final screenshot of the admin page with the new order
    page.screenshot(path="jules-scratch/verification/03_admin_page.png")


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page()
        run_verification(page)
        browser.close()

if __name__ == "__main__":
    main()
