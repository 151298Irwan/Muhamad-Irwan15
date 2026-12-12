$(document).ready(function () {
  const STORAGE_KEY = 'bridge_media_data';
  let allData = [];

  /* ====================================================================
     1) AJAX — Ambil paket.json via $.get() + FALLBACK data inline
     [KRITERIA WAJIB #6]
     ==================================================================== */

  // Data cadangan jika paket.json tidak tersedia / gagal dimuat
  const FALLBACK_PAKET = [
    {
      nama: "Home 10 Mbps",
      harga: "Rp 200.000 / bulan",
      kecepatan: "10 Mbps",
      deskripsi: "Cocok untuk 1–3 perangkat, browsing & streaming ringan."
    },
    {
      nama: "Home 20 Mbps",
      harga: "Rp 300.000 / bulan",
      kecepatan: "20 Mbps",
      deskripsi: "Ideal untuk keluarga kecil, streaming HD dan WFH."
    },
    {
      nama: "Home 50 Mbps",
      harga: "Rp 450.000 / bulan",
      kecepatan: "50 Mbps",
      deskripsi: "Streaming 4K, gaming online, multi-device."
    },
    {
      nama: "Bisnis 100 Mbps",
      harga: "Rp 900.000 / bulan",
      kecepatan: "100 Mbps",
      deskripsi: "Koneksi prioritas untuk kantor & UMKM."
    }
  ];

  $.get('paket.json')
    .done(function (data) {
      renderPaket(data);
      $('#paketMessage')
        .html('<span style="color:#2a9d8f;font-weight:600">✅ Data paket berhasil dimuat via AJAX.</span>')
        .hide().fadeIn(400);
    })
    .fail(function (xhr, status, err) {
      // Tampilkan pesan error (kriteria AJAX), TAPI tetap render data cadangan
      $('#paketMessage')
        .html(
          '<span style="color:#e76f51;font-weight:600">' +
          '' +
          '</span>'
        )
        .hide().fadeIn(400);

      console.warn('AJAX paket.json gagal:', status, err, xhr.status);
      renderPaket(FALLBACK_PAKET); // fallback agar UI tetap terisi
    });

  function renderPaket(list) {
    const $c = $('#paketContainer').empty();
    list.forEach(function (p) {
      const $card = $('<article>').addClass('paket-card');
      $card.append($('<h3>').text(p.nama));
      $card.append($('<p>').addClass('harga').text(p.harga));
      $card.append($('<p>').text('Kecepatan: ' + p.kecepatan));
      $card.append($('<p>').text(p.deskripsi));
      $c.append($card); // [KRITERIA jQuery #5: .append()]
    });
  }

  /* ====================================================================
     2) LOAD DATA dari localStorage
     ==================================================================== */
  function getData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
  }
  function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  allData = getData();
  renderTable(allData);
  updateTotal();

  /* ====================================================================
     3) FORM — Validasi & Submit  [KRITERIA #2 & #4]
     ==================================================================== */
  function validateField(id, value) {
    switch (id) {
      case 'nama':
        if (!value) return 'Nama wajib diisi.';
        if (value.length < 3) return 'Nama minimal 3 karakter.';
        return '';
      case 'email':
        if (!value) return 'Email wajib diisi.';
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailRe.test(value)) return 'Format email tidak valid (contoh@mail.com).';
        return '';
      case 'telepon':
        if (!value) return 'Nomor telepon wajib diisi.';
        // harus angka, 10–13 digit, diawali 0 atau +62
        const telRe = /^(\+62|62|0)8[0-9]{8,11}$/;
        if (!telRe.test(value)) return 'Nomor telepon harus 10–13 digit, diawali 08.';
        return '';
      case 'paket':
        return value ? '' : 'Pilih paket internet.';
      case 'kategori':
        return value ? '' : 'Pilih kategori.';
      case 'pesan':
        if (!value) return 'Pesan wajib diisi.';
        if (value.length < 10) return 'Pesan minimal 10 karakter.';
        return '';
      default: return '';
    }
  }

  function setFieldError(id, msg) {
    const $input = $('#' + id);
    const $err = $('#err-' + id);
    if (msg) {
      $input.addClass('invalid');
      $err.text(msg).hide().fadeIn(200);
    } else {
      $input.removeClass('invalid');
      $err.text('');
    }
  }

  function validateForm() {
    const fields = ['nama','email','telepon','paket','kategori','pesan'];
    let valid = true;

    // Perulangan dengan continue — hanya proses field yang invalid
    for (let i = 0; i < fields.length; i++) {
      const f = fields[i];
      const val = $('#' + f).val().trim();
      const err = validateField(f, val);
      setFieldError(f, err);
      if (err) {
        valid = false;
        // tidak break — tampilkan semua error sekaligus
        continue;
      }
    }
    return valid;
  }

  // event 'input' dan 'change' untuk validasi realtime
  ['nama','email','telepon','pesan'].forEach(function (f) {
    $('#' + f).on('input', function () {
      const val = $(this).val().trim();
      setFieldError(f, validateField(f, val));
    });
  });
  ['paket','kategori'].forEach(function (f) {
    $('#' + f).on('change', function () {
      setFieldError(f, validateField(f, $(this).val().trim()));
    });
  });

  // SUBMIT — menggunakan event handling jQuery + preventDefault
  $('#feedbackForm').on('submit', function (e) {
    e.preventDefault(); // [KRITERIA #2]

    if (!validateForm()) {
      showMessage('⚠️ Periksa kembali isian yang salah.', 'error');
      return;
    }

    const newItem = {
      id: 'fb_' + Date.now() + '_' + Math.random().toString(36).slice(2,8),
      nama: $('#nama').val().trim(),
      email: $('#email').val().trim(),
      telepon: $('#telepon').val().trim(),
      paket: $('#paket').val(),
      kategori: $('#kategori').val(),
      pesan: $('#pesan').val().trim(),
      tanggal: new Date().toLocaleString('id-ID', {
        day:'2-digit', month:'2-digit', year:'numeric',
        hour:'2-digit', minute:'2-digit'
      }).replace(/\./g,':')
    };

    allData.push(newItem);
    saveData(allData);
    renderTable(allData);
    updateTotal();

    $(this)[0].reset();
    $('.error').text('');
    $('input,select,textarea').removeClass('invalid');
    showMessage('✅ Data berhasil disimpan!', 'success');
  });

  /* ====================================================================
     4) RENDER TABEL — DOM native + jQuery append  [KRITERIA #3 & #4]
     ==================================================================== */
  function renderTable(list) {
    const tbody = document.getElementById('feedbackBody'); // DOM
    tbody.innerHTML = ''; // hapus isi

    if (!list.length) {
      const tr = document.createElement('tr');
      tr.className = 'empty-row';
      tr.innerHTML = '<td colspan="9">Belum ada data.</td>';
      tbody.appendChild(tr);
      return;
    }

    // Array + perulangan dengan continue (skip data tidak valid)
    list.forEach(function (item, i) {
      if (!item.nama) return; // continue setara: skip baris kosong

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${i + 1}</td>
        <td>${escapeHtml(item.nama)}</td>
        <td>${escapeHtml(item.email)}</td>
        <td>${escapeHtml(item.telepon)}</td>
        <td>${escapeHtml(item.paket)}</td>
        <td>${escapeHtml(item.kategori)}</td>
        <td>${escapeHtml(item.pesan)}</td>
        <td>${escapeHtml(item.tanggal)}</td>
        <td><button class="btn-delete" data-id="${item.id}">🗑️ Hapus</button></td>
      `;
      tbody.appendChild(tr); // DOM append
    });
  }

  /* ====================================================================
     5) HAPUS — event delegation .on()  [KRITERIA #5]
     ==================================================================== */
  $('#feedbackBody').on('click', '.btn-delete', function () {
    const id = $(this).data('id');
    if (!confirm('Yakin ingin menghapus data ini?')) return;

    // perulangan dengan break — cari index
    let foundIdx = -1;
    for (let i = 0; i < allData.length; i++) {
      if (allData[i].id === id) { foundIdx = i; break; }
    }
    if (foundIdx === -1) return;

    // jQuery .remove() — hapus baris dari DOM sebelum data di-render ulang
    $(this).closest('tr').remove(); // [KRITERIA jQuery #5]

    allData.splice(foundIdx, 1);
    saveData(allData);
    renderTable(allData);
    updateTotal();
    showMessage('🗑️ Data berhasil dihapus!', 'success');
  });

  /* ====================================================================
     6) DOWNLOAD CSV & JSON
     ==================================================================== */
  $('#btnDownloadCSV').on('click', function () {
    if (!allData.length) return alert('Tidak ada data untuk diunduh.');
    const headers = ['No','Nama','Email','Telepon','Paket','Kategori','Pesan','Tanggal'];
    let csv = headers.join(';') + '\n';
    allData.forEach(function (item, i) {
      const row = [
        i + 1, item.nama, item.email, item.telepon,
        item.paket, item.kategori, item.pesan, item.tanggal
      ].map(function (v) {
        return '"' + String(v ?? '').replace(/"/g, '""') + '"';
      });
      csv += row.join(';') + '\n';
    });
    const blob = new Blob(['\uFEFF' + csv], { type:'text/csv;charset=utf-8;' });
    downloadBlob(blob, 'kritik-saran-bridge-' + dateStamp() + '.csv');
    showMessage('⬇️ CSV berhasil diunduh!', 'success');
  });

  $('#btnDownloadJSON').on('click', function () {
    if (!allData.length) return alert('Tidak ada data untuk diunduh.');
    const blob = new Blob(
      [JSON.stringify(allData, null, 2)],
      { type:'application/json' }
    );
    downloadBlob(blob, 'kritik-saran-bridge-' + dateStamp() + '.json');
    showMessage('⬇️ JSON berhasil diunduh!', 'success');
  });

  /* ====================================================================
     7) SEARCH (keyup) + REFRESH
     ==================================================================== */
  $('#searchInput').on('keyup', function () {
    const kw = $(this).val().toLowerCase();
    const filtered = allData.filter(function (item) {
      return (item.nama + item.email + item.pesan + item.kategori + item.paket)
        .toLowerCase().includes(kw);
    });
    renderTable(filtered);
  });

  $('#btnRefresh').on('click', function () {
    $('#searchInput').val('');
    allData = getData();
    renderTable(allData);
    updateTotal();
    showMessage('🔄 Data dimuat ulang.', 'success');
  });

  /* ====================================================================
     8) addEventListener() NATIVE  [KRITERIA #4]
     ==================================================================== */
  // Efek hover pada card paket (event mouseenter/mouseleave)
  $(document).on('mouseenter', '.paket-card', function () {
    $(this).css('transform', 'translateY(-6px) scale(1.02)');
  }).on('mouseleave', '.paket-card', function () {
    $(this).css('transform', 'translateY(0) scale(1)');
  });

  // Native addEventListener untuk highlight nav aktif
  document.querySelectorAll('nav a').forEach(function (link) {
    link.addEventListener('click', function () {
      document.querySelectorAll('nav a').forEach(function (l) {
        l.style.background = 'transparent';
      });
      this.style.background = 'rgba(255,255,255,.35)';
    });
  });

  // Native keydown: Esc untuk clear search
  document.getElementById('searchInput').addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      this.value = '';
      renderTable(allData);
    }
  });

  /* ====================================================================
     9) HELPERS
     ==================================================================== */
  function updateTotal() { $('#totalData').text(allData.length); }

  function showMessage(msg, type) {
    $('#message')
      .stop(true, true)
      .removeClass('success error')
      .addClass(type)
      .text(msg) // [KRITERIA jQuery: .text()]
      .hide()
      .fadeIn(250)
      .delay(2500)
      .fadeOut(400); // [KRITERIA jQuery: efek]
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function dateStamp() {
    const d = new Date();
    const pad = n => String(n).padStart(2,'0');
    return d.getFullYear() + pad(d.getMonth()+1) + pad(d.getDate()) +
           '-' + pad(d.getHours()) + pad(d.getMinutes());
  }
});