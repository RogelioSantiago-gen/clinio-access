import { useState } from 'react'

/* =========================================================
   CONFIGURACIÓN GENERAL
========================================================= */

const MOCK_MODE = true
const BASE_URL = 'https://TU_SITE.my.salesforce-sites.com'
const ENDPOINT = '/services/apexrest/clinioaccess/case/'

const T = {
  primary: '#00C896',
  primaryDark: '#00A982',
  dark: '#0D2B3E',
  muted: '#6B8EA6',
  card: '#FFFFFF',
  border: '#E2EEF3',
  shadow: '0 4px 24px rgba(13,43,62,.10)',
  radius: 20,
  radiusSm: 12,
}

/* =========================================================
   SÍNTOMAS Y VIDEOS LSM
========================================================= */

const SYMPTOMS = [
  {
    id: 'Dolor',
    label: 'Dolor',
    video: '/videos/sintomas/dolor.mp4',
  },
  {
    id: 'Dolor de cabeza',
    label: 'Dolor de cabeza',
    video: '/videos/sintomas/dolor_cabeza.mp4',
  },
  {
    id: 'Mareos',
    label: 'Mareos',
    video: '/videos/sintomas/mareo.mp4',
  },
  {
    id: 'Náuseas',
    label: 'Náuseas',
    video: '/videos/sintomas/nauseas.mp4',
  },
  {
    id: 'Visión borrosa',
    label: 'Visión borrosa',
    video: '/videos/sintomas/vision_borrosa.mp4',
  },
  {
    id: 'Dificultad para respirar',
    label: 'Falta de aire',
    video: '/videos/sintomas/falta_aire.mp4',
  },
  {
    id: 'Palpitaciones',
    label: 'Palpitaciones',
    video: '/videos/sintomas/palpitaciones.mp4',
  },
  {
    id: 'Tos',
    label: 'Tos',
    video: '/videos/sintomas/tos.mp4',
  },
  {
    id: 'Vómito',
    label: 'Vómito',
    video: '/videos/sintomas/vomito.mp4',
  },
  {
    id: 'Hinchazón',
    label: 'Hinchazón',
    video: '/videos/sintomas/hinchazon.mp4',
  },
  {
    id: 'Rigidez',
    label: 'Rigidez',
    video: '/videos/sintomas/rigidez.mp4',
  },
  {
    id: 'Entumecimiento',
    label: 'Entumecimiento',
    video: '/videos/sintomas/entumecimiento.mp4',
  },
  {
    id: 'Golpe',
    label: 'Golpe',
    video: '/videos/sintomas/golpe.mp4',
  },
  {
    id: 'Dificultad para tragar',
    label: 'Dificultad para tragar',
    video: '/videos/sintomas/dificultad_tragar.mp4',
  },
  {
    id: 'Otro',
    label: 'No aparece mi síntoma',
    video: null,
  },
]

const SYMPTOMS_BY_ZONE = {
  Cabeza: [
    'Dolor de cabeza',
    'Mareos',
    'Náuseas',
    'Visión borrosa',
    'Otro',
  ],

  Pecho: [
    'Dolor',
    'Dificultad para respirar',
    'Palpitaciones',
    'Tos',
    'Otro',
  ],

  Abdomen: [
    'Dolor',
    'Náuseas',
    'Vómito',
    'Hinchazón',
    'Otro',
  ],

  Espalda: [
    'Dolor',
    'Rigidez',
    'Entumecimiento',
    'Otro',
  ],

  Brazos: [
    'Dolor',
    'Hinchazón',
    'Entumecimiento',
    'Golpe',
    'Otro',
  ],

  Piernas: [
    'Dolor',
    'Hinchazón',
    'Entumecimiento',
    'Golpe',
    'Otro',
  ],

  Cuello: [
    'Dolor',
    'Rigidez',
    'Dificultad para tragar',
    'Otro',
  ],
}

const ZONE_TEXT = {
  Cabeza: 'la cabeza',
  Cuello: 'el cuello',
  Pecho: 'el pecho',
  Espalda: 'la espalda',
  Abdomen: 'el abdomen',
  Brazos: 'los brazos',
  Piernas: 'las piernas',
}

/* =========================================================
   ESCALA VISUAL DE INTENSIDAD
========================================================= */

