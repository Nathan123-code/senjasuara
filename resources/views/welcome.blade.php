<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="Daftar tiket untuk konser Senja Suara Festival.">
        <meta name="supabase-url" content="{{ config('services.supabase.url', '') }}">
        <meta name="supabase-anon-key" content="{{ config('services.supabase.anon_key', '') }}">
        <title>Senja Suara Festival — Form Pendaftaran Tiket</title>

        @vite(['resources/css/app.css', 'resources/js/app.js'])
    </head>
    <body>
        <main class="page-shell">
            <header class="site-header">
                <a class="brand" href="{{ url('/') }}" aria-label="Senja Suara Festival">
                    <span class="brand-mark">SS</span>
                    <span>Senja Suara</span>
                </a>
                <div class="header-actions">
                    <a class="header-link" href="#detail-acara">Detail acara <span aria-hidden="true">↗</span></a>
                    <span id="auth-user-name" class="header-user" hidden></span>
                    <button id="auth-login-trigger" class="header-login" type="button">Masuk</button>
                </div>
            </header>

            <section class="hero" id="detail-acara">
                <div class="hero-copy">
                    <div class="eyebrow"><span class="live-dot"></span> Pendaftaran dibuka</div>
                    <h1>Feel the Sound.<br><em>Absolute Cinema.</em></h1>
                    <p class="hero-description">Rayakan musik, teman, dan momen yang tidak akan terulang di festival musik paling hangat tahun ini.</p>

                    <div class="event-meta">
                        <div class="meta-item">
                            <span class="meta-icon" aria-hidden="true">✦</span>
                            <div><small>Tanggal</small><strong>Sabtu, 24 Agustus 2024</strong></div>
                        </div>
                        <div class="meta-item">
                            <span class="meta-icon" aria-hidden="true">⌖</span>
                            <div><small>Lokasi</small><strong>Lapangan Renon, Bali</strong></div>
                        </div>
                    </div>

                    <div class="artist-strip">
                        <span>Line up pilihan</span>
                        <strong>Hindia</strong><i></i><strong>Raisa</strong><i></i><strong>Reality Club</strong>
                    </div>
                </div>

                <div class="registration-card" id="daftar">
                    <div class="card-heading">
                        <div>
                            <span class="card-kicker">Amankan tempatmu</span>
                            <h2>Daftar sekarang</h2>
                        </div>
                        <span class="step-badge">01 <span>/ 01</span></span>
                    </div>

                    @if (session('success'))
                        <p role="status">{{ session('success') }}</p>
                    @endif

                    <form method="POST" action="{{ route('registrations.store') }}">
                        @csrf
                        <div id="saved-identity" class="saved-identity" hidden>
                            <p>Data pendaftar terakhir tersedia di perangkat ini.</p>
                            <button type="button" id="use-saved-identity">Gunakan data terakhir</button>
                            <button type="button" id="clear-saved-identity">Hapus data tersimpan</button>
                        </div>
                        <div class="field-grid">
                            <label class="field full-field">
                                <span>Nama lengkap</span>
                                <input type="text" name="name" value="{{ old('name') }}" placeholder="Contoh: Naya Putri" autocomplete="name" required>
                                @error('name')<small class="field-error">{{ $message }}</small>@enderror
                            </label>
                            <label class="field">
                                <span>Email aktif</span>
                                <input type="email" name="email" value="{{ old('email') }}" placeholder="naya@email.com" autocomplete="email" required>
                                @error('email')<small class="field-error">{{ $message }}</small>@enderror
                            </label>
                            <label class="field">
                                <span>Nomor WhatsApp</span>
                                <input type="tel" name="phone" value="{{ old('phone') }}" placeholder="08xx xxxx xxxx" autocomplete="tel" required>
                                @error('phone')<small class="field-error">{{ $message }}</small>@enderror
                            </label>
                        </div>

                        <fieldset class="ticket-options">
                            <legend>Pilih jenis tiket</legend>
                            <label class="ticket-option">
                                <input type="radio" name="ticket_type" value="early-bird" data-price="150000" @checked(old('ticket_type', 'early-bird') === 'early-bird')>
                                <span class="ticket-content"><strong>Early Bird</strong><small>Terbatas • Akses festival</small></span>
                                <span class="ticket-price">Rp150K</span>
                            </label>
                            <label class="ticket-option">
                                <input type="radio" name="ticket_type" value="presale" data-price="250000" @checked(old('ticket_type') === 'presale')>
                                <span class="ticket-content"><strong>Presale 2</strong><small>Akses festival + lanyard</small></span>
                                <span class="ticket-price">Rp250K</span>
                            </label>
                            <label class="ticket-option">
                                <input type="radio" name="ticket_type" value="vip" data-price="500000" @checked(old('ticket_type') === 'vip')>
                                <span class="ticket-content"><strong>VIP Experience</strong><small>Fast lane + area eksklusif</small></span>
                                <span class="ticket-price">Rp500K</span>
                            </label>
                        </fieldset>

                        <div class="form-footer">
                            <label class="quantity-control">
                                <span>Jumlah</span>
                                <span class="quantity-input">
                                    <input type="number" name="quantity" value="{{ old('quantity', 1) }}" min="1" max="10" required aria-label="Jumlah tiket">
                                </span>
                            </label>
                            <div class="total">
                                <span>Total pembayaran</span>
                                <strong id="total-price">Rp150.000</strong>
                            </div>
                        </div>

                        <label class="consent">
                            <input type="checkbox" name="consent" value="1" required @checked(old('consent'))>
                            <span>Saya menyetujui <a href="#syarat">syarat &amp; ketentuan</a> pendaftaran.</span>
                        </label>
                        <label class="remember-identity">
                            <input type="checkbox" id="remember-identity" name="remember_identity" value="1">
                            <span>Ingat nama, email, dan nomor WhatsApp saya di perangkat ini</span>
                        </label>
                        @error('ticket_type')<small class="field-error">{{ $message }}</small>@enderror
                        @error('quantity')<small class="field-error">{{ $message }}</small>@enderror
                        @error('consent')<small class="field-error">{{ $message }}</small>@enderror
                        <button class="submit-button" type="submit">Lanjut ke pembayaran <span aria-hidden="true">→</span></button>
                    </form>
                </div>
            </section>

            <section id="buku-pesan" class="guestbook-section">
                <div class="guestbook-heading">
                    <div>
                        <span class="card-kicker">Cerita dari penonton</span>
                        <h2>Ucapan Senja Suara</h2>
                        <p>Bagikan kesan dan ceritamu bersama teman-teman festival.</p>
                    </div>
                    <span class="guestbook-mark" aria-hidden="true">✦</span>
                </div>

                <div class="guestbook-layout">
                    <div class="auth-card">
                        <div id="login-prompt" class="login-prompt">
                            <strong>Ingin ikut berbagi?</strong>
                            <p>Masuk atau buat akun untuk menulis, mengubah, dan menghapus ucapan milikmu.</p>
                        </div>
                        <form id="auth-form" class="auth-form">
                            <button id="google-auth" class="google-auth-button" type="button">
                                <svg class="google-auth-mark" aria-hidden="true" viewBox="0 0 48 48">
                                    <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.651 4.657-6.08 8-11.303 8-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 12.955 4 4 12.955 4 24s8.955 20 20 20 20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
                                    <path fill="#FF3D00" d="M6.306 14.691l6.571 4.819C14.463 15.108 18.79 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4 16.318 4 9.656 8.337 6.306 14.691z" />
                                    <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.204l-6.19-5.238C29.11 35.091 26.715 36 24 36c-5.202 0-9.529-3.108-11.123-7.49l-6.571 5.063C9.656 39.663 16.318 44 24 44z" />
                                    <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.235-2.231 4.166-4.084 5.558l6.19 5.238C41.222 35.214 44 29.997 44 24c0-1.341-.138-2.65-.389-3.917z" />
                                </svg>
                                Lanjutkan dengan Google
                            </button>
                            <div class="auth-divider"><span>atau gunakan email</span></div>
                            <label id="auth-name-field" class="field" hidden>
                                <span>Nama</span>
                                <input id="auth-name" name="name" type="text" maxlength="80" autocomplete="name" placeholder="Nama yang ditampilkan">
                            </label>
                            <label class="field">
                                <span>Email</span>
                                <input name="email" type="email" autocomplete="email" placeholder="nama@email.com" required>
                            </label>
                            <label class="field">
                                <span>Kata sandi</span>
                                <input name="password" type="password" autocomplete="current-password" placeholder="Minimal 6 karakter" required>
                            </label>
                            <button id="auth-submit" class="submit-button" name="submit" type="submit">Masuk</button>
                            <button id="auth-mode-toggle" class="text-button auth-mode-toggle" type="button">Belum punya akun? Daftar</button>
                        </form>
                        <div id="auth-user" class="auth-user" hidden>
                            <p id="auth-user-name-display"></p>
                            <button id="auth-logout" class="text-button" type="button">Keluar</button>
                        </div>
                        <p id="auth-feedback" class="inline-feedback" role="status" aria-live="polite"></p>
                    </div>

                    <div class="messages-panel">
                        <form id="message-form" class="message-form" hidden>
                            <label class="field" for="message-content">
                                <span>Tulis ucapanmu</span>
                                <textarea id="message-content" name="content" maxlength="500" required placeholder="Apa momen favoritmu di Senja Suara?"></textarea>
                            </label>
                            <button id="message-submit" class="submit-button" name="submit" type="submit">Kirim ucapan <span aria-hidden="true">→</span></button>
                            <p id="message-feedback" class="inline-feedback" role="status" aria-live="polite"></p>
                        </form>
                        <p id="message-status" class="message-status" role="status" aria-live="polite">Memuat ucapan...</p>
                        <div id="message-list" class="message-list" aria-live="polite"></div>
                    </div>
                </div>
            </section>

            <footer class="page-footer">
                <span>© 2024 Senja Suara Festival</span>
                <span class="footer-note"><span class="secure-icon">✓</span> Pembayaran aman &amp; terpercaya</span>
            </footer>
        </main>
    </body>
</html>
