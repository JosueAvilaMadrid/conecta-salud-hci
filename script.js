/* ==========================================================================
   LÓGICA INTERACTIVA — CONECTA SALUD (3 SEGMENTOS DE USUARIO)
   ========================================================================== */

let activeChip = 'all';
let currentStep = 1;
let fontScale = 1;
let selectedTramite = 'Pedir una consulta médica';
let selectedHorario = 'Mañana por la mañana (09:00) · Tarifa social S/ 45';

// Cambiar entre los 3 segmentos desde la barra superior
function switchSegment(segmentNumber) {
  document.querySelectorAll('.app-view').forEach((view) => {
    view.classList.remove('active');
  });
  document.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.classList.remove('active');
  });

  document.getElementById(`view-seg-${segmentNumber}`).classList.add('active');
  document.getElementById(`btn-seg-${segmentNumber}`).classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Notificación visual inmediata (Visibilidad del estado del sistema)
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

/* --------------------------------------------------------------------------
   SEGMENTO 1: TRABAJADORES ACTIVOS
   -------------------------------------------------------------------------- */
function toggleModoLigero() {
  const view1 = document.getElementById('view-seg-1');
  const btn = document.getElementById('btn-modo-ligero');
  const isLight = view1.classList.toggle('modo-ligero');
  btn.textContent = isLight ? 'Modo ligero: ACTIVO' : 'Modo ligero: OFF';
  showToast(isLight ? 'Modo ligero activado para bajo consumo de datos' : 'Modo estándar activado');
}

function setChipFilter(tag, btnEl) {
  activeChip = tag;
  document.querySelectorAll('.filter-chips .chip').forEach((c) => c.classList.remove('active'));
  btnEl.classList.add('active');
  filterSedes();
}

function filterSedes() {
  const query = document.getElementById('search-sede').value.toLowerCase().trim();
  const cards = document.querySelectorAll('.sede-card');

  cards.forEach((card) => {
    const tags = card.getAttribute('data-tags');
    const searchable = card.getAttribute('data-search');
    const matchesChip = activeChip === 'all' || tags.includes(activeChip);
    const matchesText = !query || searchable.includes(query);
    card.style.display = matchesChip && matchesText ? 'block' : 'none';
  });
}

function confirmarSugerenciaIA() {
  document.getElementById('proxima-cita-texto').textContent =
    'Hoy 13:30 · Medicina General (Sede San Isidro)';
  showToast('✓ Cita confirmada en 1 toque para hoy a las 13:30');
}

function reservarSede(sede, horario, precio) {
  document.getElementById('proxima-cita-texto').textContent = `${horario} · ${sede} (${precio})`;
  showToast(`✓ Reserva confirmada en ${sede} (${horario})`);
}

function toggleReprogramarSeg1() {
  document.getElementById('reprogramar-opciones').classList.toggle('hidden');
}

function aplicarReprogramacion(nuevoTexto) {
  document.getElementById('proxima-cita-texto').textContent = nuevoTexto;
  document.getElementById('reprogramar-opciones').classList.add('hidden');
  showToast(`✓ Cita reprogramada: ${nuevoTexto}`);
}

/* --------------------------------------------------------------------------
   SEGMENTO 2: ADMINISTRADORES DE SALUD FAMILIAR
   -------------------------------------------------------------------------- */