const FACES = [
  {
    sev: 1,
    label: 'Poco',
    color: '#22C55E',
    mouth: 'M30 60 Q50 80 70 60',
    brow: false,
  },
  {
    sev: 2,
    label: 'Moderado',
    color: '#84CC16',
    mouth: 'M30 63 Q50 73 70 63',
    brow: false,
  },
  {
    sev: 3,
    label: 'Fuerte',
    color: '#EAB308',
    mouth: 'M32 66 L68 66',
    brow: false,
  },
  {
    sev: 4,
    label: 'Muy fuerte',
    color: '#F97316',
    mouth: 'M30 70 Q50 58 70 70',
    brow: true,
  },
  {
    sev: 5,
    label: 'Extremo',
    color: '#EF4444',
    mouth: 'M30 73 Q50 52 70 73',
    brow: true,
  },
]

/* =========================================================
   LÓGICA DE TRIAJE INTERNA
   Nota: CRÍTICO / URGENTE / ADMINISTRATIVO NO se muestra
   directamente al paciente.
========================================================= */

function getTriage(zone, symptoms, sev) {
  const dolorPecho = zone === 'Pecho' && symptoms.includes('Dolor')
  const faltaAire = symptoms.includes('Dificultad para respirar')
  const palpitaciones = symptoms.includes('Palpitaciones')
  const visionBorrosa = symptoms.includes('Visión borrosa')
  const dificultadTragar = symptoms.includes('Dificultad para tragar')
  const entumecimiento = symptoms.includes('Entumecimiento')

  const banderaCritica = dolorPecho || faltaAire || palpitaciones

  const banderaUrgente =
    banderaCritica ||
    visionBorrosa ||
    dificultadTragar ||
    entumecimiento

  if ((banderaCritica && sev >= 4) || sev === 5) {
    return 'CRÍTICO'
  }

  if (sev >= 3 || banderaUrgente) {
    return 'URGENTE'
  }

  return 'ADMINISTRATIVO'
}

/* =========================================================
   COMPONENTE PRINCIPAL
========================================================= */

