
const STORAGE_KEY = "gl_christmas_loyalty_v1";

const DEFAULT_MEMBERS = [
    {
        id: "GL-XMAS-001",
        nama: "Budi Santoso",
        lokasi: "Lantai 2A",
        stamps: 5,
        bonus5Claimed: false,
        bonus10Claimed: false,
        hidden: false,
        notes: "Cap ke-5 dari transaksi QRIS",
        updatedAt: "2026-12-28"
    },
    {
        id: "GL-XMAS-002",
        nama: "Sari Lestari",
        lokasi: "Lantai 1",
        stamps: 10,
        bonus5Claimed: true,
        bonus10Claimed: false,
        hidden: false,
        notes: "Siap klaim Gratis 3 Gorengan + 1 Risol",
        updatedAt: "2026-12-28"
    }
];

function todayStr(){
    return new Date().toISOString().slice(0, 10);
}

function normalizeMember(m, idx){
    return {
        id: m.id || `GL-XMAS-${String(idx + 1).padStart(3, "0")}`,
        nama: String(m.nama || "Member").trim(),
        lokasi: String(m.lokasi || "-").trim(),
        stamps: Math.max(0, Math.min(10, Number(m.stamps) || 0)),
        bonus5Claimed: Boolean(m.bonus5Claimed),
        bonus10Claimed: Boolean(m.bonus10Claimed),
        hidden: Boolean(m.hidden),
        notes: String(m.notes || ""),
        updatedAt: m.updatedAt || todayStr()
    };
}

function loadMembers(){
    try{
        const raw = localStorage.getItem(STORAGE_KEY);
        if(!raw){
            localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_MEMBERS));
            return DEFAULT_MEMBERS.map(normalizeMember);
        }
        const parsed = JSON.parse(raw);
        if(!Array.isArray(parsed)) return DEFAULT_MEMBERS.map(normalizeMember);
        return parsed.map(normalizeMember);
    }catch{
        return DEFAULT_MEMBERS.map(normalizeMember);
    }
}

let members = loadMembers();

function saveMembers(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(members));
    render();
}

function ensureFilterHiddenOption(){
    const select = document.getElementById("filterStatus");
    if(!select) return;
    if(![...select.options].some(opt => opt.value === "hidden")){
        const opt = document.createElement("option");
        opt.value = "hidden";
        opt.textContent = "Tersembunyi (Hidden)";
        select.appendChild(opt);
    }
}

function getMemberStatus(m){
    const ready5 = m.stamps >= 5 && !m.bonus5Claimed;
    const ready10 = m.stamps >= 10 && !m.bonus10Claimed;
    if(ready5 || ready10) return "ready";
    if(m.bonus5Claimed || m.bonus10Claimed) return "claimed";
    return "active";
}

function renderStats(){
    const visibleMembers = members.filter(m => !m.hidden);
    const total = visibleMembers.length;
    const ready = visibleMembers.filter(m => getMemberStatus(m) === "ready").length;
    const totalStamps = visibleMembers.reduce((sum, m) => sum + Number(m.stamps || 0), 0);
    const hiddenCount = members.filter(m => m.hidden).length;

    document.getElementById("loyaltyStats").innerHTML = `
        <div class="stat-card"><strong>${total}</strong><span>Member Aktif</span></div>
        <div class="stat-card"><strong>${ready}</strong><span>Siap Klaim</span></div>
        <div class="stat-card"><strong>${totalStamps}</strong><span>Total Cap (${hiddenCount} Hidden)</span></div>
    `;
}

