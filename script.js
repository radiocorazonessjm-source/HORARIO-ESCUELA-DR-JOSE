import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getFirestore, doc, setDoc, getDoc } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// 🔥 Tu configuración de Firebase
const firebaseConfig = {
  apiKey: "AIzaSyCTw-WVRyuuej8d9B_xA94duBstTrkPMvs",
  authDomain: "miescuelaonline-3bb6a.firebaseapp.com",
  projectId: "miescuelaonline-3bb6a",
  storageBucket: "miescuelaonline-3bb6a.firebasestorage.app",
  messagingSenderId: "810414803961",
  appId: "1:810414803961:web:df496ef8483c605a918b28",
  measurementId: "G-7F7JFWT4SR"
};

// 🔗 Inicializar Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
(() => {
  // ---------- CONSTANTES ----------
  const HORAS_MATUTINAS = ["8:00","8:45","9:30","10:30","11:15"];
  const HORAS_VESPERTINAS = ["2:00","2:40","3:20","4:15","5:00"];
  const DIAS = ["Lunes","Martes","Miércoles","Jueves","Viernes"];

  const GRADOS_MATUTINOS = ["INICIAL A","1ERO A","1ERO B","SEGUNDO A","SEGUNDO B","SEGUNDO C","TERCERO A","TERCERO B","TERCERO C","CUARTO A"];
  const GRADOS_VESPERTINOS = ["INICIAL B","CUARTO B","QUINTO A","QUINTO B","SEXTO A","SEXTO B","1ERO A MEDIA","1ERO B MEDIA","1ERO C MEDIA","2DO A MEDIA"];

  const MATERIAS = ["Matemática","Lengua Española","Ciencias Sociales","Ciencias Naturales","Inglés","Educación Física","Frances","Arte","Formación Humana","Moral y Civica"];

  const MAESTROS = [
    { username:'analucia', name:'ANA LUCIA' },
    { username:'anamaria', name:'ANA MARIA' },
    { username:'mercedes', name:'MERCEDES' },
    { username:'enrique', name:'ENRIQUE' },
    { username:'erick', name:'ERICK' },
    { username:'yiyina', name:'YIYINA' },
    { username:'indira', name:'INDIRA' },
    { username:'criseyda', name:'CRISEYDA' },
    { username:'luisamaria', name:'LUISA MARIA' },
    { username:'yojansel', name:'YOJANSEL' },
    { username:'yerald', name:'YERALD' },
    { username:'judith', name:'JUDITH' },
    { username:'melanio', name:'MELANIO' },
    { username:'luisaantonia', name:'LUISA ANTONIA' },
    { username:'yolenny', name:'YOLENNY' },
    { username:'xiomara', name:'XIOMARA' },
    { username:'netanel', name:'NETANEL' },
    { username:'daneyi', name:'DANEYI' },
  ];

  const USERS = [
    { username:'director', password:'admin123', role:'director', name:'Director Escolar' },
    { username:'coordinador', password:'1234', role:'coordinador', name:'Coordinador General' },
    ...MAESTROS.map(m=>({ username:m.username, password:'1234', role:'maestro', name:m.name }))
  ];

  // ---------- ELEMENTOS DOM ----------
  const $ = id => document.getElementById(id);
  const loginSection = $('login-section');
  const directorSection = $('director-section');
  const coordinadorSection = $('coordinador-section');
  const maestroSection = $('maestro-section');

  const usernameInput = $('username');
  const passwordInput = $('password');
  const loginBtn = $('login-btn');

  // Director elements
  const btnMatutino = $('btn-matutino');
  const btnVespertino = $('btn-vespertino');
  const gradosContainer = $('grados-container');
  const editorContainer = $('editor-container');
  const editorTitle = $('editor-title');
  const gridContainer = $('grid-container');
  const saveScheduleBtn = $('save-schedule');
  const backGradosBtn = $('back-grados');
  const logoutDirectorBtn = $('logout-director');

  // Coordinator
  const coordMatBtn = $('coord-matutino');
  const coordVespBtn = $('coord-vespertino');
  const coordGrados = $('coord-grados');
  const coordView = $('coord-view');
  const logoutCoordinatorBtn = $('logout-coordinador');

  // Maestro
  const maestroNameSpan = $('maestro-name');
  const miHorarioDiv = $('mi-horario');
  const logoutMaestroBtn = $('logout-maestro');

  // ---------- ESTADO ----------
  let currentUser = null;
  let tipoActual = null; // 'matutino'|'vespertino'
  let gradoActual = null;
  let tablaState = []; // estructura guardada temporalmente antes de salvar

  // ---------- STORAGE HELPERS ----------
  function getAllHorarios(){
    return JSON.parse(localStorage.getItem('horarios_v3') || '{}');
    // estructura: { "matutino_INICIAL A":[{hora,dia,maestro,materia},...], "vespertino_QUINTO A":[...], ... }
  }
  function saveAllHorarios(obj){
    localStorage.setItem('horarios_v3', JSON.stringify(obj));
  }
  function getHorariosPorMaestro(){
    return JSON.parse(localStorage.getItem('horariosMaestro_v3') || '{}');
    // estructura: { "m1":[{hora,dia,grado,tipo,materia}, ...], ...}
  }
  function saveHorariosPorMaestro(o){ localStorage.setItem('horariosMaestro_v3', JSON.stringify(o)); }

  // ---------- UTIL ----------
  function showOnly(section){
    [loginSection,directorSection,coordinadorSection,maestroSection].forEach(s => s.classList.add('hidden'));
    section.classList.remove('hidden');
  }

  // ---------- LOGIN ----------
  loginBtn.addEventListener('click', ()=>{
    const u = usernameInput.value.trim();
    const p = passwordInput.value.trim();
    const found = USERS.find(x=>x.username===u && x.password===p);
    if(!found){ alert('Usuario o contraseña incorrectos'); return; }
    currentUser = found;
    usernameInput.value=''; passwordInput.value='';

    if(found.role==='director'){
      showOnly(directorSection);
      // reset director UI
      tipoActual = null; gradoActual = null;
      editorContainer.classList.add('hidden');
      gradosContainer.innerHTML = '';
    } else if(found.role==='coordinador'){
      showOnly(coordinadorSection);
      coordGrados.innerHTML = ''; coordView.classList.add('hidden');
    } else { // maestro
      showOnly(maestroSection);
      maestroNameSpan.textContent = found.name;
      renderHorarioMaestro(found.username);
    }
  });

  // Logout buttons
  logoutDirectorBtn.addEventListener('click', ()=> { currentUser=null; showOnly(loginSection); });
  logoutCoordinatorBtn.addEventListener('click', ()=> { currentUser=null; showOnly(loginSection); });
  logoutMaestroBtn.addEventListener('click', ()=> { currentUser=null; showOnly(loginSection); });

  // ---------- DIRECTOR: seleccionar tanda ----------
  btnMatutino.addEventListener('click', ()=> mostrarGrados('matutino'));
  btnVespertino.addEventListener('click', ()=> mostrarGrados('vespertino'));

  function mostrarGrados(tipo){
    tipoActual = tipo;
    gradoActual = null;
    editorContainer.classList.add('hidden');
    coordView.classList.add('hidden');
    gradosContainer.innerHTML = `<h3>Selecciona grado (${tipo === 'matutino' ? 'Matutino' : 'Vespertino'})</h3>`;
    const list = tipo==='matutino' ? GRADOS_MATUTINOS : GRADOS_VESPERTINOS;
    list.forEach(g=>{
      const b = document.createElement('button');
      b.className='btn';
      b.textContent = g;
      b.addEventListener('click', ()=> abrirEditorDeGrado(g));
      gradosContainer.appendChild(b);
    });
    // show editor container title cleared
    editorTitle.textContent = '';
  }

  // ---------- Construir y mostrar la cuadrícula ----------
  function abrirEditorDeGrado(grado){
    gradoActual = grado;
    editorContainer.classList.remove('hidden');
    editorTitle.textContent = `${grado} — ${tipoActual.toUpperCase()}`;
    buildGrid();
  }

  function buildGrid(){
    // cargar horarios actuales
    const all = getAllHorarios();
    const key = `${tipoActual}_${gradoActual}`;
    const existing = all[key] || [];

    // elegir horas
    const HORAS = tipoActual==='matutino' ? HORAS_MATUTINAS : HORAS_VESPERTINAS;

    // crear tabla: encabezado horas/dias
    const table = document.createElement('table');
    table.className = 'schedule';
    let thead = '<tr><th>Hora \\ Día</th>';
    DIAS.forEach(d => thead += `<th>${d}</th>`);
    thead += '</tr>';
    table.innerHTML = thead;

    // crear filas por hora
    HORAS.forEach(hora=>{
      const tr = document.createElement('tr');
      tr.dataset.hora = hora;
      const th = document.createElement('td');
      th.textContent = hora;
      th.style.fontWeight = '700';
      tr.appendChild(th);

      DIAS.forEach(dia=>{
        const td = document.createElement('td');
        td.dataset.dia = dia;
        td.className = 'select-cell';

        // maestro select
        const selM = document.createElement('select');
        const emptyOpt = document.createElement('option');
        emptyOpt.value=''; emptyOpt.textContent='-- Maestro --';
        selM.appendChild(emptyOpt);
        MAESTROS.forEach(m=>{
          const o = document.createElement('option');
          o.value = m.username; o.textContent = m.name;
          selM.appendChild(o);
        });

        // materia select
        const selMat = document.createElement('select');
        const emptyOpt2 = document.createElement('option'); emptyOpt2.value=''; emptyOpt2.textContent='-- Materia --';
        selMat.appendChild(emptyOpt2);
        MATERIAS.forEach(mat=>{
          const o = document.createElement('option'); o.value=mat; o.textContent=mat;
          selMat.appendChild(o);
        });

        // Si ya existe, precargar
        const found = existing.find(f => f.hora===hora && f.dia===dia);
        if(found){
          selM.value = found.maestro || '';
          selMat.value = found.materia || '';
        }

        // Validación: cuando seleccionan maestro, verificar conflicto
        selM.addEventListener('change', (e) => {
          const elegido = selM.value;
          if(!elegido) return;
          // validar que el maestro no esté asignado a otro curso en mismo dia/hora
          const conflict = checkConflict(elegido, hora, dia, tipoActual, gradoActual);
          if(conflict){
            alert(`⚠️ El maestro ${MAESTROS.find(x=>x.username===elegido).name} ya está ocupado el ${dia} a las ${hora} en ${conflict}`);
            selM.value = '';
            return;
          }
        });

        td.appendChild(selM);
        td.appendChild(document.createElement('br'));
        td.appendChild(selMat);
        tr.appendChild(td);
      });

      table.appendChild(tr);
    });

    // render
    gridContainer.innerHTML = '';
    gridContainer.appendChild(table);

    // keep a reference for save
    tablaState = table;
  }

  // comprueba si 'maestro' ya tiene clase en hora+dia en otro curso
  function checkConflict(maestroUsername, hora, dia, tipo, cursoActual){
    const all = getAllHorarios();
    for(const key in all){
      const arr = all[key]; // array of {hora,dia,maestro,materia}
      // key like "matutino_INICIAL A"
      for(const f of arr){
        if(f.maestro===maestroUsername && f.hora===hora && f.dia===dia){
          // si el key corresponde al mismo curso/tipo, no es conflicto
          const [t,g] = key.split('_');
          if(t===tipo && g===cursoActual) continue;
          return key; // retorna curso donde está asignado
        }
      }
    }
    return null;
  }

  // Guardar horario del editor
  saveScheduleBtn.addEventListener('click', ()=>{
    if(!gradoActual || !tipoActual){ alert('Selecciona primero tanda y grado'); return; }
    const table = tablaState;
    if(!table){ alert('Tabla no encontrada'); return; }
    const rows = [...table.querySelectorAll('tr')].slice(1);
    const nuevas = [];
    rows.forEach(tr=>{
      const hora = tr.dataset.hora;
      DIAS.forEach((dia, i) => {
        const td = tr.children[i+1];
        const selects = td.querySelectorAll('select');
        const maestro = selects[0].value;
        const materia = selects[1].value;
        if(maestro && materia){
          nuevas.push({hora,dia,maestro,materia});
        }
      });
    });

    // Guardar en storage por curso
    const all = getAllHorarios();
    const key = `${tipoActual}_${gradoActual}`;
    all[key] = nuevas;
    saveAllHorarios(all);

    // Actualizar horarios por maestro
    const byMaestro = getHorariosPorMaestro();
    // limpiar sólo las entradas antiguas de este grado/tipo
    MAESTROS.forEach(m=>{
      if(!byMaestro[m.username]) byMaestro[m.username]=[];
      byMaestro[m.username] = byMaestro[m.username].filter(x => !(x.grado===gradoActual && x.tipo===tipoActual));
    });
    // ahora agregar
    nuevas.forEach(n=>{
      if(!byMaestro[n.maestro]) byMaestro[n.maestro]=[];
      byMaestro[n.maestro].push({hora:n.hora, dia:n.dia, grado:gradoActual, tipo:tipoActual, materia:n.materia});
    });
    saveHorariosPorMaestro(byMaestro);

    alert('✅ Horario guardado correctamente');
  });

  backGradosBtn.addEventListener('click', ()=> {
    editorContainer.classList.add('hidden');
    gradoActual = null;
  });

  // ---------- COORDINADOR ----------
  coordMatBtn.addEventListener('click', ()=> coordMostrarGrados('matutino'));
  coordVespBtn.addEventListener('click', ()=> coordMostrarGrados('vespertino'));

  function coordMostrarGrados(tipo){
    coordGrados.innerHTML = `<h3>Selecciona grado (${tipo})</h3>`;
    coordView.classList.add('hidden');
    const list = tipo==='matutino' ? GRADOS_MATUTINOS : GRADOS_VESPERTINOS;
    list.forEach(g=>{
      const b = document.createElement('button');
      b.className='btn';
      b.textContent = g;
      b.addEventListener('click', ()=> coordMostrarHorario(tipo,g));
      coordGrados.appendChild(b);
    });
  }

  function coordMostrarHorario(tipo, grado){
    coordView.classList.remove('hidden');
    coordView.innerHTML = `<h3>${grado} (${tipo})</h3>`;
    const all = getAllHorarios();
    const arr = all[`${tipo}_${grado}`] || [];
    if(arr.length===0){
      coordView.innerHTML += '<p class="small">No hay horario registrado para este grado.</p>';
      return;
    }
    const table = document.createElement('table');
    table.className='schedule';
    table.innerHTML = `<tr><th>Hora</th><th>Día</th><th>Materia</th><th>Maestro</th></tr>`;
    arr.forEach(r=>{
      const tr = document.createElement('tr');
      const maestroName = (MAESTROS.find(m=>m.username===r.maestro)||{name:r.maestro}).name;
      tr.innerHTML = `<td>${r.hora}</td><td>${r.dia}</td><td>${r.materia}</td><td>${maestroName}</td>`;
      table.appendChild(tr);
    });
    coordView.appendChild(table);
  }

  // ---------- MAESTRO: ver solo su horario ----------
  function renderHorarioMaestro(username){
    miHorarioDiv.innerHTML = `<h3>Horario de ${ (USERS.find(u=>u.username===username)||{name:username}).name }</h3>`;
    const byM = getHorariosPorMaestro();
    const arr = byM[username] || [];
    if(arr.length===0){
      miHorarioDiv.innerHTML += '<p>No tienes clases asignadas.</p>';
      return;
    }
    // ordenar por tipo, grado, dia, hora (simple)
    const table = document.createElement('table');
    table.className='schedule';
    table.innerHTML = `<tr><th>Tanda</th><th>Grado</th><th>Día</th><th>Hora</th><th>Materia</th></tr>`;
    arr.forEach(r=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${r.tipo}</td><td>${r.grado}</td><td>${r.dia}</td><td>${r.hora}</td><td>${r.materia}</td>`;
      table.appendChild(tr);
    });
    miHorarioDiv.appendChild(table);
  }

  // ---------- Arranque: si no hay datos, inicializar (opcional) ----------
  function seedIfEmpty(){
    const all = getAllHorarios();
    if(Object.keys(all).length===0){
      // no seed by default; keep blank
      // could prefill examples here if desired
    }
  }
  seedIfEmpty();

  // expose for debug (optional)
  window.__miApp = {
    getAllHorarios,
    getHorariosPorMaestro,
    saveAllHorarios,
    saveHorariosPorMaestro,
    USERS, MAESTROS, MATERIAS
  };

})();