export default function ClinioAccess() {
  const [screen, setScreen] = useState(0)
  const [zone, setZone] = useState(null)
  const [symptoms, setSymptoms] = useState([])
  const [severity, setSeverity] = useState(null)
  const [patient, setPatient] = useState(null)
  const [accessMode, setAccessMode] = useState(null)

  const status = screen === 4 ? getTriage(zone, symptoms, severity) : null

  function reset() {
    setScreen(0)
    setZone(null)
    setSymptoms([])
    setSeverity(null)
    setPatient(null)
    setAccessMode(null)
  }

  function pickZone(nextZone) {
    if (zone !== nextZone) {
      setSymptoms([])
      setSeverity(null)
    }

    setZone(nextZone)
  }

  function toggleSym(id) {
    setSymptoms(prev =>
      prev.includes(id)
        ? prev.filter(symptom => symptom !== id)
        : [...prev, id]
    )
  }

  function startWithQR() {
    setPatient('HC-DEMO-001')
    setAccessMode('qr')
    setScreen(1)
  }

  function startWithoutCode() {
    setPatient(null)
    setAccessMode('anonymous_triage')
    setScreen(1)
  }

  async function submit(sev) {
    const triageStatus = getTriage(zone, symptoms, sev)

    const payload = {
      patientId: patient,
      accessMode,
      bodyZone: zone,
      symptoms,
      severity: sev,
      triageStatus,
      communicationNeed: 'deaf_or_hard_of_hearing',
      channel: 'clinio_access_tablet',
      lsmSupport: true,
    }

    if (MOCK_MODE) {
      console.log('Clinio Access →', payload)
      return
    }

    try {
      await fetch(`${BASE_URL}${ENDPOINT}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } catch (error) {
      console.error(error)
    }
  }

  function pickSeverity(sev) {
    setSeverity(sev)
    submit(sev)
    setScreen(4)
  }

  return (
    <div className="clinio-stage">
      <div className="clinio-device">
        <div className="clinio-statusbar">
          <span>9:41</span>
          <span>••• ▰</span>
        </div>

        <div className="clinio-screen">
          {screen > 0 && (
            <Bar
              screen={screen}
              onBack={() => setScreen(current => Math.max(current - 1, 0))}
              onReset={reset}
            />
          )}

          <div
            className="clinio-content"
            style={{ padding: screen === 0 ? '0' : '0 20px 32px' }}
          >
            {screen === 0 && (
              <S0Login onQr={startWithQR} onNoCode={startWithoutCode} />
            )}

            {screen === 1 && (
              <S1Body
                selected={zone}
                onPick={pickZone}
                onContinue={() => setScreen(2)}
              />
            )}

            {screen === 2 && (
              <S2Symptoms
                bodyZone={zone}
                selected={symptoms}
                onToggle={toggleSym}
                onContinue={() => setScreen(3)}
              />
            )}

            {screen === 3 && (
              <S3Intensity onPick={pickSeverity} />
            )}

            {screen === 4 && (
              <S4Confirm
                status={status}
                accessMode={accessMode}
                onReset={reset}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

/* =========================================================
   PANTALLA 0 — LOGIN / BIENVENIDA
========================================================= */

function S0Login({ onQr, onNoCode }) {
  return (
    <div className="login-pro">
      <section className="login-hero">
        <div className="login-logo-wrap anim-logo">
          <img
            src="/logo.png"
            alt="Clinio Access"
            className="login-logo"
          />
        </div>

        <div className="welcome-copy anim-copy">
          <h1>
            Bienvenido
            <span>Este espacio fue pensado para ti</span>
          </h1>

          <p>Usa la pantalla para decirnos cómo te sientes.</p>
        </div>

        <div className="astro-card astro-card-animate">
          <video
            src="/videos/bienvenida.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="astro-video"
          />
        </div>

        <div className="wave-wrap anim-wave">
          <Waveform />
          <span>Guía visual en Lengua de Señas Mexicana</span>
        </div>

        <div className="login-actions anim-actions">
          <Btn primary full onClick={onQr}>
            Escanear código
          </Btn>

          <Btn outline full onClick={onNoCode}>
            No tengo código
          </Btn>
        </div>
      </section>
    </div>
  )
}

function Waveform() {
  const bars = [5, 10, 16, 9, 22, 14, 8, 20, 12, 6, 18, 11, 5, 15, 9]

  const durations = [
    0.8,
    0.65,
    0.95,
    0.7,
    1,
    0.75,
    0.6,
    0.88,
    0.72,
    0.9,
    0.66,
    0.82,
    1.02,
    0.68,
    0.85,
  ]

  return (
    <div className="waveform">
      {bars.map((height, i) => (
        <div
          key={i}
          style={{
            height,
            animationDelay: `${(i * 0.065).toFixed(3)}s`,
            animationDuration: `${durations[i]}s`,
          }}
        />
      ))}
    </div>
  )
}

/* =========================================================
   BARRA SUPERIOR Y PROGRESO
========================================================= */

function ProgressNums({ screen }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px 0 14px',
      }}
    >
      {[0, 1, 2, 3, 4].map(i => (
        <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
          {i > 0 && (
            <div
              style={{
                width: 22,
                height: 2,
                background: i <= screen ? T.primary : '#DDE6E4',
                margin: '0 2px',
              }}
            />
          )}

          <div
            style={{
              width: 31,
              height: 31,
              borderRadius: '50%',
              background: i <= screen ? T.primary : '#F0F5F4',
              color: i <= screen ? 'white' : '#AAC4BE',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 800,
              fontSize: 13,
              border: i === screen ? `3px solid ${T.primaryDark}` : 'none',
              boxShadow: i === screen ? `0 0 0 4px ${T.primary}22` : 'none',
              transition: 'all .3s',
            }}
          >
            {i + 1}
          </div>
        </div>
      ))}
    </div>
  )
}

function Bar({ screen, onBack, onReset }) {
  return (
    <div
      style={{
        padding: '10px 16px',
        borderBottom: `1px solid ${T.border}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'white',
        position: 'sticky',
        top: 0,
        zIndex: 10,
      }}
    >
      <Btn ghost onClick={onBack}>
        ← Atrás
      </Btn>

      <ProgressNums screen={screen} />

      <Btn ghost onClick={onReset}>
        ↺
      </Btn>
    </div>
  )
}

/* =========================================================
   PANTALLA 1 — ZONA DEL CUERPO
========================================================= */

