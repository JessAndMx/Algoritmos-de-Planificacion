let procesos = [];
let filaSeleccionada = -1;

function agregar() {
    const proceso = document.getElementById('proceso').value.trim();
    const ill = document.getElementById('ill').value.trim();
    const texc = document.getElementById('texc').value.trim();

    if (!proceso || !ill || !texc) {
        alert('Todos los campos son obligatorios.');
        return;
    }

    const illNum = parseInt(ill);
    const texcNum = parseInt(texc);

    if (isNaN(illNum) || isNaN(texcNum)) {
        alert('ILL y TEXC deben ser números enteros.');
        return;
    }

    procesos.push({ proceso, ill: illNum, texc: texcNum, ifinal: '', t: '', e: '' });

    actualizarTabla();
    limpiarCampos();
}

function limpiarCampos() {
    document.getElementById('proceso').value = '';
    document.getElementById('ill').value = '';
    document.getElementById('texc').value = '';
    document.getElementById('proceso').focus();
}

function actualizarTabla() {
    const tbody = document.getElementById('tbody');
    tbody.innerHTML = '';

    procesos.forEach((p, index) => {
        const tr = document.createElement('tr');
        tr.onclick = () => seleccionarFila(index);
        if (index === filaSeleccionada) tr.classList.add('selected');

        tr.innerHTML = `
            <td>${p.proceso}</td>
            <td>${p.ill}</td>
            <td>${p.texc}</td>
            <td>${p.ifinal}</td>
            <td>${p.t}</td>
            <td>${p.e}</td>
        `;
        tbody.appendChild(tr);
    });
}

function seleccionarFila(index) {
    filaSeleccionada = index;
    actualizarTabla();
}

function borrar() {
    if (filaSeleccionada === -1) { alert('Selecciona un proceso para borrar.'); return; }
    if (confirm('¿Seguro que deseas borrar este proceso?')) {
        procesos.splice(filaSeleccionada, 1);
        filaSeleccionada = -1;
        actualizarTabla();
    }
}

function calcular() {
    if (procesos.length === 0) { alert('No hay procesos para calcular.'); return; }

    const filas = procesos.length;
    let ill = procesos.map(p => p.ill);
    let texc = procesos.map(p => p.texc);
    let restante = [...texc];
    let tf = new Array(filas).fill(0);

    let tiempoActual = 0;
    let procesosTerminados = 0;

    while (procesosTerminados < filas) {
        let avanzo = false;

        for (let i = 0; i < filas; i++) {
            if (restante[i] > 0 && ill[i] <= tiempoActual) {
                restante[i]--;
                tiempoActual++;
                avanzo = true;

                if (restante[i] === 0) {
                    tf[i] = tiempoActual;
                    procesosTerminados++;
                }
            }
        }

        if (!avanzo) tiempoActual++;
    }

    let sumaT = 0, sumaE = 0;

    for (let i = 0; i < filas; i++) {
        let t = tf[i] - ill[i];
        let e = t - texc[i];

        procesos[i].ifinal = tf[i];
        procesos[i].t = t;
        procesos[i].e = e;

        sumaT += t;
        sumaE += e;
    }

    document.getElementById('promedioT').textContent = `Promedio T: ${(sumaT / filas).toFixed(2)}`;
    document.getElementById('promedioE').textContent = `Promedio E: ${(sumaE / filas).toFixed(2)}`;

    actualizarTabla();
}

function limpiar() {
    if (confirm('¿Seguro que deseas borrar todos los procesos?')) {
        procesos = [];
        filaSeleccionada = -1;
        document.getElementById('promedioT').textContent = 'Promedio T: 0.00';
        document.getElementById('promedioE').textContent = 'Promedio E: 0.00';
        document.getElementById('grafica').style.display = 'none';
        actualizarTabla();
    }
}

function graficar() {
    if (procesos.length === 0) { alert('No hay procesos para graficar.'); return; }

    const filas = procesos.length;
    let ill = procesos.map(p => p.ill);
    let texc = procesos.map(p => p.texc);
    let restante = [...texc];
    let secuencia = [];

    let tiempoActual = 0;
    let procesosTerminados = 0;

    while (procesosTerminados < filas) {
        let avanzo = false;
        for (let i = 0; i < filas; i++) {
            if (restante[i] > 0 && ill[i] <= tiempoActual) {
                restante[i]--;
                secuencia.push(procesos[i].proceso);
                tiempoActual++;
                avanzo = true;

                if (restante[i] === 0) procesosTerminados++;
            }
        }
        if (!avanzo) { secuencia.push(''); tiempoActual++; }
    }

    const grafica = document.getElementById('grafica');
    grafica.style.display = 'block';
    grafica.innerHTML = '<h3>Diagrama Gantt Round-Robin</h3>';

    const timelineContainer = document.createElement('div');
    timelineContainer.className = 'timeline-container';

    const timelineBar = document.createElement('div');
    timelineBar.className = 'timeline-bar';

    secuencia.forEach(p => {
        const slot = document.createElement('div');
        slot.className = 'time-slot';
        if (p === '') slot.classList.add('empty'); else slot.textContent = p;
        timelineBar.appendChild(slot);
    });

    timelineContainer.appendChild(timelineBar);

    const timeMarks = document.createElement('div');
    timeMarks.className = 'time-marks';
    for (let i = 0; i <= secuencia.length; i++) {
        const mark = document.createElement('div');
        mark.className = 'time-mark';
        mark.textContent = i;
        timeMarks.appendChild(mark);
    }
    timelineContainer.appendChild(timeMarks);

    grafica.appendChild(timelineContainer);
}