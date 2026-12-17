document.addEventListener("DOMContentLoaded", function () {
    const savedCfg = JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}");
    const rawPhone = (savedCfg.phone || "9301034208").replace(/\D/g, "");
    const SHOP_WHATSAPP = rawPhone.length === 10 ? "91" + rawPhone : rawPhone;
    const shopName = savedCfg.shopName || "शिवा जन सेवा केंद्र";
    const noticeText = savedCfg.notice || "📢 सूचना: पीएम किसान e-KYC, नया आयुष्मान कार्ड, पैन कार्ड, जाति-आय-निवास प्रमाण पत्र एवं सभी बैंकों से आधार निकासी की सुविधा उपलब्ध है।";

    // 1. लाइव दुकान स्टेटस और सूचना पट्टी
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

    // 2. नीचे वाली कॉल व WhatsApp पट्टी को अपडेट करना (डबल बार से बचाव)
    const defaultMsg = encodeURIComponent("नमस्ते " + shopName + ", मुझे एक जानकारी चाहिए।");
    const waBaseUrl = "https://whatsapp.com" + SHOP_WHATSAPP + "&text=" + defaultMsg;

    const existingSticky = document.querySelector(".sticky-bar");
    if (existingSticky) {
        const links = existingSticky.querySelectorAll("a");
        if (links[0]) links[0].href = "tel:+" + SHOP_WHATSAPP;
        if (links[1]) {
            links[1].href = waBaseUrl;
            links[1].target = "_blank";
        }
    } else {
        const floatBar = document.createElement("div");
        floatBar.className = "sticky-bar";
        floatBar.innerHTML = '<a href="tel:+' + SHOP_WHATSAPP + '">📞 कॉल करें</a>' +
            '<a href="' + waBaseUrl + '" target="_blank">💬 WhatsApp</a>';
        document.body.appendChild(floatBar);
    }

    // 3. सर्विस कार्ड पर क्लिक करने से सीधे रिक्वेस्ट फॉर्म चुनना
    const serviceSelect = document.getElementById("custService");
    const cards = document.querySelectorAll("#services .card");
    if (serviceSelect && cards.length > 0) {
        const hasCoachingOpt = serviceSelect.options[0] && serviceSelect.options[0].value.includes("कोचिंग");
        cards.forEach(function (card, idx) {
            card.style.cursor = "pointer";
            card.addEventListener("click", function () {
                const targetIdx = hasCoachingOpt ? idx + 1 : idx;
                if (serviceSelect.options[targetIdx]) serviceSelect.selectedIndex = targetIdx;
                const reqEl = document.getElementById("request");
                if (reqEl) reqEl.scrollIntoView({ behavior: "smooth" });
            });
        });
    }

    // 4. रिक्वेस्ट सबमिट होने पर WhatsApp पर भेजना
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
                window.open("https://whatsapp.com" + SHOP_WHATSAPP + "&text=" + encodeURIComponent(msg), "_blank");
            }, 350);
        });
    }
});