function S1Body({ selected, onPick, onContinue }) {
  const left = ['Cabeza', 'Pecho', 'Abdomen']
  const right = ['Cuello', 'Espalda', 'Brazos']
  const showBack = selected === 'Espalda'

  const zoneInfo = {
    Cabeza: 'Zona superior del cuerpo',
    Cuello: 'Área entre cabeza y torso',
    Pecho: 'Parte frontal del torso',
    Espalda: 'Parte posterior del torso',
    Abdomen: 'Zona media del cuerpo',
    Brazos: 'Extremidades superiores',
    Piernas: 'Extremidades inferiores',
  }

  const zoneIcon = {
    Cabeza: '◉',
    Cuello: '◎',
    Pecho: '❤',
    Espalda: '⇄',
    Abdomen: '◌',
    Brazos: '⌒',
    Piernas: '∥',
  }

  const isActive = zone => selected === zone

  const partStyle = zone => ({
    fill: isActive(zone) ? '#CCF7EF' : '#EAF4F2',
    stroke: isActive(zone) ? T.primary : '#B0D9D4',
    strokeWidth: isActive(zone) ? 2.4 : 1.5,
    style: {
      cursor: 'pointer',
      transition: 'all .18s ease',
      filter: isActive(zone)
        ? 'drop-shadow(0 8px 12px rgba(0,200,150,.18))'
        : 'none',
    },
    onClick: () => onPick(zone),
  })

  return (
    <div style={{ paddingTop: 22 }}>
      <Title
        q="¿Dónde sientes la molestia?"
        s="Toca una zona del cuerpo"
      />

      <div
        style={{
          background: 'linear-gradient(180deg,#FFFFFF 0%, #F8FCFD 100%)',
          border: `1px solid ${T.border}`,
          borderRadius: 26,
          boxShadow: '0 12px 30px rgba(13,43,62,.06)',
          padding: '16px 12px 18px',
          marginBottom: 14,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 138px 1fr',
            gap: 10,
            alignItems: 'center',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {left.map(z => (
              <ZBtn
                key={z}
                label={z}
                active={selected === z}
                onClick={() => onPick(z)}
              />
            ))}
          </div>

          <div
            style={{
              position: 'relative',
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            {showBack ? (
              <BackBodySvg partStyle={partStyle} />
            ) : (
              <FrontBodySvg partStyle={partStyle} />
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {right.map(z => (
              <ZBtn
                key={z}
                label={z}
                active={selected === z}
                onClick={() => onPick(z)}
              />
            ))}
          </div>
        </div>

        <div style={{ marginTop: 12 }}>
          <ZBtn
            label="Piernas"
            active={selected === 'Piernas'}
            onClick={() => onPick('Piernas')}
          />
        </div>
      </div>

      <div
        style={{
          background: selected
            ? 'linear-gradient(180deg,#F2FFFB 0%, #E8FFF7 100%)'
            : 'linear-gradient(180deg,#FFFFFF 0%, #F8FCFD 100%)',
          border: `1px solid ${selected ? '#B5F0DF' : T.border}`,
          borderRadius: 20,
          padding: '13px 14px',
          marginBottom: 14,
          boxShadow: selected
            ? '0 10px 24px rgba(0,200,150,.10)'
            : '0 8px 20px rgba(13,43,62,.04)',
          transition: 'all .2s ease',
        }}
      >
        <div
          style={{
            fontSize: 12,
            fontWeight: 800,
            color: T.muted,
            marginBottom: 6,
          }}
        >
          {selected ? 'Zona seleccionada' : 'Selecciona una zona'}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 38,
              height: 38,
              borderRadius: 14,
              display: 'grid',
              placeItems: 'center',
              background: selected ? '#CCF7EF' : '#F0F6F7',
              color: selected ? T.primaryDark : '#9DB5BF',
              fontSize: 18,
              fontWeight: 800,
            }}
          >
            {selected ? zoneIcon[selected] : '•'}
          </div>

          <div>
            <div
              style={{
                fontSize: 16,
                fontWeight: 800,
                color: selected ? T.dark : T.muted,
              }}
            >
              {selected || 'Toca el cuerpo o un botón'}
            </div>

            <div
              style={{
                fontSize: 12,
                fontWeight: 700,
                color: T.muted,
                marginTop: 2,
              }}
            >
              {selected
                ? zoneInfo[selected]
                : 'Esto ayuda a ubicar mejor tu molestia.'}
            </div>
          </div>
        </div>
      </div>

      <Btn
        primary
        full
        onClick={onContinue}
        disabled={!selected}
        style={{
          opacity: selected ? 1 : 0.42,
          boxShadow: selected ? '0 14px 26px rgba(0,200,150,.18)' : 'none',
        }}
      >
        Continuar →
      </Btn>

      <p
        style={{
          textAlign: 'center',
          color: T.muted,
          fontSize: 11.5,
          fontWeight: 700,
          marginTop: 10,
        }}
      >
        Puedes cambiar tu selección antes de continuar
      </p>
    </div>
  )
}

function FrontBodySvg({ partStyle }) {
  return (
    <svg viewBox="0 0 130 330" style={{ width: '100%', maxWidth: 138 }}>
      <ellipse cx="65" cy="27" rx="21" ry="24" {...partStyle('Cabeza')} />

      <path
        d="M57,52 C56,58 55,63 55,70 L75,70 C75,63 74,58 73,52 Z"
        {...partStyle('Cuello')}
      />

      <path
        d="M48,70 C38,72 29,78 27,90 C25,108 29,136 35,154 C38,163 45,168 54,168 L76,168 C85,168 92,163 95,154 C101,136 105,108 103,90 C101,78 92,72 82,70 C77,76 72,80 65,80 C58,80 53,76 48,70 Z"
        {...partStyle('Pecho')}
      />

      <path
        d="M48,168 C42,172 38,182 38,194 L38,208 C38,220 47,228 59,228 L71,228 C83,228 92,220 92,208 L92,194 C92,182 88,172 82,168 Z"
        {...partStyle('Abdomen')}
      />

      <path
        d="M27,92 C18,94 13,102 13,116 C13,134 16,158 20,176 C22,185 26,190 31,192 L35,164 C30,144 27,118 27,92 Z"
        {...partStyle('Brazos')}
      />

      <path
        d="M103,92 C112,94 117,102 117,116 C117,134 114,158 110,176 C108,185 104,190 99,192 L95,164 C100,144 103,118 103,92 Z"
        {...partStyle('Brazos')}
      />

      <path
        d="M48,228 C40,230 35,238 35,250 L33,299 C33,310 38,318 47,318 L55,318 C60,316 61,310 59,302 L57,250 C57,238 54,230 48,228 Z"
        {...partStyle('Piernas')}
      />

      <path
        d="M82,228 C90,230 95,238 95,250 L97,299 C97,310 92,318 83,318 L75,318 C70,316 69,310 71,302 L73,250 C73,238 76,230 82,228 Z"
        {...partStyle('Piernas')}
      />
    </svg>
  )
}

function BackBodySvg({ partStyle }) {
  return (
    <svg viewBox="0 0 130 330" style={{ width: '100%', maxWidth: 138 }}>
      <ellipse cx="65" cy="27" rx="21" ry="24" {...partStyle('Cabeza')} />

      <path
        d="M57,52 C56,58 55,64 55,70 L75,70 C75,64 74,58 73,52 Z"
        {...partStyle('Cuello')}
      />

      <path
        d="M47,70 C36,73 27,82 25,98 C24,122 30,150 38,168 C42,177 51,182 60,182 L70,182 C79,182 88,177 92,168 C100,150 106,122 105,98 C103,82 94,73 83,70 C78,77 72,82 65,82 C58,82 52,77 47,70 Z"
        {...partStyle('Espalda')}
      />

      <path
        d="M65,86 C65,108 65,132 65,160"
        fill="none"
        stroke="#00A982"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.85"
      />

      <path
        d="M55,102 C45,110 42,126 48,140"
        fill="none"
        stroke="#00A982"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.42"
      />

      <path
        d="M75,102 C85,110 88,126 82,140"
        fill="none"
        stroke="#00A982"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.42"
      />

      <path
        d="M48,182 C42,186 38,194 38,205 L38,216 C38,226 47,232 59,232 L71,232 C83,232 92,226 92,216 L92,205 C92,194 88,186 82,182 Z"
        {...partStyle('Abdomen')}
      />

      <path
        d="M25,98 C16,101 11,110 11,124 C11,144 15,168 20,186 C22,194 27,199 32,201 L36,170 C30,150 26,124 25,98 Z"
        {...partStyle('Brazos')}
      />

      <path
        d="M105,98 C114,101 119,110 119,124 C119,144 115,168 110,186 C108,194 103,199 98,201 L94,170 C100,150 104,124 105,98 Z"
        {...partStyle('Brazos')}
      />

      <path
        d="M48,232 C40,234 35,242 35,254 L33,299 C33,310 38,318 47,318 L55,318 C60,316 61,310 59,302 L57,254 C57,242 54,234 48,232 Z"
        {...partStyle('Piernas')}
      />

      <path
        d="M82,232 C90,234 95,242 95,254 L97,299 C97,310 92,318 83,318 L75,318 C70,316 69,310 71,302 L73,254 C73,242 76,234 82,232 Z"
        {...partStyle('Piernas')}
      />
    </svg>
  )
}

/* =========================================================
   PANTALLA 2 — SÍNTOMAS FILTRADOS POR ZONA
========================================================= */

function S2Symptoms({ bodyZone, selected, onToggle, onContinue }) {
  const symptomIds = SYMPTOMS_BY_ZONE[bodyZone] || ['Dolor', 'Otro']

  const visibleSymptoms = symptomIds
    .map(id => SYMPTOMS.find(symptom => symptom.id === id))
    .filter(Boolean)

  const zoneText = ZONE_TEXT[bodyZone] || 'esta zona'

  return (
    <div style={{ paddingTop: 24 }}>
      <Title
        q={`¿Qué sientes en ${zoneText}?`}
        s="Selecciona uno o más síntomas"
      />

      <div
        style={{
          textAlign: 'center',
          marginBottom: 16,
          color: T.muted,
          fontSize: 13,
          fontWeight: 800,
        }}
      >
        {selected.length === 0
          ? 'Toca una tarjeta para comenzar'
          : `${selected.length} síntoma${selected.length > 1 ? 's seleccionados' : ' seleccionado'}`}
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 14,
          marginBottom: 24,
        }}
      >
        {visibleSymptoms.map(({ id, label, video }) => {
          const active = selected.includes(id)
          const isOther = id === 'Otro'

          return (
            <button
              key={id}
              onClick={() => onToggle(id)}
              style={{
                gridColumn: isOther ? '1 / -1' : 'auto',
                border: `2px solid ${active ? T.primary : T.border}`,
                borderRadius: 22,
                background: active ? '#F2FFFB' : 'white',
                cursor: 'pointer',
                overflow: 'hidden',
                padding: 0,
                position: 'relative',
                boxShadow: active
                  ? '0 0 0 4px rgba(0,200,150,.12)'
                  : '0 6px 18px rgba(13,43,62,.06)',
                transition: 'all .18s ease',
                fontFamily: 'inherit',
                minHeight: isOther ? 112 : 220,
              }}
            >
              <SymptomMedia
                video={video}
                isOther={isOther}
                active={active}
              />

              {active && (
                <div
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    width: 28,
                    height: 28,
                    borderRadius: '50%',
                    background: T.primary,
                    color: 'white',
                    display: 'grid',
                    placeItems: 'center',
                    fontSize: 15,
                    fontWeight: 900,
                    boxShadow: '0 4px 10px rgba(0,200,150,.28)',
                  }}
                >
                  ✓
                </div>
              )}

              <div
                style={{
                  padding: isOther ? '10px 12px 16px' : '12px 10px 14px',
                  textAlign: 'center',
                  fontSize: isOther ? 16 : 15,
                  fontWeight: 900,
                  color: active ? T.primaryDark : T.dark,
                  lineHeight: 1.25,
                  minHeight: isOther ? 44 : 56,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {label}
              </div>
            </button>
          )
        })}
      </div>

      <Btn
        primary
        full
        onClick={onContinue}
        disabled={selected.length === 0}
        style={{
          opacity: selected.length === 0 ? 0.45 : 1,
          boxShadow:
            selected.length === 0
              ? 'none'
              : '0 14px 26px rgba(0,200,150,.18)',
        }}
      >
        Continuar →
      </Btn>

      <p
        style={{
          textAlign: 'center',
          color: T.muted,
          fontSize: 11.5,
          fontWeight: 700,
          marginTop: 10,
        }}
      >
        Puedes elegir más de un síntoma
      </p>
    </div>
  )
}

function SymptomMedia({ video, isOther, active }) {
  const [hasError, setHasError] = useState(false)

  if (isOther) {
    return (
      <div
        style={{
          height: 58,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: active ? '#E6FFFA' : '#F8FCFD',
          color: active ? T.primaryDark : T.dark,
          fontSize: 30,
          fontWeight: 900,
        }}
      >
        +
      </div>
    )
  }

  if (!video || hasError) {
    return (
      <div
        style={{
          height: 160,
          display: 'grid',
          placeItems: 'center',
          background: '#F8FCFD',
          color: T.primaryDark,
          fontSize: 13,
          fontWeight: 900,
          padding: 14,
          lineHeight: 1.35,
          textAlign: 'center',
        }}
      >
        Video LSM pendiente
      </div>
    )
  }

  return (
    <div
      style={{
        background: '#F6FBFA',
        padding: '10px 10px 0',
      }}
    >
      <video
        src={video}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onError={() => setHasError(true)}
        style={{
          width: '100%',
          height: 150,
          objectFit: 'contain',
          display: 'block',
          borderRadius: 16,
          background: '#F6FBFA',
        }}
      />
    </div>
  )
}

/* =========================================================
   PANTALLA 3 — INTENSIDAD
========================================================= */

function S3Intensity({ onPick }) {
  return (
    <div style={{ paddingTop: 24 }}>
      <Title
        q="¿Qué tan fuerte es tu molestia?"
        s="Toca la cara que mejor te describe"
      />

      <div
        style={{
          display: 'flex',
          gap: 8,
          marginTop: 32,
        }}
      >
        {FACES.map(({ sev, label, color, mouth, brow }) => (
          <button
            key={sev}
            onClick={() => onPick(sev)}
            style={{
              flex: 1,
              border: `2px solid ${T.border}`,
              borderRadius: T.radius,
              background: 'white',
              cursor: 'pointer',
              padding: '14px 4px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              boxShadow: T.shadow,
              transition: 'transform .15s',
              fontFamily: 'inherit',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'scale(1.06)'
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'scale(1)'
            }}
          >
            <svg viewBox="0 0 100 100" width={48}>
              <circle cx="50" cy="50" r="46" fill={color} />

              {brow && (
                <>
                  <path
                    d="M28 36 L42 42"
                    stroke="#1c2b2b"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <path
                    d="M72 36 L58 42"
                    stroke="#1c2b2b"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </>
              )}

              <circle cx="36" cy="46" r="5" fill="#1c2b2b" />
              <circle cx="64" cy="46" r="5" fill="#1c2b2b" />

              <path
                d={mouth}
                stroke="#1c2b2b"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
            </svg>

            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: T.dark,
                textAlign: 'center',
              }}
            >
              {label}
            </span>
          </button>
        ))}
      </div>

      <p
        style={{
          textAlign: 'center',
          color: T.muted,
          fontSize: 12,
          fontWeight: 700,
          marginTop: 20,
        }}
      >
        ☝️ Esto nos ayuda a priorizar tu atención
      </p>
    </div>
  )
}

