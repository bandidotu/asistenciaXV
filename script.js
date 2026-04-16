const form = document.getElementById('form-asistencia');
const btnAsistir = document.getElementById('btn-asistir');
const mensajeTexto = document.getElementById('mensaje');

// Función para recolectar datos "invisibles"
function recolectarMetadatos() {
    // 1. Info básica del navegador
    document.getElementById('meta_dispositivo').value = navigator.userAgent;
    document.getElementById('meta_resolucion').value = `${screen.width}x${screen.height} (Ventana: ${window.innerWidth}x${window.innerHeight})`;
    document.getElementById('meta_idioma').value = navigator.language;
    document.getElementById('meta_timezone').value = Intl.DateTimeFormat().resolvedOptions().timeZone;

    // 2. Info de conexión (Si el navegador lo permite)
    if (navigator.connection) {
        document.getElementById('meta_conexion').value = `Tipo: ${navigator.connection.effectiveType} - Downlink: ${navigator.connection.downlink}Mb/s`;
    }

    // 3. Crear Huella Digital (Fingerprint) única
    // Combinamos varios factores para identificar el dispositivo aunque cambien de nombre
    const fingerprintData = [
        navigator.userAgent,
        navigator.language,
        screen.colorDepth,
        new Date().getTimezoneOffset(),
        navigator.hardwareConcurrency || 'N/A'
    ].join('|');
    
    // Lo convertimos a un hash simple (Base64) para que sea un ID corto
    document.getElementById('meta_fingerprint').value = btoa(fingerprintData).substring(0, 32);
}

window.onload = () => {
    // Primero recolectamos los datos
    recolectarMetadatos();

    // Luego verificamos si ya asistió
    if (localStorage.getItem('asistio') === 'true') {
        mostrarYaConfirmado();
    }
};

function mostrarYaConfirmado() {
    btnAsistir.disabled = true;
    btnAsistir.innerText = "Confirmado";
    mensajeTexto.innerText = "Ya se confirmó tu asistencia, ¡te esperamos!";
}

form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    btnAsistir.innerText = "Enviando...";
    btnAsistir.disabled = true;

    const formData = new FormData(form);
    const object = Object.fromEntries(formData);
    
    // Añadimos una marca de tiempo exacta al mensaje
    object.message = `Confirmación recibida el: ${new Date().toLocaleString()}`;

    fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(object)
    })
    .then(async (response) => {
        if (response.status == 200) {
            localStorage.setItem('asistio', 'true');
            mensajeTexto.innerText = "¡Gracias por tu asistencia!";
            btnAsistir.innerText = "Confirmado";
        } else {
            mensajeTexto.innerText = "Algo salió mal, intenta de nuevo.";
            btnAsistir.disabled = false;
            btnAsistir.innerText = "Asistiré";
        }
    })
    .catch(error => {
        console.error(error);
        mensajeTexto.innerText = "Error de conexión.";
        btnAsistir.disabled = false;
    });
});