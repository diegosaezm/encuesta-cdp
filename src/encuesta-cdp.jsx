import { useState, useRef } from "react";
import mcdlogo from "./assets/mcdlogo.png";
const YELLOW = "#FFC72C";
const DARK = "#1a1a1a";

const steps = ["location", "overall", "details", "comment", "contact", "done"];

const detailCategories = [
  "La cordialidad del personal",
  "El sabor de la comida",
  "La rapidez del servicio",
];

const ratings = [
  "Muy satisfecho",
  "Satisfecho",
  "Ni satisfecho ni insatisfecho",
  "Insatisfecho",
  "Muy insatisfecho",
];

function RadioGroup({ options, value, onChange, name }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {options.map((opt) => (
        <label
          key={opt}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            cursor: "pointer",
            padding: "12px 16px",
            borderRadius: 12,
            background: value === opt ? "#FFF8E1" : "#f5f5f5",
            border: `2px solid ${value === opt ? YELLOW : "transparent"}`,
            transition: "all 0.2s",
            fontFamily: "'Georgia', serif",
            fontSize: 16,
            color: DARK,
          }}
        >
          <input
            type="radio"
            name={name}
            value={opt}
            checked={value === opt}
            onChange={() => onChange(opt)}
            style={{ display: "none" }}
          />
          <span
            style={{
              width: 22,
              height: 22,
              borderRadius: "50%",
              border: `2px solid ${value === opt ? YELLOW : "#ccc"}`,
              background: value === opt ? YELLOW : "white",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              transition: "all 0.2s",
            }}
          >
            {value === opt && (
              <span
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: "50%",
                  background: "white",
                }}
              />
            )}
          </span>
          {opt}
        </label>
      ))}
    </div>
  );
}

function ProgressBar({ percent }) {
  return (
    <div style={{ textAlign: "center", marginTop: 8 }}>
      <div
        style={{
          width: "100%",
          height: 6,
          background: "#eee",
          borderRadius: 3,
          overflow: "hidden",
          marginBottom: 6,
        }}
      >
        <div
          style={{
            width: `${percent}%`,
            height: "100%",
            background: YELLOW,
            transition: "width 0.4s ease",
            borderRadius: 3,
          }}
        />
      </div>
      <span style={{ fontFamily: "'Georgia', serif", fontSize: 13, fontWeight: "bold", color: "#555" }}>
        {percent}% Terminado
      </span>
    </div>
  );
}
function Logo() {
  return (
    <div style={{ textAlign: "center", padding: "20px 0 10px" }}>
      <img src={mcdlogo} alt="Logo McDonald's" width="120" />
    </div>
  )
}
function WordMeter({ text }) {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const MIN_WORDS = 15;
  const progress = Math.min((words / MIN_WORDS) * 100, 100);
  const isGreen = words >= MIN_WORDS;

  const color = isGreen
    ? "#4CAF50"
    : progress > 60
    ? "#FFC72C"
    : "#e53935";

  const angle = -135 + (progress / 100) * 270;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6, margin: "16px 0" }}>
      <div style={{ position: "relative", width: 100, height: 60 }}>
        <svg width="100" height="60" viewBox="0 0 100 60">
          <path
            d="M10 55 A40 40 0 1 1 90 55"
            fill="none"
            stroke="#e0e0e0"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M10 55 A40 40 0 1 1 90 55"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(progress / 100) * 126} 126`}
            style={{ transition: "stroke-dasharray 0.3s, stroke 0.3s" }}
          />
        </svg>
        <div
          style={{
            position: "absolute",
            bottom: 8,
            left: "50%",
            transform: "translateX(-50%)",
            transformOrigin: "bottom center",
            width: 3,
            height: 30,
            background: color,
            borderRadius: 2,
            transition: "transform 0.3s, background 0.3s",
            transform: `translateX(-50%) rotate(${angle}deg)`,
          }}
        />
      </div>
      <span
        style={{
          fontFamily: "'Georgia', serif",
          fontSize: 13,
          color: color,
          fontWeight: "bold",
          transition: "color 0.3s",
        }}
      >
        {isGreen ? "✓ Suficiente" : `${words} / ${MIN_WORDS} palabras`}
      </span>
    </div>
  );
}