/* =========================================================
   PANTALLA 4 — CONFIRMACIÓN HUMANA + ASTRO LSM
========================================================= */

function S4Confirm({ status, accessMode, onReset }) {
  const uiMap = {
    CRÍTICO: {
      title: 'Gracias, ya recibimos tu información',
      badge: 'Estamos contigo',
      headline: 'Quédate aquí. El personal va contigo.',
      body: 'No necesitas volver a explicar todo. Ya compartimos lo que seleccionaste para que puedan ayudarte mejor.',
    },

    URGENTE: {
      title: 'Gracias, ya recibimos tu información',
      badge: 'Te atenderemos pronto',
      headline: 'Quédate aquí. Pronto continuaremos contigo.',
      body: 'Tu información ya fue enviada. El personal revisará lo que seleccionaste para atenderte mejor.',
    },

    ADMINISTRATIVO: {
      title: 'Gracias, ya recibimos tu información',
      badge: 'Información recibida',
      headline: 'Tu registro fue completado.',
      body: 'En un momento el personal continuará contigo.',
    },
  }

  const current = uiMap[status] || uiMap.ADMINISTRATIVO

  const modeMessage =
    accessMode === 'qr'
      ? 'Tus datos fueron encontrados correctamente.'
      : 'Tu atención fue registrada sin código. El personal podrá ayudarte a continuar.'

  return (
    <div style={{ paddingTop: 24, textAlign: 'center' }}>
      <h2
        style={{
          fontSize: 21,
          fontWeight: 900,
          color: T.dark,
          margin: '0 0 12px',
          lineHeight: 1.3,
        }}
      >
        {current.title}
      </h2>

      <span
        style={{
          display: 'inline-block',
          background: T.primary,
          color: 'white',
          borderRadius: 999,
          padding: '8px 20px',
          fontWeight: 900,
          fontSize: 13,
          marginBottom: 18,
          boxShadow: '0 10px 22px rgba(0,200,150,.20)',
        }}
      >
        {current.badge}
      </span>

      <div
        style={{
          background: 'linear-gradient(180deg,#FFFFFF 0%, #F6FFFC 100%)',
          borderRadius: 26,
          border: `1px solid ${T.border}`,
          boxShadow: '0 14px 34px rgba(13,43,62,.08)',
          marginBottom: 18,
          overflow: 'hidden',
          padding: '18px 16px 16px',
        }}
      >
        <div
          style={{
            width: 70,
            height: 70,
            borderRadius: '50%',
            background: '#E6FFFA',
            display: 'grid',
            placeItems: 'center',
            margin: '0 auto 14px',
            color: T.primaryDark,
            fontSize: 34,
            fontWeight: 900,
            boxShadow: '0 10px 24px rgba(0,200,150,.12)',
          }}
        >
          ✓
        </div>

        <h3
          style={{
            fontSize: 23,
            fontWeight: 900,
            color: T.dark,
            margin: '0 0 10px',
            lineHeight: 1.25,
          }}
        >
          {current.headline}
        </h3>

        <p
          style={{
            color: T.dark,
            fontSize: 15,
            fontWeight: 700,
            margin: '0 auto 16px',
            lineHeight: 1.55,
            maxWidth: 390,
          }}
        >
          {current.body}
        </p>

        <FinalLsmVideo />

        <div
          style={{
            background: '#F2FFFB',
            border: '1px solid #CCF7EF',
            borderRadius: 18,
            padding: '13px 14px',
            marginTop: 14,
          }}
        >
          <p
            style={{
              color: T.primaryDark,
              fontSize: 14,
              fontWeight: 800,
              margin: 0,
              lineHeight: 1.45,
            }}
          >
            El personal sabe que necesitas una atención visual y accesible.
          </p>
        </div>
      </div>

      <p
        style={{
          color: T.muted,
          fontSize: 12.5,
          fontWeight: 700,
          margin: '0 0 24px',
          lineHeight: 1.45,
        }}
      >
        {modeMessage}
      </p>

      <Btn outline full onClick={onReset}>
        Finalizar
      </Btn>
    </div>
  )
}