function render(){
    ensureFilterHiddenOption();
    renderStats();

    const keyword = document.getElementById("searchMember").value.trim().toLowerCase();
    const filter = document.getElementById("filterStatus").value;
    const grid = document.getElementById("memberGrid");

    const filtered = members.filter(m => {
        const matchText =
            m.nama.toLowerCase().includes(keyword) ||
            m.id.toLowerCase().includes(keyword) ||
            (m.lokasi || "").toLowerCase().includes(keyword);

        const status = getMemberStatus(m);
        let matchFilter = true;

        if(filter === "hidden"){
            matchFilter = Boolean(m.hidden);
        }else if(m.hidden){
            matchFilter = false;
        }else if(filter === "ready"){
            matchFilter = status === "ready";
        }else if(filter === "claimed"){
            matchFilter = m.bonus5Claimed || m.bonus10Claimed;
        }else if(filter === "unclaimed"){
            matchFilter = !m.bonus5Claimed && !m.bonus10Claimed;
        }

        return matchText && matchFilter;
    });

    if(filtered.length === 0){
        grid.innerHTML = `<div class="box" style="grid-column:1/-1;text-align:center;">Belum ada member yang cocok dengan filter.</div>`;
        return;
    }

    grid.innerHTML = filtered.map(m => {
        const status = getMemberStatus(m);
        const statusText =
            status === "ready" ? "🎁 Siap Klaim" :
            status === "claimed" ? "✅ Sudah Klaim" : "🎄 Aktif";

        const slots = Array.from({ length: 10 }, (_, idx) => {
            const num = idx + 1;
            const filled = num <= m.stamps;
            const mark = num === 5 ? "5🎁" : num === 10 ? "10🎄" : String(num);
            return `<div class="stamp-slot ${filled ? "filled" : ""} ${num === 5 || num === 10 ? "milestone" : ""}">${filled ? "✓" : mark}</div>`;
        }).join("");

        return `
            <article class="loyalty-card ${m.hidden ? "is-hidden" : ""}" data-id="${m.id}">
                <div class="card-head">
                    <div class="card-identity">
                        <div class="card-id">${m.id} ${m.hidden ? "• TERSEMBUNYI" : ""}</div>
                        <div class="name-edit-row">
                            <input
                                type="text"
                                class="card-name-input"
                                value="${escapeAttr(m.nama)}"
                                aria-label="Nama member ${escapeAttr(m.id)}"
                                onchange="updateName('${m.id}', this.value)"
                            >
                        </div>
                        <div class="card-loc">📍 ${escapeHtml(m.lokasi || "-")} • ${m.stamps}/10 Cap</div>
                    </div>
                    <span class="status-pill status-${status}">${statusText}</span>
                </div>

                <div class="stamp-board">${slots}</div>

                <div class="bonus-box">
                    <label class="bonus-toggle">
                        <input type="checkbox" ${m.bonus5Claimed ? "checked" : ""} onchange="toggleBonus('${m.id}', 'bonus5Claimed', this.checked)">
                        <span>Cap 5: Gratis 3 Gorengan</span>
                    </label>
                    <label class="bonus-toggle">
                        <input type="checkbox" ${m.bonus10Claimed ? "checked" : ""} onchange="toggleBonus('${m.id}', 'bonus10Claimed', this.checked)">
                        <span>Cap 10: 3 Gorengan + 1 Risol</span>
                    </label>
                </div>

                <div class="card-controls">
                    <button type="button" class="btn-step" onclick="stepStamp('${m.id}', -1)">−1</button>
                    <button type="button" class="btn-step" onclick="stepStamp('${m.id}', 1)">+1 Cap</button>
                    <button type="button" class="btn-hide" onclick="toggleHidden('${m.id}')">${m.hidden ? "Tampilkan" : "Sembunyikan"}</button>
                    <button type="button" class="btn-delete" onclick="deleteMember('${m.id}')">Hapus</button>
                    <button type="button" class="btn-reset" onclick="resetCard('${m.id}')">Reset Kartu</button>
                </div>

                <input
                    type="text"
                    class="card-note"
                    value="${escapeAttr(m.notes || "")}"
                    placeholder="Catatan klaim / tanggal cap..."
                    onchange="updateNote('${m.id}', this.value)"
                >
                <div class="card-meta">Update terakhir: ${m.updatedAt || "-"} • Min. Rp20.000/cap</div>
            </article>
        `;
    }).join("");
}

function escapeHtml(str){
    return String(str)
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll("\"", "&quot;");
}

function escapeAttr(str){
    return escapeHtml(str).replaceAll("'", "&#39;");
}

function updateName(id, value){
    const target = members.find(m => m.id === id);
    if(!target) return;
    const bersih = String(value || "").trim();
    if(!bersih){
        alert("Nama member tidak boleh kosong.");
        render();
        return;
    }
    target.nama = bersih;
    target.updatedAt = todayStr();
    saveMembers();
}

