const loginForm = document.getElementById('loginForm');

loginForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const savedUser = JSON.parse(localStorage.getItem('user'));

    if (!savedUser) {
        alert('Akun belum terdaftar!');
        return;
    }

    if (email === savedUser.email && password === savedUser.password) {
        localStorage.setItem('isLoggedIn', 'true');
        window.location.href = 'index.html';
    } else {
        alert('Email atau password salah!');
    }
});

function register() {
    const email = prompt('Masukkan Email:');
    const password = prompt('Masukkan Password (min 6 karakter):');

    if (!email || !password || password.length < 6) {
        alert('Data tidak valid!');
        return;
    }

    const user = { email, password };
    localStorage.setItem('user', JSON.stringify(user));

    alert('Pendaftaran berhasil! Silakan login.');
}