function FinalLsmVideo() {
  const [hasError, setHasError] = useState(false)

  return (
    <div
      style={{
        background: '#F8FCFD',
        border: `1px solid ${T.border}`,
        borderRadius: 20,
        padding: '12px',
        marginTop: 8,
      }}
    >
      {!hasError ? (
        <video
          src="/videos/final_lsm.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          onError={() => setHasError(true)}
          style={{
            width: '100%',
            maxHeight: 220,
            objectFit: 'contain',
            display: 'block',
            borderRadius: 16,
            background: '#F8FCFD',
          }}
        />
      ) : (
        <div
          style={{
            height: 170,
            borderRadius: 16,
            background: 'linear-gradient(180deg,#FFFFFF 0%, #EFFFFA 100%)',
            display: 'grid',
            placeItems: 'center',
            border: '1px dashed #B5F0DF',
            color: T.primaryDark,
            fontWeight: 900,
            fontSize: 15,
            padding: 16,
            lineHeight: 1.45,
          }}
        >
          Video LSM final pendiente
        </div>
      )}

      <p
        style={{
          fontSize: 13,
          fontWeight: 800,
          color: T.muted,
          margin: '10px 0 0',
          lineHeight: 1.4,
        }}
      >
        Mensaje en Lengua de Señas Mexicana
      </p>
    </div>
  )
}

