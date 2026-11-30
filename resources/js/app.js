import { supabase } from './supabaseClient';

const identityStorageKey = 'senja-suara-registration-identity';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form[action*="/registrations"]');
    const savedIdentity = document.querySelector('#saved-identity');
    const useSavedIdentityButton = document.querySelector('#use-saved-identity');
    const clearSavedIdentityButton = document.querySelector('#clear-saved-identity');
    const rememberIdentity = document.querySelector('#remember-identity');

    if (!form || !savedIdentity || !useSavedIdentityButton || !clearSavedIdentityButton || !rememberIdentity) {
        return;
    }

    const getSavedIdentity = () => {
        try {
            const saved = window.localStorage.getItem(identityStorageKey);

            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    };

    const saved = getSavedIdentity();

    if (saved?.name && saved?.email && saved?.phone) {
        savedIdentity.hidden = false;
    }

    useSavedIdentityButton.addEventListener('click', () => {
        const identity = getSavedIdentity();

        if (!identity) {
            savedIdentity.hidden = true;
            return;
        }

        form.elements.name.value = identity.name;
        form.elements.email.value = identity.email;
        form.elements.phone.value = identity.phone;
        rememberIdentity.checked = true;
    });

    clearSavedIdentityButton.addEventListener('click', () => {
        window.localStorage.removeItem(identityStorageKey);
        savedIdentity.hidden = true;
        rememberIdentity.checked = false;
    });

    form.addEventListener('submit', () => {
        if (!rememberIdentity.checked) {
            return;
        }

        window.localStorage.setItem(identityStorageKey, JSON.stringify({
            name: form.elements.name.value,
            email: form.elements.email.value,
            phone: form.elements.phone.value,
        }));
    });

    initializeGuestbook();
});

