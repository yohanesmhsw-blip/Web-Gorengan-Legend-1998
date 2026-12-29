let cart = {};

function rupiah(angka){
    return new Intl.NumberFormat("id-ID", {
        style:"currency",
        currency:"IDR",
        minimumFractionDigits:0
    }).format(angka);
}

function tampilkanMenu(){
    const container = document.getElementById("menuContainer");
    container.innerHTML = "";

    menu.forEach((item, index) => {
        cart[index] = 0;

        container.innerHTML += `
            <div class="menu-card">
                <div class="menu-image">
                    <img src="${item.gambar}" alt="${item.nama}">
                </div>
                <h3>${item.nama}</h3>
                <div class="price">${rupiah(item.harga)}</div>
                <div class="quantity">
                    <button type="button" onclick="kurangi(${index})">−</button>
                    <input
                        type="number"
                        id="jumlah-${index}"
                        class="qty-input"
                        min="0"
                        max="999"
                        step="1"
                        value="0"
                        aria-label="Jumlah ${item.nama}"
                        oninput="ubahJumlah(${index}, this.value)"
                        onblur="normalisasiQty(${index}, this)"
                    >
                    <button type="button" onclick="tambah(${index})">+</button>
                </div>
            </div>
        `;
    });
}

function ubahJumlah(index, nilai){
    const bersih = String(nilai).replace(/[^\d]/g, "");
    const angka = bersih === "" ? 0 : Math.min(999, parseInt(bersih, 10));

    cart[index] = Number.isNaN(angka) ? 0 : angka;
    updateCart(index);
}

function normalisasiQty(index, inputEl){
    const jumlah = cart[index] || 0;
    inputEl.value = jumlah;
}

function tambah(index){
    cart[index] = Math.min(999, (cart[index] || 0) + 1);
    updateCart();
}

function kurangi(index){
    if((cart[index] || 0) > 0){
        cart[index]--;
    }
    updateCart();
}

function updateCart(skipIndex = -1){
    let total = 0;
    let html = "";
    let adaPesanan = false;

    menu.forEach((item, index) => {
        const jumlah = cart[index] || 0;
        const inputEl = document.getElementById(`jumlah-${index}`);

        if(inputEl && index !== skipIndex && document.activeElement !== inputEl){
            inputEl.value = jumlah;
        }

        if(jumlah > 0){
            adaPesanan = true;
            const subtotal = item.harga * jumlah;
            total += subtotal;
            html += `
                <div class="cart-item">
                    <span>${item.nama} × ${jumlah}</span>
                    <strong>${rupiah(subtotal)}</strong>
                </div>
            `;
        }
    });

    if(!adaPesanan){
        html = `<div class="empty-cart">🎄 Belum ada pesanan 🎁</div>`;
    }

    document.getElementById("cartItems").innerHTML = html;
    document.getElementById("cartTotal").textContent = rupiah(total);
    updateFloatingCart();
}

function updateFloatingCart(){
    let jumlahItem = 0;
    let total = 0;

    Object.keys(cart).forEach(index => {
        const jumlah = cart[index] || 0;
        const item = menu[index];
        if(!item) return;

        jumlahItem += jumlah;
        total += jumlah * item.harga;
    });

    document.getElementById("floatingCartCount").textContent = jumlahItem + " item";
    document.getElementById("floatingCartTotal").textContent = rupiah(total);

    const floatingCart = document.querySelector(".floating-cart");
    if(floatingCart){
        floatingCart.classList.remove("cart-updated");
    }
}

function scrollToCart(){
    const cartElement = document.getElementById("cartItems");
    if(cartElement){
        cartElement.scrollIntoView({ behavior:"smooth", block:"center" });
    }
}

function tanggalSekarang(){
    const sekarang = new Date();
    const tanggal = sekarang.toLocaleDateString("id-ID", {
        weekday:"long",
        day:"numeric",
        month:"long",
        year:"numeric"
    });
    const waktu = sekarang.toLocaleTimeString("id-ID", {
        hour:"2-digit",
        minute:"2-digit"
    });

    document.getElementById("tanggalPemesanan").innerText = tanggal;
    document.getElementById("waktuPemesanan").innerText = waktu;
}

