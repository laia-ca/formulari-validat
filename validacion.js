document.addEventListener('DOMContentLoaded', () => {
    // REFERENCIAS AL DOM (elementos HTML)
    const formulario = document.getElementById('formularioReserva');
    const selectSala = document.getElementById('sala');
    const inputAsistentes = document.getElementById('asistentes');
    const infoAsistentes = document.getElementById('info-asistentes');
    const displayTotal = document.getElementById('precioTotal');
    const checkboxesExtras = document.querySelectorAll('input[name="extras"]');

    // LÓGICA DE SALAS Y LÍMITE DE PERSONAS
    function configurarSala() {
        const sala = selectSala.value;
        limpiarErrorEspecifico('asistentes');

        // Definimos límites según el tipo de sala escogida
        if (sala === 'privada') {
            activarAsistentes(4, "(Máximo 4 personas en la sala privada)");
        }
        else if (sala === 'reunion') {
            activarAsistentes(8, "(Máximo 8 personas en la sala de reuniones)");
        }
        else if (sala === 'formacion') {
            activarAsistentes(15, "(Máximo 15 personas en el aula de formación)");
        }
        else if (sala === 'flexible' || sala === 'fijo') {
            inputAsistentes.disabled = true;
            inputAsistentes.value = 1;
            inputAsistentes.max = 1;
            infoAsistentes.textContent = "(Pase individual: 1 persona)";
        }
        else {
            inputAsistentes.disabled = true;
            inputAsistentes.value = "";
            infoAsistentes.textContent = "(Selecciona una sala primero)";
        }
        calcularTotal();
    }

    function activarAsistentes(max, texto) {
        inputAsistentes.disabled = false;
        inputAsistentes.max = max;
        infoAsistentes.textContent = texto;
        if (parseInt(inputAsistentes.value) > max) inputAsistentes.value = max;
    }

    // CÁLCULO DEL PRECIO DE LA RESERVA SEGÚN LO QUE SE HAYA ESCOGIDO
    function calcularTotal() {
        let total = 0;

        // Precio base según la sala
        const opcion = selectSala.options[selectSala.selectedIndex];
        total += parseFloat(opcion.dataset.precio) || 0;

        // Precio extra según las opciones adicionales
        checkboxesExtras.forEach(check => {
            if (check.checked) total += parseFloat(check.dataset.precio) || 0;
        });

        displayTotal.textContent = total.toFixed(2);
    }

    // VALIDACIÓN AL ENVIAR
    formulario.addEventListener('submit', (e) => {
        e.preventDefault();
        limpiarErrores();
        let esValido = true;

        // Validar el nombre y los apellidos
        if (!document.getElementById('nombre').value.trim()) {
            mostrarError('nombre', 'El nombre es obligatorio');
            esValido = false;
        }

        // Validar el correo
        const email = document.getElementById('email');
        if (!email.validity.valid || !email.value) {
            mostrarError('email', 'Email no válido');
            esValido = false;
        }

        // Validar si se escoge una sala 
        if (!selectSala.value) {
            mostrarError('sala', 'Selecciona un espacio');
            esValido = false;
        }

        // Validar que se cumplen los límites de personas
        if (!inputAsistentes.disabled) {
            const val = parseInt(inputAsistentes.value);
            const max = parseInt(inputAsistentes.max);
            if (isNaN(val) || val < 1) {
                mostrarError('asistentes', 'Mínimo 1 persona');
                esValido = false;
            } else if (val > max) {
                mostrarError('asistentes', `Límite superado`);
                esValido = false;
            }
        }

        // Validar fecha (que no sea una fecha pasada)
        const fecha = document.getElementById('fecha');
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);
        if (!fecha.value || new Date(fecha.value) < hoy) {
            mostrarError('fecha', 'Fecha obligatoria (no puede ser pasada)');
            esValido = false;
        }

        if (esValido) {
            const msg = document.getElementById('mensajeEstado');
            msg.textContent = "¡Reserva enviada con éxito!";
            msg.className = "exito";
            msg.style.display = "block";
        }
    });

    // FEEDBACK VISUAL
    function mostrarError(id, texto) {
        document.getElementById(id).classList.add('input-error');
        document.getElementById('error-' + id).textContent = texto;
    }

    function limpiarErrorEspecifico(id) {
        document.getElementById(id).classList.remove('input-error');
        document.getElementById('error-' + id).textContent = '';
    }

    function limpiarErrores() {
        document.querySelectorAll('.input-error').forEach(el => el.classList.remove('input-error'));
        document.querySelectorAll('.error').forEach(el => el.textContent = '');
        document.getElementById('mensajeEstado').style.display = 'none';
    }

    // EVENTOS
    selectSala.addEventListener('change', configurarSala);
    checkboxesExtras.forEach(check => check.addEventListener('change', calcularTotal));

    // INICIALIZAR EL ESTADO
    configurarSala();
});