/* =========================================================
   COMPONENTES REUTILIZABLES
========================================================= */

function ZBtn({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '10px 12px',
        borderRadius: T.radiusSm,
        border: `2px solid ${active ? T.primary : T.border}`,
        background: active ? '#E6FFFA' : 'white',
        color: active ? T.primaryDark : T.dark,
        fontWeight: 800,
        fontSize: 14,
        cursor: 'pointer',
        transition: 'all .15s',
        textAlign: 'center',
        width: '100%',
        fontFamily: 'inherit',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 44,
      }}
    >
      {label}
    </button>
  )
}

function Title({ q, s }) {
  return (
    <div
      style={{
        marginBottom: 20,
        textAlign: 'center',
      }}
    >
      <h2
        style={{
          fontSize: 22,
          fontWeight: 900,
          color: T.dark,
          margin: '0 0 6px',
          lineHeight: 1.25,
          textAlign: 'center',
        }}
      >
        {q}
      </h2>

      <p
        style={{
          color: T.dark,
          fontSize: 14,
          fontWeight: 800,
          margin: 0,
          textAlign: 'center',
        }}
      >
        {s}
      </p>
    </div>
  )
}

function Btn({
  children,
  onClick,
  primary,
  outline,
  ghost,
  full,
  disabled,
  style = {},
}) {
  const base = {
    border: 'none',
    borderRadius: T.radius,
    padding: '13px 22px',
    fontSize: 15,
    fontWeight: 800,
    cursor: disabled ? 'default' : 'pointer',
    fontFamily: 'inherit',
    width: full ? '100%' : 'auto',
    transition: 'all .15s',
    display: 'inline-block',
    textAlign: 'center',
    ...style,
  }

  const variant = primary
    ? {
        background: T.primary,
        color: 'white',
        border: 'none',
      }
    : outline
      ? {
          background: 'transparent',
          color: T.primaryDark,
          border: `2px solid ${T.primary}`,
        }
      : ghost
        ? {
            background: 'transparent',
            color: T.muted,
            border: 'none',
            padding: '4px 8px',
            fontSize: 13,
          }
        : {}

  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...variant }}>
      {children}
    </button>
  )
}
