frappe.ui.form.on("booking", {
	refresh: function (frm) {
		console.log("Booking form refreshed with status:", frm.doc.status);

		// 🔴 If Issued -> Show "Return Book" button
		if (frm.doc.status === "Issued") {
			frm.add_custom_button(
				__("Return Book"),
				function () {
					frappe.confirm("Are you sure you want to return this book?", () => {
						frm.set_value("returned_on", frappe.datetime.get_today());
						frm.set_value("status", "Returned");
						frm.save();
					});
				},
				"Return"
			);
		}

		// 🟢 If Returned -> Show "Re-Issue" button
		if (frm.doc.status === "Returned") {
			frm.add_custom_button(
				__("Re-Issue Book"),
				function () {
					frappe.confirm("Do you want to issue this book again?", () => {
						frm.set_value("borrowed_date", frappe.datetime.get_today());
						frm.set_value("status", "Issued");
						frm.save();
					});
				},
				"Issue"
			);
		}

		// 📊 Add progress bar if advance & refund exist
		if (frm.doc.advance_paid && frm.doc.billing_amount) {
			let percent = (frm.doc.refund_amount / frm.doc.advance_paid) * 100;
			frm.dashboard.add_progress("Refund Balance", percent, "blue");
		}

		// 🎨 Headline Alerts
		if (frm.doc.status === "Issued") {
			frm.dashboard.set_headline_alert(
				"📕 Book is currently <b style='color:red'>Issued</b>",
				"red"
			);
		} else if (frm.doc.status === "Returned") {
			frm.dashboard.set_headline_alert(
				"✅ Book has been <b style='color:green'>Returned</b>",
				"green"
			);
		}

		// Set background image for the form wrapper
		let form_wrapper = frm.wrapper;
		form_wrapper.style.backgroundImage =
			"url('https://i.pinimg.com/1200x/5e/e3/73/5ee3736a55a783deb3031979d87960d9.jpg')";
		form_wrapper.style.backgroundSize = "cover";
		form_wrapper.style.backgroundPosition = "center center";
		form_wrapper.style.backgroundRepeat = "no-repeat";
		form_wrapper.style.minHeight = "600px";
		form_wrapper.style.padding = "40px 20px";
		form_wrapper.style.backgroundColor = "rgba(255,255,255,0)";
		form_wrapper.style.backgroundBlendMode = "overlay";

		// Make the entire form layout transparent
		let form_layout = frm.wrapper.querySelector(".form-layout");
		if (form_layout) {
			form_layout.style.background = "transparent";
			form_layout.style.borderRadius = "15px";
			form_layout.style.padding = "40px 20px";
			form_layout.style.boxShadow = "none"; // Remove the shadow from the container
		}

		// Make individual input fields semi-transparent
		let input_fields = frm.wrapper.querySelectorAll(
			"input, select, textarea, .control-input, .like-btn, .like-btn:hover"
		);
		input_fields.forEach(function (field) {
			field.style.background = "transparent"; // Make inputs transparent
			field.style.border = "1px solid rgba(255, 255, 255, 0.4)";
			field.style.borderRadius = "89px";
		});
	},
});
