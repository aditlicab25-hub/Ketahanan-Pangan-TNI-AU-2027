document.addEventListener("DOMContentLoaded", () => {
    const lanudPerKodau = {
        "KODAU I": [
            "Lanud Halim Perdanakusuma",
            "Lanud Atang Sendjaja",
            "Lanud Suryadarma",
            "Lanud Husein Sastranegara",
            "Lanud Supadio",
            "Lanud Roesmin Nurjadin",
            "Lanud Soewondo",
            "Lanud Sultan Iskandar Muda"
        ],
        "KODAU II": [
            "Lanud Iswahjudi",
            "Lanud Abdulrachman Saleh",
            "Lanud Adisutjipto",
            "Lanud Adi Soemarmo",
            "Lanud Sultan Hasanuddin",
            "Lanud Sam Ratulangi",
            "Lanud El Tari",
            "Lanud Sjamsudin Noor"
        ],
        "KODAU III": [
            "Lanud Manuhua",
            "Lanud Silas Papare",
            "Lanud Pattimura",
            "Lanud J.A. Dimara",
            "Lanud Leo Wattimena",
            "Lanud Yohanis Kapiyau"
        ]
    };

    const STORAGE_KEY = "input_output_pangan_tniau";
    let records = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    const kodauSelect = document.getElementById("kodau");
    const lanudSelect = document.getElementById("lanud");
    const tanggalInput = document.getElementById("tanggal");
    const form = document.getElementById("form-pangan");
    const tbody = document.getElementById("output-tbody");
    const filterKodau = document.getElementById("filter-kodau");
    const filterCari = document.getElementById("filter-cari");

    tanggalInput.valueAsDate = new Date();

    kodauSelect.addEventListener("change", () => {
        const selected = kodauSelect.value;
        lanudSelect.innerHTML = "";
        if (!selected) {
            lanudSelect.disabled = true;
            lanudSelect.innerHTML = '<option value="">-- Pilih KODAU Terlebih Dahulu --</option>';
            return;
        }
        lanudSelect.disabled = false;
        lanudSelect.innerHTML = '<option value="">-- Pilih Lanud --</option>';
        lanudPerKodau[selected].forEach((nama) => {
            const opt = document.createElement("option");
            opt.value = nama;
            opt.textContent = nama;
            lanudSelect.appendChild(opt);
        });
    });

    function saveAndRender() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
        renderOutput();
    }

    function renderOutput() {
        const fKodau = filterKodau.value;
        const fCari = filterCari.value.toLowerCase().trim();

        const filtered = records.filter((item) => {
            const okKodau = fKodau === "ALL" || item.kodau === fKodau;
            const okCari =
                !fCari ||
                item.lanud.toLowerCase().includes(fCari) ||
                item.komoditas.toLowerCase().includes(fCari) ||
                item.pelapor.toLowerCase().includes(fCari);
            return okKodau && okCari;
        });

        const totalLuas = filtered.reduce((sum, r) => sum + Number(r.luas), 0);
        const totalHasil = filtered.reduce((sum, r) => sum + Number(r.hasil), 0);

        document.getElementById("total-luas").textContent = `${totalLuas.toLocaleString("id-ID", { maximumFractionDigits: 2 })} Ha`;
        document.getElementById("total-hasil").textContent = `${totalHasil.toLocaleString("id-ID", { maximumFractionDigits: 2 })} Ton`;

        tbody.innerHTML = "";
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="10" style="text-align:center; padding:16px;">Belum ada data laporan.</td></tr>';
            return;
        }

        filtered.forEach((item, idx) => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${idx + 1}</td>
                <td>${item.tanggal}</td>
                <td><strong>${item.kodau}</strong></td>
                <td>${item.lanud}</td>
                <td>${item.sektor}</td>
                <td>${item.komoditas}</td>
                <td>${Number(item.luas).toLocaleString("id-ID", { maximumFractionDigits: 2 })}</td>
                <td><strong>${Number(item.hasil).toLocaleString("id-ID", { maximumFractionDigits: 2 })}</strong></td>
                <td>${item.pelapor}</td>
                <td><button type="button" class="btn-hapus" data-id="${item.id}">Hapus</button></td>
            `;
            tbody.appendChild(tr);
        });
    }

    form.addEventListener("submit", (e) => {
        e.preventDefault();
        records.unshift({
            id: Date.now(),
            kodau: kodauSelect.value,
            lanud: lanudSelect.value,
            tanggal: tanggalInput.value,
            sektor: document.getElementById("sektor").value,
            komoditas: document.getElementById("komoditas").value.trim(),
            luas: parseFloat(document.getElementById("luas").value) || 0,
            hasil: parseFloat(document.getElementById("hasil").value) || 0,
            pelapor: document.getElementById("pelapor").value.trim()
        });

        saveAndRender();
        form.reset();
        tanggalInput.valueAsDate = new Date();
        lanudSelect.disabled = true;
        lanudSelect.innerHTML = '<option value="">-- Pilih KODAU Terlebih Dahulu --</option>';
    });

    tbody.addEventListener("click", (e) => {
        if (e.target.classList.contains("btn-hapus")) {
            const id = Number(e.target.dataset.id);
            records = records.filter((r) => r.id !== id);
            saveAndRender();
        }
    });

    filterKodau.addEventListener("change", renderOutput);
    filterCari.addEventListener("input", renderOutput);

    renderOutput();
});