function toggleHidden(id){
    const target = members.find(m => m.id === id);
    if(!target) return;
    target.hidden = !target.hidden;
    target.updatedAt = todayStr();
    saveMembers();
}

function stepStamp(id, delta){
    const target = members.find(m => m.id === id);
    if(!target) return;
    target.stamps = Math.max(0, Math.min(10, Number(target.stamps || 0) + delta));
    target.updatedAt = todayStr();
    saveMembers();
}

function toggleBonus(id, field, checked){
    const target = members.find(m => m.id === id);
    if(!target) return;
    target[field] = Boolean(checked);
    target.updatedAt = todayStr();
    saveMembers();
}

function updateNote(id, value){
    const target = members.find(m => m.id === id);
    if(!target) return;
    target.notes = value.trim();
    target.updatedAt = todayStr();
    saveMembers();
}

function resetCard(id){
    const target = members.find(m => m.id === id);
    if(!target) return;
    if(!confirm(`Reset kartu loyalty ${target.nama} ke 0 cap & belum klaim?`)) return;
    target.stamps = 0;
    target.bonus5Claimed = false;
    target.bonus10Claimed = false;
    target.updatedAt = todayStr();
    saveMembers();
}

function deleteMember(id){
    const target = members.find(m => m.id === id);
    if(!target) return;
    if(!confirm(`Hapus member ${target.nama}?`)) return;
    members = members.filter(m => m.id !== id);
    saveMembers();
}

document.getElementById("addMemberForm").addEventListener("submit", e => {
    e.preventDefault();
    const nama = document.getElementById("newNama").value.trim();
    const lokasi = document.getElementById("newLokasi").value;
    const stamps = Math.max(0, Math.min(10, parseInt(document.getElementById("newStamps").value, 10) || 0));
    if(!nama) return;

    const nextNum = String(members.length + 1).padStart(3, "0");
    members.unshift({
        id: `GL-XMAS-${nextNum}-${Date.now().toString().slice(-3)}`,
        nama,
        lokasi,
        stamps,
        bonus5Claimed: false,
        bonus10Claimed: false,
        hidden: false,
        notes: "",
        updatedAt: todayStr()
    });

    e.target.reset();
    document.getElementById("newStamps").value = "0";
    saveMembers();
});

document.getElementById("searchMember").addEventListener("input", render);
document.getElementById("filterStatus").addEventListener("change", render);

document.getElementById("exportJsonBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(members, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `loyalty-gorengan-legend-${todayStr()}.json`;
    a.click();
    URL.revokeObjectURL(url);
});

document.getElementById("importJsonInput").addEventListener("change", async e => {
    const file = e.target.files?.[0];
    if(!file) return;
    try{
        const text = await file.text();
        const data = JSON.parse(text);
        if(!Array.isArray(data)) throw new Error("Format tidak valid");
        members = data.map(normalizeMember);
        saveMembers();
        alert("Data loyalty card berhasil di-import.");
    }catch{
        alert("File JSON tidak valid.");
    }
    e.target.value = "";
});

document.getElementById("copyRecapBtn").addEventListener("click", () => {
    const recapMembers = members.filter(m => !m.hidden);
    if(recapMembers.length === 0){
        alert("Tidak ada member aktif untuk direkap.");
        return;
    }
    const lines = recapMembers.map(m => {
        const b5 = m.bonus5Claimed ? "Sudah" : "Belum";
        const b10 = m.bonus10Claimed ? "Sudah" : "Belum";
        return `• ${m.nama} (${m.lokasi || "-"}) — ${m.stamps}/10 cap | Bonus 5: ${b5} | Bonus 10: ${b10}`;
    });
    const text = `🎄 REKAP LOYALTY CARD GORENGAN LEGEND 1998 🎁\n${lines.join("\n")}`;
    navigator.clipboard.writeText(text)
        .then(() => alert("Rekap loyalty card (tanpa member tersembunyi) disalin ke clipboard."))
        .catch(() => alert("Gagal menyalin rekap."));
});

render();