function selectFamilyMember(member, btnEl) {
  document.querySelectorAll('.avatar-btn').forEach((b) => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');

  const select = document.getElementById('select-filtro-fam');
  if (select) select.value = member;

  filtrarElementosFamilia(member);
}

function filtrarDesdeSelect(member) {
  document.querySelectorAll('.avatar-btn').forEach((b) => b.classList.remove('active'));
  filtrarElementosFamilia(member);
}

function filtrarElementosFamilia(member) {
  const items = document.querySelectorAll('.cita-fam-card, .bandeja-card');
  items.forEach((item) => {
    const owner = item.getAttribute('data-member');
    item.style.display = member === 'todos' || owner === member ? 'block' : 'none';
  });
}

function toggleFormFamiliar() {
  document.getElementById('form-nuevo-familiar').classList.toggle('hidden');
}

function agregarFamiliar() {
  const input = document.getElementById('nuevo-nombre');
  const nombre = input.value.trim();
  if (!nombre) return;

  const inicial = nombre.charAt(0).toUpperCase();
  const container = document.getElementById('family-avatars');
  const addBtn = container.querySelector('.add-btn');

  const newBtn = document.createElement('button');
  newBtn.className = 'avatar-btn';
  newBtn.innerHTML = `<span class="avatar-circle">${inicial}</span><span>${nombre}</span>`;
  newBtn.onclick = () => selectFamilyMember(nombre, newBtn);

  container.insertBefore(newBtn, addBtn);
  input.value = '';
  toggleFormFamiliar();
  showToast(`✓ Perfil familiar "${nombre}" agregado`);
}

function confirmarCitaFam(btn) {
  const card = btn.closest('.cita-fam-card');
  const badge = card.querySelector('.status-pill');
  badge.textContent = 'Confirmada';
  badge.className = 'status-pill status-confirmed';
  btn.textContent = 'Reprogramar';
  btn.className = 'btn-accent';
  btn.onclick = () => reprogramarCitaFam(btn);
  showToast('✓ Cita familiar confirmada');
}

function reprogramarCitaFam(btn) {
  const card = btn.closest('.cita-fam-card');
  const title = card.querySelector('strong');
  title.textContent = title.textContent.replace('16:00', '18:00').replace('10:00', '11:30');
  showToast('✓ Horario familiar actualizado');
}

function toggleEditarIA() {
  document.getElementById('ia-vista-lectura').classList.toggle('hidden');
  document.getElementById('ia-vista-edicion').classList.toggle('hidden');
}

function guardarIAEnCalendario() {
  const editHidden = document.getElementById('ia-vista-edicion').classList.contains('hidden');
  let familiar = 'Rosa';
  let texto = 'Receta y Ayuno 8h';

  if (!editHidden) {
    familiar = document.getElementById('ia-edit-familiar').value;
    texto = document.getElementById('ia-edit-texto').value.trim() || texto;
    document.getElementById('ia-titulo-doc').textContent = `${texto} — ${familiar}`;
    toggleEditarIA();
  }

  const lista = document.getElementById('lista-citas-familia');
  const nuevaCita = document.createElement('article');
  nuevaCita.className = 'card cita-fam-card';
  nuevaCita.setAttribute('data-member', familiar);
  nuevaCita.innerHTML = `
    <div class="card-top-row">
      <strong>Mañana 08:30 · ${familiar}</strong>
      <span class="status-pill status-confirmed">Confirmada</span>
    </div>
    <p class="meta-text">${texto} · Sede Norte (Agregado desde IA)</p>
  `;
  lista.prepend(nuevaCita);
  showToast(`✓ Indicación guardada en el calendario de ${familiar}`);
}

/* --------------------------------------------------------------------------
   SEGMENTO 3: USUARIOS CON BAJA AUTONOMÍA DIGITAL / DIFICULTAD VISUAL
   -------------------------------------------------------------------------- */
function changeFontSize(delta) {
  fontScale = Math.min(1.35, Math.max(0.9, +(fontScale + delta).toFixed(2)));
  document.getElementById('view-seg-3').style.setProperty('--font-scale', fontScale);
  showToast(`Tamaño de texto ajustado (${Math.round(fontScale * 100)}%)`);
}

function leerPantallaVozAlta() {
  const textToRead =
    'Conecta Salud. Paso ' +
    currentStep +
    ' de 3. ¿Qué deseas hacer hoy? Opción 1: Pedir una consulta médica. Opción 2: Buscar programas de bienestar. Opción 3: Ver o cambiar mis citas.';

  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.lang = 'es-ES';
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
    showToast('🔊 Leyendo pantalla en voz alta...');
  } else {
    showToast('🔊 Lectura guiada: ' + textToRead);
  }
}

function updateStepUI(step) {
  currentStep = step;
  document.querySelectorAll('.step-panel').forEach((p) => p.classList.add('hidden'));
  document.getElementById(`step-${step}`).classList.remove('hidden');

  document.getElementById('step-indicator-text').textContent = `PASO ${step} DE 3`;
  document.getElementById('progress-fill').style.width = `${step * 33.33}%`;
}

function selectGuidedOption(optionName) {
  selectedTramite = optionName;
  document.getElementById('selected-goal-banner').textContent = `Opción elegida: ${optionName}`;
  updateStepUI(2);
}

function selectScheduleOption(scheduleText) {
  selectedHorario = scheduleText;
  document.getElementById('resumen-tramite').textContent = selectedTramite;
  document.getElementById('resumen-horario').textContent = selectedHorario;
  updateStepUI(3);
}

function volverPasoAnterior() {
  if (currentStep > 1) {
    updateStepUI(currentStep - 1);
  } else {
    showToast('Ya estás en el inicio (Paso 1 de 3)');
  }
}

function finalizarTramiteAccesible() {
  showToast('✓ ¡Listo! Tu solicitud fue registrada con éxito.');
  setTimeout(() => updateStepUI(1), 1500);
}

function activarAsistenteVoz() {
  const transcript = document.getElementById('voice-transcript');
  const controls = document.getElementById('voice-confirm-controls');
  transcript.textContent = 'Escuchando... Entendí: "Quiero pedir una consulta médica por la mañana".';
  controls.classList.remove('hidden');
}

function confirmarOrdenVoz() {
  document.getElementById('voice-confirm-controls').classList.add('hidden');
  selectGuidedOption('Pedir una consulta médica (por voz)');
  showToast('✓ Avanzando según tu instrucción por voz');
}

function corregirOrdenVoz() {
  document.getElementById('voice-confirm-controls').classList.add('hidden');
  document.getElementById('voice-transcript').textContent =
    'Pulsa "Hablar ahora" nuevamente para repetir tu solicitud.';
}