function initializeGuestbook() {
    const authForm = document.querySelector('#auth-form');
    const authNameField = document.querySelector('#auth-name-field');
    const authNameInput = document.querySelector('#auth-name');
    const authSubmitButton = document.querySelector('#auth-submit');
    const googleAuthButton = document.querySelector('#google-auth');
    const authModeButton = document.querySelector('#auth-mode-toggle');
    const authFeedback = document.querySelector('#auth-feedback');
    const authUser = document.querySelector('#auth-user');
    const authUserName = document.querySelector('#auth-user-name');
    const authUserNameDisplay = document.querySelector('#auth-user-name-display');
    const loginTrigger = document.querySelector('#auth-login-trigger');
    const logoutButton = document.querySelector('#auth-logout');
    const loginPrompt = document.querySelector('#login-prompt');
    const messageForm = document.querySelector('#message-form');
    const messageSubmitButton = document.querySelector('#message-submit');
    const messageInput = document.querySelector('#message-content');
    const messageFeedback = document.querySelector('#message-feedback');
    const messageList = document.querySelector('#message-list');
    const messageStatus = document.querySelector('#message-status');
    const messages = new Map();
    const deletedMessageIds = new Set();
    let authMode = 'login';
    let currentUser = null;
    let channel = null;
    let hasLoadedMessages = false;

    if (!authForm || !messageForm || !messageList || !messageStatus) {
        return;
    }

    const setFeedback = (element, message, isError = false) => {
        element.textContent = message;
        element.classList.toggle('is-error', isError);
    };

    const getUserDisplayName = (user) => {
        const name = user?.user_metadata?.name || user?.user_metadata?.full_name;

        return typeof name === 'string' && name.trim()
            ? name.trim()
            : user?.email || 'Pengunjung';
    };

    if (!supabase) {
        authForm.hidden = true;
        loginTrigger.hidden = true;
        setFeedback(authFeedback, 'Fitur buku pesan belum aktif. Atur VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY untuk menggunakannya.', true);
        setFeedback(messageStatus, 'Buku pesan belum dapat dimuat karena konfigurasi Supabase belum tersedia.', true);

        return;
    }

    supabase.rpc('record_page_view').then(({ error }) => {
        if (error) {
            console.error('Gagal mencatat page view:', error);
        }
    });

    const updateAuthUi = (user) => {
        currentUser = user;
        const signedIn = Boolean(user);
        const displayName = getUserDisplayName(user);

        authForm.hidden = signedIn;
        authUser.hidden = !signedIn;
        loginPrompt.hidden = signedIn;
        messageForm.hidden = !signedIn;
        loginTrigger.hidden = signedIn;
        authUserName.hidden = !signedIn;
        authUserName.textContent = signedIn ? `Masuk sebagai ${displayName}` : '';
        authUserNameDisplay.textContent = signedIn ? `Masuk sebagai ${displayName}` : '';
        renderMessages();
    };

    const setAuthMode = (mode) => {
        authMode = mode;
        const isRegister = authMode === 'register';

        authNameField.hidden = !isRegister;
        authNameInput.required = isRegister;
        authForm.elements.password.autocomplete = isRegister ? 'new-password' : 'current-password';
        authSubmitButton.textContent = isRegister ? 'Buat akun' : 'Masuk';
        authModeButton.textContent = isRegister ? 'Sudah punya akun? Masuk' : 'Belum punya akun? Daftar';
        setFeedback(authFeedback, '');
    };

    const renderMessages = () => {
        messageList.replaceChildren();

        const orderedMessages = [...messages.values()].sort((first, second) => (
            new Date(second.created_at).getTime() - new Date(first.created_at).getTime()
        ));

        if (orderedMessages.length === 0) {
            const emptyMessage = document.createElement('p');
            emptyMessage.className = 'message-empty';
            emptyMessage.textContent = 'Belum ada ucapan. Jadilah yang pertama berbagi cerita.';
            messageList.append(emptyMessage);

            return;
        }

        orderedMessages.forEach((message) => {
            messageList.append(createMessageCard(message));
        });
    };

    const createMessageCard = (message) => {
        const article = document.createElement('article');
        article.className = 'message-card';

        const header = document.createElement('div');
        header.className = 'message-header';

        const author = document.createElement('strong');
        author.className = 'message-author';
        author.textContent = message.name;

        const createdAt = document.createElement('time');
        createdAt.className = 'message-date';
        createdAt.dateTime = message.created_at;
        createdAt.textContent = new Intl.DateTimeFormat('id-ID', {
            dateStyle: 'medium',
            timeStyle: 'short',
        }).format(new Date(message.created_at));

        header.append(author, createdAt);

        const content = document.createElement('p');
        content.className = 'message-content';
        content.textContent = message.content;
        article.append(header, content);

        if (currentUser?.id === message.user_id) {
            const actions = document.createElement('div');
            actions.className = 'message-actions';

            const editButton = document.createElement('button');
            editButton.className = 'text-button';
            editButton.type = 'button';
            editButton.textContent = 'Ubah';
            editButton.addEventListener('click', () => {
                showMessageEditor(article, message);
            });

            const deleteButton = document.createElement('button');
            deleteButton.className = 'text-button';
            deleteButton.type = 'button';
            deleteButton.textContent = 'Hapus';
            deleteButton.addEventListener('click', async () => {
                if (!window.confirm('Hapus ucapan ini?')) {
                    return;
                }

                deleteButton.disabled = true;
                const { error } = await supabase
                    .from('messages')
                    .delete()
                    .eq('id', message.id);

                if (error) {
                    console.error('Gagal menghapus ucapan:', error);
                    setFeedback(messageFeedback, 'Ucapan tidak dapat dihapus. Silakan coba lagi.', true);
                    deleteButton.disabled = false;

                    return;
                }

                messages.delete(String(message.id));
                renderMessages();
                setFeedback(messageFeedback, 'Ucapan berhasil dihapus.');
            });

            actions.append(editButton, deleteButton);
            article.append(actions);
        }

        return article;
    };

    const showMessageEditor = (article, message) => {
        const editor = document.createElement('form');
        editor.className = 'message-editor';

        const textarea = document.createElement('textarea');
        textarea.maxLength = 500;
        textarea.required = true;
        textarea.value = message.content;
        textarea.setAttribute('aria-label', 'Ubah ucapan');

        const saveButton = document.createElement('button');
        saveButton.className = 'submit-button';
        saveButton.type = 'submit';
        saveButton.textContent = 'Simpan perubahan';

        const cancelButton = document.createElement('button');
        cancelButton.className = 'text-button';
        cancelButton.type = 'button';
        cancelButton.textContent = 'Batal';
        cancelButton.addEventListener('click', renderMessages);

        editor.append(textarea, saveButton, cancelButton);
        article.replaceChildren(editor);
        textarea.focus();

        editor.addEventListener('submit', async (event) => {
            event.preventDefault();
            const content = textarea.value.trim();

            if (!content) {
                setFeedback(messageFeedback, 'Ucapan tidak boleh kosong.', true);

                return;
            }

            saveButton.disabled = true;
            const { data, error } = await supabase
                .from('messages')
                .update({ content })
                .eq('id', message.id)
                .select()
                .single();

            if (error) {
                console.error('Gagal mengubah ucapan:', error);
                setFeedback(messageFeedback, 'Ucapan tidak dapat diubah. Silakan coba lagi.', true);
                saveButton.disabled = false;

                return;
            }

            messages.set(String(data.id), data);
            renderMessages();
            setFeedback(messageFeedback, 'Ucapan berhasil diperbarui.');
        });
    };

    const loadMessages = async () => {
        const { data, error } = await supabase
            .from('messages')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Gagal memuat ucapan:', error);
            setFeedback(messageStatus, 'Ucapan tidak dapat dimuat. Periksa pengaturan tabel dan RLS Supabase.', true);

            return;
        }

        data.forEach((message) => {
            const messageId = String(message.id);

            if (!messages.has(messageId)) {
                if (!deletedMessageIds.has(messageId)) {
                    messages.set(messageId, message);
                }
            }
        });

        hasLoadedMessages = true;
        deletedMessageIds.clear();
        renderMessages();
        setFeedback(messageStatus, 'Ucapan terbaru akan muncul otomatis.');
    };

    authModeButton.addEventListener('click', () => {
        setAuthMode(authMode === 'login' ? 'register' : 'login');
    });

    googleAuthButton.addEventListener('click', async () => {
        googleAuthButton.disabled = true;
        setFeedback(authFeedback, '');

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: window.location.origin,
            },
        });

        if (error) {
            console.error('Login Google gagal:', error);
            googleAuthButton.disabled = false;
            setFeedback(authFeedback, 'Login Google gagal. Pastikan provider Google sudah diaktifkan dan dikonfigurasi di Supabase.', true);
        }
    });

    loginTrigger.addEventListener('click', () => {
        document.querySelector('#buku-pesan').scrollIntoView({ behavior: 'smooth' });
        authForm.elements.email.focus();
    });

    authForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = authForm.elements.email.value.trim();
        const password = authForm.elements.password.value;
        const submitButton = authSubmitButton;
        const name = authNameInput.value.trim();

        if (authMode === 'register' && password.length < 6) {
            setFeedback(authFeedback, 'Kata sandi harus terdiri dari minimal 6 karakter.', true);

            return;
        }

        if (authMode === 'register' && !name) {
            setFeedback(authFeedback, 'Nama tidak boleh kosong.', true);

            return;
        }

        submitButton.disabled = true;
        setFeedback(authFeedback, '');

        const result = authMode === 'register'
            ? await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: {
                        name,
                    },
                    emailRedirectTo: window.location.origin,
                },
            })
            : await supabase.auth.signInWithPassword({ email, password });

        submitButton.disabled = false;

        if (result.error) {
            console.error('Autentikasi Supabase gagal:', result.error);
            const errorText = result.error.message.toLowerCase();
            let message = 'Autentikasi gagal. Periksa data yang dimasukkan lalu coba lagi.';

            if (errorText.includes('already registered') || errorText.includes('already exists')) {
                message = 'Email sudah terdaftar. Silakan masuk dengan akun tersebut.';
            } else if (errorText.includes('invalid login credentials')) {
                message = 'Email atau kata sandi tidak sesuai.';
            } else if (errorText.includes('email not confirmed')) {
                message = 'Email belum dikonfirmasi. Silakan cek kotak masuk untuk tautan konfirmasi.';
            } else if (errorText.includes('password') && errorText.includes('6')) {
                message = 'Kata sandi harus terdiri dari minimal 6 karakter.';
            }

            setFeedback(authFeedback, message, true);

            return;
        }

        if (authMode === 'register' && !result.data.session) {
            setFeedback(authFeedback, 'Pendaftaran berhasil. Silakan cek email untuk tautan konfirmasi sebelum masuk.');

            return;
        }

        setFeedback(authFeedback, authMode === 'register' ? 'Akun berhasil dibuat.' : 'Berhasil masuk.');
    });

    logoutButton.addEventListener('click', async () => {
        const { error } = await supabase.auth.signOut();

        if (error) {
            console.error('Gagal keluar dari akun:', error);
            setFeedback(authFeedback, 'Tidak dapat keluar dari akun. Silakan coba lagi.', true);

            return;
        }

        setFeedback(authFeedback, 'Anda berhasil keluar.');
    });

    messageForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const content = messageInput.value.trim();

        if (!content) {
            setFeedback(messageFeedback, 'Ucapan tidak boleh kosong.', true);

            return;
        }

        const submitButton = messageSubmitButton;
        submitButton.disabled = true;

        const { data, error } = await supabase
            .from('messages')
            .insert({
                name: getUserDisplayName(currentUser),
                content,
            })
            .select()
            .single();

        submitButton.disabled = false;

        if (error) {
            console.error('Gagal mengirim ucapan:', error);
            setFeedback(messageFeedback, 'Ucapan tidak dapat dikirim. Silakan coba lagi.', true);

            return;
        }

        messages.set(String(data.id), data);
        renderMessages();
        messageForm.reset();
        setFeedback(messageFeedback, 'Ucapan berhasil dikirim.');
    });

    setAuthMode(authMode);

    const authRevision = { value: 0 };
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
        authRevision.value += 1;
        updateAuthUi(session?.user || null);
    });

    supabase.auth.getSession().then(({ data, error }) => {
        if (error) {
            console.error('Gagal memeriksa sesi Supabase:', error);
            setFeedback(authFeedback, 'Status akun tidak dapat diperiksa. Coba muat ulang halaman.', true);

            return;
        }

        if (authRevision.value === 0) {
            updateAuthUi(data.session?.user || null);
        }
    });

    channel = supabase
        .channel('realtime-messages')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, (payload) => {
            console.log('Realtime Event:', payload.eventType, payload);

            if (payload.eventType === 'DELETE') {
                const messageId = String(payload.old.id);

                if (!hasLoadedMessages) {
                    deletedMessageIds.add(messageId);
                }

                messages.delete(messageId);
            } else if (payload.new?.id !== undefined) {
                const messageId = String(payload.new.id);
                deletedMessageIds.delete(messageId);
                messages.set(messageId, payload.new);
            }

            renderMessages();
        })
        .subscribe((status) => {
            console.log('Supabase channel status:', status);

            if (status === 'SUBSCRIBED' && !hasLoadedMessages) {
                loadMessages();
            } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
                setFeedback(messageStatus, 'Koneksi realtime terputus. Periksa konfigurasi Supabase.', true);
            }
        });

    window.addEventListener('beforeunload', () => {
        if (channel) {
            supabase.removeChannel(channel);
        }

        authListener.subscription.unsubscribe();
    }, { once: true });
}
