import frappe
from frappe.model.document import Document

class booking(Document):

    def before_save(self):
        book = frappe.get_doc("Book", self.book)
        previous = self.get_doc_before_save() if not self.is_new() else None

        MAX_BOOKS = 3  
        MIN_ADVANCE = 500  

        # --- Borrowing Limit ---
        if self.is_new() and self.status == "Issued":
            active_count = frappe.db.count(
                "booking",
                {
                    "member": self.member,
                    "status": "Issued"
                }
            )
            if active_count >= MAX_BOOKS:
                frappe.throw(f"This member already has {MAX_BOOKS} books issued. Limit reached!")

        # --- Case 1: New booking issued ---
        if self.is_new() and self.status == "Issued":
            if not self.advance_paid or self.advance_paid < MIN_ADVANCE:
                frappe.throw(f"Minimum advance of ₹{MIN_ADVANCE} must be paid before issuing a book.")

            if book.available_copies <= 0:
                frappe.throw("This book is currently unavailable.")

            self.issued_on = frappe.utils.today()
            book.available_copies -= 1
            book.save()

        # --- Case 2: Book returned ---
        elif self.returned_on:
            # Mark as returned
            self.status = "Returned"

            # Increase stock
            if previous and previous.status == "Issued":
                book.available_copies += 1
                book.save()

            # Billing & refund
            issued_date = frappe.utils.getdate(self.borrowed_date)
            returned_date = frappe.utils.getdate(self.returned_on)
            days = (returned_date - issued_date).days or 1  # at least 1 day

            self.billing_amount = book.rate * days
            self.refund_amount = self.advance_paid - self.billing_amount

        # --- Case 3: Re-issued after return ---
        elif previous and previous.status == "Returned" and self.status == "Issued":
            if not self.advance_paid or self.advance_paid < MIN_ADVANCE:
                frappe.throw(f"Minimum advance of ₹{MIN_ADVANCE} must be paid before re-issuing a book.")

            if book.available_copies <= 0:
                frappe.throw("This book is currently unavailable.")

            self.issued_on = frappe.utils.today()
            book.available_copies -= 1
            book.save()