function setTanggalMinimum(){
    const sekarang = new Date();
    const tahun = sekarang.getFullYear();
    const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
    const hari = String(sekarang.getDate()).padStart(2, "0");
    const tanggalHariIni = `${tahun}-${bulan}-${hari}`;

    const input = document.getElementById("tanggalPesanan");
    input.min = tanggalHariIni;
    input.value = tanggalHariIni;
}

function kirimWhatsApp(){
    const nama = document.getElementById("nama").value.trim();
    const lantai = document.getElementById("lantai").value;
    const tanggalPesanan = document.getElementById("tanggalPesanan").value;
    const jamPesanan = document.getElementById("jamPesanan").value;
    const catatan = document.getElementById("catatan").value.trim();

    if(!nama){ alert("Silakan masukkan nama pemesan."); document.getElementById("nama").focus(); return; }
    if(!lantai){ alert("Silakan pilih lantai / lokasi."); document.getElementById("lantai").focus(); return; }
    if(!tanggalPesanan){ alert("Silakan pilih tanggal pesanan."); return; }
    if(!jamPesanan){ alert("Silakan pilih jam pesanan."); return; }

    let daftarPesanan = [];
    let total = 0;

    menu.forEach((item, index) => {
        const jumlah = cart[index] || 0;
        if(jumlah > 0){
            const subtotal = item.harga * jumlah;
            total += subtotal;
            daftarPesanan.push(`${item.nama} x${jumlah} = ${rupiah(subtotal)}`);
        }
    });

    if(daftarPesanan.length === 0){
        alert("Silakan pilih minimal satu menu sebelum melanjutkan.");
        return;
    }

    const tanggalFormat = new Date(tanggalPesanan + "T00:00:00").toLocaleDateString("id-ID", {
        day:"numeric",
        month:"long",
        year:"numeric"
    });

    let pesan =
`🎄 GORENGAN LEGEND 1998 🎁
✦ CHRISTMAS EDITION 2026 ✦

DETAIL PESANAN
--------------------------------
👤 Nama        : ${nama}
📍 Lokasi      : ${lantai}
📅 Tanggal     : ${tanggalFormat}
⏰ Jam Pesanan : ${jamPesanan}

MENU PESANAN
--------------------------------
${daftarPesanan.join("\n")}

--------------------------------
🛒 TOTAL       : ${rupiah(total)}

💳 Pembayaran dilakukan melalui QRIS.`;

    if(catatan){
        pesan += `\n\n📝 Catatan : ${catatan}`;
    }

    const linkGrupWhatsApp = "https://chat.whatsapp.com/L1XoZsEAYhXF5wIJOjAuB7";

    navigator.clipboard.writeText(pesan)
        .then(() => {
            alert("🎄 Detail pesanan sudah disalin!\n\nWhatsApp akan dibuka. Silakan masuk ke grup, lalu tekan Ctrl + V dan kirim. 🎁");
            window.open(linkGrupWhatsApp, "_blank");
        })
        .catch(() => {
            alert("Gagal menyalin detail pesanan secara otomatis.");
            window.open(linkGrupWhatsApp, "_blank");
        });
}

function bukaModalStok(){
    const modal = document.getElementById("stockModal");
    if(!modal) return;
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
}

function tutupModalStok(){
    const modal = document.getElementById("stockModal");
    if(!modal) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
}

function bukaLinkGoFood(e){
    e.preventDefault();
    const url = "https://gofood.co.id/pontianak/restaurant/gorengan-legend-1998-pontianak-kota-1dd54309-586c-48f7-bd66-08332c75e84f";
    const tabBaru = window.open(url, "_blank", "noopener,noreferrer");

    if(!tabBaru){
        window.location.href = url;
    }

    setTimeout(tutupModalStok, 150);
}

document.getElementById("stockModal")?.addEventListener("click", e => {
    if(e.target.id === "stockModal") tutupModalStok();
});

document.addEventListener("keydown", e => {
    if(e.key === "Escape") tutupModalStok();
});

tampilkanMenu();
updateCart();
tanggalSekarang();
setTanggalMinimum();
setInterval(tanggalSekarang, 60000);