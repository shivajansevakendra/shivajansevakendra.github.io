// Public Live Sync Module: ग्राहकों के फोन पर टोकन, UPI और केंद्र सेटिंग्स सिंक करने के लिए
document.addEventListener("DOMContentLoaded", function () {
    // 1. मुख्य वेबसाइट खुलते ही सर्वर से ताज़ा पब्लिक डेटा लाना
    if (!document.getElementById("adminDashboard")) {
        fetch("server_backup.php?public=1&t=" + Date.now())
            .then(r => r.json())
            .then(data => {
                if (data.status !== "success") return;

                let needReload = false;

                if (data.appTokens) {
                    localStorage.setItem("shiva_app_tokens", JSON.stringify(data.appTokens));
                }

                if (data.shopUpiId && localStorage.getItem("shiva_shop_upi_id") !== data.shopUpiId) {
                    localStorage.setItem("shiva_shop_upi_id", data.shopUpiId);
                    needReload = true;
                }

                if (data.whiteLabelCfg && Object.keys(data.whiteLabelCfg).length > 0) {
                    const oldCfg = localStorage.getItem("csc_white_label_cfg") || "";
                    const newCfg = JSON.stringify(data.whiteLabelCfg);
                    if (oldCfg !== newCfg) {
                        localStorage.setItem("csc_white_label_cfg", newCfg);
                        needReload = true;
                    }
                }

                // यदि सर्वर पर नया नाम या UPI ID मिला है, तो स्क्रीन को तुरंत अपडेट करें
                if (needReload && !sessionStorage.getItem("shiva_synced_once")) {
                    sessionStorage.setItem("shiva_synced_once", "1");
                    location.reload();
                }
            })
            .catch(() => {});
    }

    // 2. एडमिन पैनल में 'संपूर्ण बैकअप लें' दबाने पर UPI ID को भी साथ में भेजना
    const secBackupBtn = document.getElementById("secBackupBtn");
    if (secBackupBtn) {
        secBackupBtn.addEventListener("click", function (e) {
            e.stopImmediatePropagation();
            const serverKey = localStorage.getItem("shiva_server_secret") || "Shiva@9301#CSC";
            const fullPayload = {
                ledger: JSON.parse(localStorage.getItem("shiva_ledger") || "{}"),
                requests: JSON.parse(localStorage.getItem("shiva_requests") || "[]"),
                history: JSON.parse(localStorage.getItem("shiva_tx_history") || "[]"),
                udhaarKhata: JSON.parse(localStorage.getItem("shiva_udhaar_khata") || "[]"),
                expenses: JSON.parse(localStorage.getItem("shiva_expenses") || "[]"),
                monthlyLog: JSON.parse(localStorage.getItem("shiva_monthly_log") || "[]"),
                appTokens: JSON.parse(localStorage.getItem("shiva_app_tokens") || "[]"),
                whiteLabelCfg: JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}"),
                shopUpiId: localStorage.getItem("shiva_shop_upi_id") || ""
            };

            fetch("server_backup.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-Shiva-Key": serverKey
                },
                body: JSON.stringify(fullPayload)
            })
            .then(r => r.json())
            .then(res => alert(res.message))
            .catch(() => alert("सर्वर से कनेक्ट नहीं हो पाया (लाइव PHP होस्टिंग पर काम करेगा)।"));
        }, true);
    }
});


