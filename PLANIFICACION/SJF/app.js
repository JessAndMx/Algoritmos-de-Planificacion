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

    procesos.push({
        proceso: proceso,
        ill: illNum,
        texc: texcNum,
        ifinal: '',
        t: '',
        e: ''
    });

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
        if (index === filaSeleccionada) {
            tr.classList.add('selected');
        }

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
    if (filaSeleccionada === -1) {
        alert('Selecciona un proceso para borrar.');
        return;
    }

    if (confirm('¿Seguro que deseas borrar este proceso?')) {
        procesos.splice(filaSeleccionada, 1);
        filaSeleccionada = -1;
        actualizarTabla();
    }
}

function calcular() {
    const filas = procesos.length;
    if (filas === 0) {
        alert("No hay procesos para calcular.");
        return;
    }

    // Ordenar procesos por TEXC usando bubble sort (igual que en Java)
    for (let i = 0; i < filas - 1; i++) {
        for (let j = i + 1; j < filas; j++) {
            if (procesos[j].texc < procesos[i].texc) {
                // Intercambiar procesos
                let tempP = procesos[i].proceso;
                let tempT = procesos[i].texc;

                procesos[i].proceso = procesos[j].proceso;
                procesos[i].texc = procesos[j].texc;

                procesos[j].proceso = tempP;
                procesos[j].texc = tempT;
            }
        }
    }

    let tiempoActual = 0;
    let sumaT = 0;
    let sumaE = 0;

    for (let i = 0; i < filas; i++) {
        let ill = procesos[i].ill;
        let texc = procesos[i].texc;

        if (tiempoActual < ill) tiempoActual = ill;

        let ifinal = tiempoActual + texc;
        let t = ifinal - ill;
        let e = t - texc;

        procesos[i].ifinal = ifinal;
        procesos[i].t = t;
        procesos[i].e = e;

        tiempoActual = ifinal;
        sumaT += t;
        sumaE += e;
    }

    // Mostrar promedios
    document.getElementById('promedioT').textContent = "Promedio T: " + (sumaT / filas).toFixed(2);
    document.getElementById('promedioE').textContent = "Promedio E: " + (sumaE / filas).toFixed(2);

    filaSeleccionada = -1;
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
    if (procesos.length === 0) {
        alert('No hay procesos para graficar.');
        return;
    }

    const grafica = document.getElementById('grafica');
    grafica.style.display = 'block';
    grafica.innerHTML = '<h3>Diagrama Shortest Job First</h3>';

    const escala = 20;
    let tiempoMax = 0;

    procesos.forEach(p => {
        if (p.ifinal > tiempoMax) tiempoMax = p.ifinal;
    });

    // Línea de tiempo
    const timeline = document.createElement('div');
    timeline.className = 'timeline';
    timeline.style.height = '30px';
    timeline.style.borderBottom = '2px solid black';
    timeline.style.width = (tiempoMax * escala) + 'px';

    for (let t = 0; t <= tiempoMax; t++) {
        const mark = document.createElement('div');
        mark.className = 'time-mark';
        mark.style.left = (t * escala) + 'px';
        mark.textContent = t;
        timeline.appendChild(mark);
    }
    grafica.appendChild(timeline);

    procesos.forEach(p => {
        const inicio = p.ifinal - p.texc;
        const div = document.createElement('div');
        div.className = 'proceso-bar';

        const label = document.createElement('div');
        label.className = 'proceso-label';
        label.textContent = p.proceso;

        const bar = document.createElement('div');
        bar.className = 'bar';
        bar.style.width = (p.texc * escala) + 'px';
        bar.style.marginLeft = (inicio * escala) + 'px';
        bar.textContent = p.proceso;

        div.appendChild(label);
        div.appendChild(bar);
        grafica.appendChild(div);
    });
}
