// Commercial White-Label Module: Safe Auto-Fallback & Customizer
document.addEventListener("DOMContentLoaded", function () {
    const defaultConfig = {
        shopName: "शिवा जन सेवा केंद्र",
        shortName: "शिवा CSC",
        cityTitle: "दौलतपुर",
        address: "ग्राम दौलतपुर, पोस्ट डांडगांव, तहसील उदयपुर, जिला सरगुजा, छत्तीसगढ़",
        phone: "9301034208",
        timing: "सोमवार से शनिवार: सुबह 9:00 बजे से रात 8:00 बजे तक\nरविवार: सुबह 10:00 बजे से शाम 5:00 बजे तक",
        notice: "📢 सूचना: पीएम किसान e-KYC, नया आयुष्मान कार्ड, पैन कार्ड, जाति-आय-निवास प्रमाण पत्र एवं सभी बैंकों से आधार निकासी की सुविधा उपलब्ध है।",
        developerCredit: "Powered by Shiva Digital Solutions"
    };

    const saved = JSON.parse(localStorage.getItem("csc_white_label_cfg") || "{}");
    const cfg = {
        shopName: (saved.shopName && saved.shopName.trim()) ? saved.shopName.trim() : defaultConfig.shopName,
        shortName: (saved.shortName && saved.shortName.trim()) ? saved.shortName.trim() : defaultConfig.shortName,
        cityTitle: (saved.cityTitle && saved.cityTitle.trim()) ? saved.cityTitle.trim() : defaultConfig.cityTitle,
        address: (saved.address && saved.address.trim()) ? saved.address.trim() : defaultConfig.address,
        phone: (saved.phone && saved.phone.trim()) ? saved.phone.trim() : defaultConfig.phone,
        timing: (saved.timing && saved.timing.trim()) ? saved.timing.trim() : defaultConfig.timing,
        notice: (saved.notice && saved.notice.trim()) ? saved.notice.trim() : defaultConfig.notice,
        developerCredit: defaultConfig.developerCredit
    };

    // 1. मुख्य वेबसाइट (index.html) को अपडेट करना
    if (!document.getElementById("adminDashboard")) {
        document.title = `${cfg.shopName} - ${cfg.cityTitle}`;
        const logoEl = document.querySelector("header .logo");
        if (logoEl) logoEl.innerText = `🕉 ${cfg.shopName}`;

        const heroH1 = document.querySelector(".hero h1");
        if (heroH1) heroH1.innerText = `${cfg.shopName}, ${cfg.cityTitle}`;

        const heroP = document.querySelector(".hero p");
        if (heroP) heroP.innerText = `${cfg.address} — सभी सरकारी योजनाएँ, आधार बैंकिंग और ऑनलाइन डिजिटल सुविधाएँ एक ही छत के नीचे।`;

        const contactBox = document.getElementById("contact");
        if (contactBox) {
            contactBox.innerHTML = `
                <h2 style="color: var(--aero-blue-dark, #0f4c81); margin-bottom: 14px; font-size: 1.17rem;">📍 केंद्र का पता और समय</h2>
                <p style="margin-bottom: 12px;"><strong>🏢 केंद्र:</strong> ${cfg.shopName}</p>
                <p style="margin-bottom: 12px;"><strong>📌 पता:</strong><br>${cfg.address.replace(/,/g, ",<br>")}</p>
                <p style="margin-bottom: 12px;"><strong>📞 संपर्क नंबर:</strong> +91 ${cfg.phone}</p>
                <p style="margin-bottom: 12px;"><strong>⏰ खुलने का समय:</strong><br>${cfg.timing.replace(/\n/g, "<br>")}</p>
                <p style="background: rgba(255,255,255,0.7); padding: 10px; border-radius: 8px; font-size: 0.9rem; border: 1px solid #9bc4e8;">
                    💡 <strong>सुविधा:</strong> भीड़ से बचने के लिए बगल में दिए गए फॉर्म से अपनी रिक्वेस्ट पहले ही सबमिट कर दें।
                </p>
            `;
        }

        const footerEl = document.querySelector("footer");
        if (footerEl) {
            footerEl.innerHTML = `© 2026 ${cfg.shopName} — ${cfg.address}<br><small style="color:#bae6fd;">${cfg.developerCredit}</small>` +
                '<div style="margin-top: 10px;"><a href="admin_shiva_29072001.html" style="color: #fde68a; text-decoration: none; font-size: 0.82rem; border: 1px solid rgba(253,230,138,0.4); padding: 4px 10px; border-radius: 6px;">🔒 एडमिन पैनल (Shop Login)</a></div>';
        }

        setTimeout(() => {
            const mq = document.querySelector("marquee");
            if (mq) mq.innerText = cfg.notice;
        }, 150);
    }

    // 2. एडमिन पैनल में White-Label सेटिंग बॉक्स जोड़ना
    const adminDash = document.getElementById("adminDashboard");
    if (adminDash) {
        const logoAdmin = document.querySelector("header .logo");
        if (logoAdmin) logoAdmin.innerText = `🔒 एडमिन हिसाब - ${cfg.shortName}`;

        const brandBox = document.createElement("div");
        brandBox.className = "admin-box";
        brandBox.style.borderLeft = "4px solid #e8680c";
        brandBox.innerHTML = `
            <h4>🏪 केंद्र का नाम, पता व नंबर सेटिंग्स (White-Label)</h4>
            <p style="font-size:0.82rem; color:#3b556e; margin-bottom:8px;">यहाँ से आप पूरी वेबसाइट का नाम, पता, WhatsApp नंबर और सूचना पट्टी बदल सकते हैं:</p>
            <div class="row">
                <input type="text" id="cfgShopName" value="${cfg.shopName}" placeholder="केंद्र का पूरा नाम">
                <input type="text" id="cfgCity" value="${cfg.cityTitle}" placeholder="गाँव / शहर का नाम">
            </div>
            <div class="row">
                <input type="tel" id="cfgPhone" value="${cfg.phone}" placeholder="WhatsApp व कॉल नंबर (10 अंक)">
                <input type="text" id="cfgShort" value="${cfg.shortName}" placeholder="छोटा नाम (जैसे: माँ शारदा CSC)">
            </div>
            <div class="row">
                <input type="text" id="cfgAddress" value="${cfg.address}" placeholder="पूरा पता">
            </div>
            <div class="row">
                <input type="text" id="cfgNotice" value="${cfg.notice}" placeholder="ऊपर चलने वाली सूचना पट्टी">
            </div>
            <button type="button" id="saveBrandCfgBtn" class="btn-sm" style="width:100%;">💾 वेबसाइट की जानकारी अपडेट करें</button>
        `;
        adminDash.insertBefore(brandBox, adminDash.firstChild);

        document.getElementById("saveBrandCfgBtn").addEventListener("click", function () {
            const updated = {
                shopName: document.getElementById("cfgShopName").value.trim() || defaultConfig.shopName,
                cityTitle: document.getElementById("cfgCity").value.trim() || defaultConfig.cityTitle,
                phone: document.getElementById("cfgPhone").value.trim().replace(/\D/g, "") || defaultConfig.phone,
                shortName: document.getElementById("cfgShort").value.trim() || defaultConfig.shortName,
                address: document.getElementById("cfgAddress").value.trim() || defaultConfig.address,
                notice: document.getElementById("cfgNotice").value.trim() || defaultConfig.notice,
                timing: cfg.timing,
                developerCredit: cfg.developerCredit
            };
            localStorage.setItem("csc_white_label_cfg", JSON.stringify(updated));
            alert("✅ केंद्र की जानकारी सेव हो गई! मुख्य वेबसाइट अब आपके नए नाम और नंबर से दिखेगी।");
            location.reload();
        });
    }
});