export default function App() {
  const [step, setStep] = useState(0);
  const [location, setLocation] = useState("");
  const [overall, setOverall] = useState("");
  const [details, setDetails] = useState({ 0: "", 1: "", 2: "" });
  const [comment, setComment] = useState("");
  const [contact, setContact] = useState({ nombre: "", apellido: "", email: "", emailConfirm: "" });
  const [responses, setResponses] = useState([]);
  const [error, setError] = useState("");

  const stepPercents = [0, 8, 30, 76, 90, 100];

  function saveAndNext() {
    setError("");

    if (step === 0) {
      if (!location) { setError("Por favor seleccione una ubicación."); return; }
    }
    if (step === 1) {
      if (!overall) { setError("Por favor seleccione una opción."); return; }
    }
    if (step === 2) {
      if (!details[0] || !details[1] || !details[2]) {
        setError("Por favor responda todas las categorías.");
        return;
      }
    }
    if (step === 3) {
      const words = comment.trim().split(/\s+/).filter(Boolean).length;
      if (words < 15) { setError("Por favor escriba al menos 15 palabras en su comentario."); return; }
    }
    if (step === 4) {
      if (!contact.nombre) { setError("Por favor ingrese su nombre."); return; }
      if (!contact.email) { setError("Por favor ingrese su correo."); return; }
      if (contact.email !== contact.emailConfirm) { setError("Los correos no coinciden."); return; }

      const finalData = { location, overall, details, comment, contact };
      const saved = JSON.parse(localStorage.getItem("encuestas_cdp") || "[]");
      saved.push({ ...finalData, timestamp: new Date().toISOString() });
      localStorage.setItem("encuestas_cdp", JSON.stringify(saved));
    }

    setStep((s) => s + 1);
  }

  const containerStyle = {
    maxWidth: 440,
    margin: "0 auto",
    minHeight: "100vh",
    background: "white",
    fontFamily: "'Georgia', serif",
    position: "relative",
  };

  const contentStyle = {
    padding: "0 24px 100px",
  };

  const questionStyle = {
    fontSize: 17,
    color: DARK,
    lineHeight: 1.5,
    margin: "20px 0 20px",
    fontWeight: "normal",
  };

  const btnStyle = {
    position: "fixed",
    bottom: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "100%",
    maxWidth: 440,
    background: YELLOW,
    color: DARK,
    border: "none",
    padding: "18px",
    fontSize: 20,
    fontWeight: "bold",
    cursor: "pointer",
    letterSpacing: 1,
    zIndex: 100,
  };

  const inputStyle = {
    width: "100%",
    padding: "12px 14px",
    border: "1.5px solid #ddd",
    borderRadius: 8,
    fontSize: 15,
    fontFamily: "'Georgia', serif",
    marginTop: 4,
    boxSizing: "border-box",
    outline: "none",
  };

  const labelStyle = {
    fontSize: 14,
    color: "#555",
    display: "block",
    marginBottom: 14,
  };

  return (
    <div style={containerStyle}>
      <Logo />
      <div style={contentStyle}>

        {/* STEP 0: Ubicación */}
        {step === 0 && (
          <>
            <p style={questionStyle}>Seleccione su ubicación</p>
            <RadioGroup
              options={["CDP INTERMODAL", "CDP METRO"]}
              value={location}
              onChange={setLocation}
              name="location"
            />
          </>
        )}

        {/* STEP 1: Satisfacción general */}
        {step === 1 && (
          <>
            <p style={questionStyle}>
              Califique su satisfacción general con respecto a su experiencia en este establecimiento.
            </p>
            <RadioGroup
              options={ratings}
              value={overall}
              onChange={setOverall}
              name="overall"
            />
          </>
        )}

        {/* STEP 2: Detalles */}
        {step === 2 && (
          <>
            {detailCategories.map((cat, i) => (
              <div key={cat} style={{ marginBottom: 24 }}>
                <p
                  style={{
                    ...questionStyle,
                    margin: "0 0 10px",
                    fontSize: 15,
                    fontWeight: "bold",
                    background: i % 2 === 0 ? "#f9f9f9" : "white",
                    padding: "8px 0",
                  }}
                >
                  {cat}
                </p>
                <RadioGroup
                  options={ratings}
                  value={details[i]}
                  onChange={(v) => setDetails((d) => ({ ...d, [i]: v }))}
                  name={`detail_${i}`}
                />
              </div>
            ))}
          </>
        )}

        {/* STEP 3: Comentario */}
        {step === 3 && (
          <>
            <p style={questionStyle}>
              Díganos, en tres o más frases, por qué estuvo completamente satisfecho con su experiencia. No comparta su nombre ni otra información personal.
            </p>
            <WordMeter text={comment} />
            <label style={{ ...labelStyle, marginTop: 8 }}>
              Detalles del comentario
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                placeholder="Escriba aquí su comentario..."
                style={{
                  ...inputStyle,
                  resize: "vertical",
                  marginTop: 6,
                }}
              />
            </label>
          </>
        )}

        {/* STEP 4: Datos de contacto */}
        {step === 4 && (
          <>
            <p style={{ ...questionStyle, fontWeight: "bold" }}>
              Por favor, ingrese los siguientes datos para continuar
            </p>
            <label style={labelStyle}>
              Nombre
              <input
                style={inputStyle}
                value={contact.nombre}
                onChange={(e) => setContact((c) => ({ ...c, nombre: e.target.value }))}
                placeholder="Tu nombre"
              />
            </label>
            <label style={labelStyle}>
              Apellido (no requerido):
              <input
                style={inputStyle}
                value={contact.apellido}
                onChange={(e) => setContact((c) => ({ ...c, apellido: e.target.value }))}
                placeholder="Tu apellido"
              />
            </label>
            <label style={labelStyle}>
              Email
              <input
                style={inputStyle}
                type="email"
                value={contact.email}
                onChange={(e) => setContact((c) => ({ ...c, email: e.target.value }))}
                placeholder="correo@ejemplo.com"
              />
            </label>
            <label style={labelStyle}>
              Confirme la dirección de correo electrónico:
              <input
                style={inputStyle}
                type="email"
                value={contact.emailConfirm}
                onChange={(e) => setContact((c) => ({ ...c, emailConfirm: e.target.value }))}
                placeholder="correo@ejemplo.com"
              />
            </label>
          </>
        )}

        {/* STEP 5: Gracias */}
        {step === 5 && (
          <div style={{ textAlign: "center", padding: "40px 0" }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>🎉</div>
            <h2 style={{ fontFamily: "'Georgia', serif", fontSize: 26, color: DARK, marginBottom: 12 }}>
              ¡Gracias por su opinión!
            </h2>
            <p style={{ color: "#555", fontSize: 16, lineHeight: 1.6 }}>
              Su respuesta ha sido registrada. Valoramos mucho su tiempo y sus comentarios nos ayudan a mejorar.
            </p>
            <div
              style={{
                marginTop: 32,
                padding: "16px",
                background: "#FFF8E1",
                border: `2px solid ${YELLOW}`,
                borderRadius: 12,
                fontSize: 14,
                color: "#777",
              }}
            >
              Encuesta completada ✓
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <p style={{ color: "#e53935", fontSize: 14, marginTop: 12, fontFamily: "sans-serif" }}>
            ⚠ {error}
          </p>
        )}

        {/* Progress */}
        {step < 5 && (
          <div style={{ marginTop: 24 }}>
            <ProgressBar percent={stepPercents[step]} />
          </div>
        )}
      </div>

      {/* Botón */}
      {step < 5 && (
        <button style={btnStyle} onClick={saveAndNext}>
          {step === 4 ? "Finalizar" : "Siguiente"}
        </button>
      )}
    </div>
  );
}
