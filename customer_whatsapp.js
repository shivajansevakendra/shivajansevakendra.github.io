document.addEventListener("DOMContentLoaded", function () {
    const savedCfg = JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}");
    const rawPhone = (savedCfg.phone || "9301034208").replace(/\D/g, "");
    const SHOP_WHATSAPP = rawPhone.length === 10 ? "91" + rawPhone : rawPhone;
    const shopName = savedCfg.shopName || "शिवा जन सेवा केंद्र";
    const noticeText = savedCfg.notice || "📢 सूचना: पीएम किसान e-KYC, नया आयुष्मान कार्ड, पैन कार्ड, जाति-आय-निवास प्रमाण पत्र एवं सभी बैंकों से आधार निकासी की सुविधा उपलब्ध है।";

    const header = document.querySelector("header");
    if (header) {
        const now = new Date();
        const hr = now.getHours();
        const day = now.getDay();
        const isOpen = (day === 0) ? (hr >= 10 && hr < 17) : (hr >= 9 && hr < 20);
        const statusText = isOpen ? "🟢 केंद्र अभी खुला है (रात 8 बजे तक)" : "🔴 केंद्र अभी बंद है (सुबह 9:00 बजे खुलेगा)";

        const ticker = document.createElement("div");
        ticker.style.cssText = "background:linear-gradient(90deg, #d97706, #ea580c); color:#fff; padding:6px 10px; font-size:0.84rem; font-weight:600; display:flex; align-items:center; gap:8px;";
        ticker.innerHTML = '<span style="background:#061529; color:#fde68a; padding:2px 8px; border-radius:12px; font-size:0.74rem; white-space:nowrap;">' + statusText + '</span>' +
            '<marquee scrollamount="5">' + noticeText + '</marquee>';
        header.insertAdjacentElement("afterend", ticker);
    }

    const floatBar = document.createElement("div");
    floatBar.style.cssText = "position:fixed; bottom:0; left:0; right:0; background:rgba(6,21,41,0.96); backdrop-filter:blur(8px); padding:8px 14px; display:flex; justify-content:center; gap:10px; z-index:950; border-top:1px solid rgba(245,158,11,0.45); box-shadow:0 -4px 14px rgba(0,0,0,0.25);";
    floatBar.innerHTML = '<a href="tel:+' + SHOP_WHATSAPP + '" style="flex:1; max-width:200px; text-align:center; background:linear-gradient(135deg, #0284c7, #0369a1); color:#fff; padding:9px 12px; border-radius:8px; text-decoration:none; font-weight:700; font-size:0.9rem;">📞 कॉल करें</a>' +
        '<a href="https://wa.me' + '/' + SHOP_WHATSAPP + '" target="_blank" style="flex:1; max-width:200px; text-align:center; background:linear-gradient(135deg, #16a34a, #15803d); color:#fff; padding:9px 12px; border-radius:8px; text-decoration:none; font-weight:700; font-size:0.9rem;">💬 WhatsApp</a>';
    document.body.appendChild(floatBar);

    const footer = document.querySelector("footer");
    if (footer) footer.style.paddingBottom = "65px";

    const serviceSelect = document.getElementById("custService");
    const cards = document.querySelectorAll("#services .card");
    if (serviceSelect && cards.length > 0) {
        cards.forEach(function (card, idx) {
            card.style.cursor = "pointer";
            card.addEventListener("click", function () {
                if (serviceSelect.options[idx]) serviceSelect.selectedIndex = idx;
                const reqEl = document.getElementById("request");
                if (reqEl) reqEl.scrollIntoView({ behavior: "smooth" });
            });
        });
    }

    const reqForm = document.getElementById("reqForm");
    if (reqForm) {
        reqForm.addEventListener("submit", function () {
            const name = document.getElementById("custName").value.trim();
            const village = document.getElementById("custVillage").value.trim();
            const service = document.getElementById("custService").value;
            const note = document.getElementById("custNote").value.trim() || "कोई नहीं";

            const msg = "🕉 *" + shopName + " - नई रिक्वेस्ट*\n\n👤 *नाम:* " + name + "\n🏡 *गाँव:* " + village + "\n📋 *काम:* " + service + "\n📝 *नोट:* " + note;
            try { navigator.clipboard.writeText(msg); } catch (e) {}

            setTimeout(function () {
                window.open("https://wa.me" + "/" + SHOP_WHATSAPP + "?text=" + encodeURIComponent(msg), "_blank");
            }, 350);
        });
    }
});
