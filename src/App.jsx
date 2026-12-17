
import { useState, useEffect } from "react"; import "./App.css";

import {
  loginAdmin,
  loginParticipant
} from "./services/authService";

import {
  getParticipants,
  getParticipantNames,
  getParticipantPin,
  addParticipant,
  deleteParticipant
} from "./services/participantService";

import {
  createDraw,
  getAssignment
} from "./services/drawService";


function App() {
  const [view, setView] = useState("home");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [participantName, setParticipantName] = useState("");
  const [participants, setParticipants] = useState([]);
  const [copiedPin, setCopiedPin] = useState("");
  const [selectedParticipant, setSelectedParticipant] = useState("");
  const [participantNames, setParticipantNames] = useState([]);
  const [participantPin, setParticipantPin] = useState("");
  const [assignment, setAssignment] = useState(null);

  useEffect(() => {
    if (view === "admin") {
      loadParticipants();
    }
  }, [view]);

  const loadParticipants = async () => {
    try {
      const savedParticipants = await getParticipants();
      setParticipants(savedParticipants);
    } catch (err) {
      console.error("Error cargando participantes:", err);
      setError("No se pudieron cargar los participantes.");
    }
  };
  const handleCopyPin = async (pin) => {
    try {
      await navigator.clipboard.writeText(pin);
      setCopiedPin(pin);

      setTimeout(() => {
        setCopiedPin("");
      }, 2000);
    } catch (err) {
      console.error("Error copiando PIN:", err);
      setError("No se pudo copiar el PIN.");
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await loginAdmin(email, password);
      setView("admin");
    } catch (err) {
      setError("No fue posible iniciar sesión. Verifica tus datos.");
    } finally {
      setLoading(false);
    }
  };

  const handleParticipant = async () => {
    setLoading(true);
    setError("");

    try {
      await loginParticipant();

      const names = await getParticipantNames();
      setParticipantNames(names);

      setView("participant");
    } catch (err) {
      console.error("Error ingresando como participante:", err);
      setError("No fue posible ingresar al sorteo.");
    } finally {
      setLoading(false);
    }
  };


  const handleParticipantAccess = async () => {
    setLoading(true);
    setError("");
    setView("result");

    try {
      const savedPin = await getParticipantPin(selectedParticipant);

      if (!savedPin || savedPin !== participantPin) {
        setError("El PIN ingresado es incorrecto.");
        return;
      }

      const result = await getAssignment(selectedParticipant);

      if (!result) {
        setError("El sorteo todavía no se ha realizado.");
        return;
      }

      setAssignment(result);
      setError("");

    } catch (err) {
      console.error("Error consultando el resultado:", err);
      setError("No se pudo consultar tu resultado.");
    } finally {
      setLoading(false);
    }
  };

  const handleAddParticipant = async (e) => {
    e.preventDefault();

    const name = participantName.trim();

    if (!name) return;

    const alreadyExists = participants.some(
      (person) => person.name.toLowerCase() === name.toLowerCase()
    );

    if (alreadyExists) {
      setError("Este participante ya está registrado.");
      return;
    }

    try {
      await addParticipant(name);
      await loadParticipants();

      setParticipantName("");
      setError("");
    } catch (err) {
      console.error("Error agregando participante:", err);
      setError("No se pudo agregar el participante.");
    }


  };

  const handleCreateDraw = async () => {
    if (participants.length < 2) {
      setError("Necesitas al menos 2 participantes.");
      return;
    }

    const confirmed = window.confirm(
      "¿Deseas realizar un nuevo sorteo?\n\n" +
      "Se cambiarán las asignaciones de TODOS los participantes y se reemplazarán los resultados anteriores.\n\n" +
      "¿Deseas continuar?"
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");

    try {
      await createDraw(participants);

      alert("¡El nuevo sorteo se realizó correctamente! 🎁");
    } catch (err) {
      console.error("Error realizando el sorteo:", err);
      setError(err.message || "No se pudo realizar el sorteo.");
    } finally {
      setLoading(false);
    }
  };









  return (
    <main className="app-container">
      <header className="navbar">
        <div className="brand">
          <span className="brand-icon">✦</span>
          <span>Amigo Secreto | <span>Familia España</span>  </span>
          <span className="hero-decoration">✦</span>

        </div>

        <span className="year">EDICIÓN 2026</span>
      </header>

      <section className="hero">
        <div className="hero-decoration">✧</div>

        <span className="eyebrow">
          ✦ TEMPORADA DE REGALOS ✦
        </span>

        <h1>
          La magia de regalar
          <br />
          <span>está en compartir.</span>
        </h1>

        <p className="hero-description">
          Una sorpresa, una sonrisa y una persona especial.
          Descubre quién será tu amigo secreto esta Navidad.
        </p>

        <div className="gift-icon">🎁</div>

        {view === "home" && (
          <div className="access-cards">
            <article className="access-card">
              <div className="card-icon">♙</div>
              <h2>Administrador</h2>
              <p>
                Gestiona los participantes y organiza
                el sorteo de amigo secreto.
              </p>
              <button
                className="btn btn-gold"
                onClick={() => {
                  setError("");
                  setView("login");
                }}
              >
                Acceder al panel
              </button>
            </article>

            <article className="access-card">
              <div className="card-icon">✧</div>
              <h2>Participante</h2>
              <p>
                Ingresa al sorteo y descubre
                quién será tu persona especial.
              </p>
              <button
                className="btn btn-green"
                onClick={handleParticipant}
                disabled={loading}
              >
                {loading ? "Ingresando..." : "Participar"}
              </button>
            </article>
          </div>
        )}

        {view === "login" && (
          <div className="form-card">
            <h2>Panel de administración</h2>
            <p>Ingresa con tu cuenta de administrador.</p>

            <form onSubmit={handleAdminLogin}>
              <input
                type="email"
                placeholder="Correo electrónico"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <input
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                className="btn btn-gold"
                type="submit"
                disabled={loading}
              >
                {loading ? "Ingresando..." : "Iniciar sesión"}
              </button>
            </form>

            <button
              className="btn-back"
              onClick={() => setView("home")}
            >
              ← Volver
            </button>
          </div>
        )}


        {view === "admin" && (
          <div className="form-card" style={{ maxWidth: "550px", width: "100%" }}>
            <h2>Panel familiar 🎄</h2>

            <p>
              Agrega a todos los integrantes que participarán
              en el amigo secreto.
            </p>

            <form onSubmit={handleAddParticipant}>
              <input
                type="text"
                placeholder="Nombre del participante"
                value={participantName}
                onChange={(e) => setParticipantName(e.target.value)}
                required
              />

              <button
                className="btn btn-gold"
                type="submit"
              >
                + Agregar participante
              </button>
            </form>

            <button
              className="btn btn-green"
              type="button"
              onClick={handleCreateDraw}
              disabled={loading || participants.length < 2}
              style={{ marginTop: "15px" }}
            >
              {loading ? "Realizando sorteo..." : "🎁 Realizar sorteo"}
            </button>

            <div style={{ marginTop: "25px", textAlign: "left" }}>
              <h3>
                Participantes registrados ({participants.length})
              </h3>

              {participants.length === 0 ? (
                <p style={{ opacity: 0.7 }}>
                  Todavía no hay participantes registrados.
                </p>
              ) : (
                <div style={{ display: "grid", gap: "10px" }}>

                  {participants.map((person, index) => (
                    <div
                      key={person.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        flexWrap: "wrap",
                        gap: "10px",
                        padding: "12px 15px",
                        borderRadius: "10px",
                        background: "rgba(255,255,255,0.08)"
                      }}
                    >
                      <span>
                        {index + 1}. {person.name}
                      </span>

                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px"
                      }}>
                        <strong style={{
                          color: "#e8c879",
                          letterSpacing: "2px"
                        }}>
                          {person.pin || "Sin PIN"}
                        </strong>

                        <button
                          type="button"
                          onClick={() => handleCopyPin(person.pin)}
                          disabled={!person.pin}
                          style={{
                            border: "none",
                            borderRadius: "6px",
                            padding: "7px 10px",
                            cursor: "pointer",
                            background: "rgba(255,255,255,0.12)",
                            color: "#fff"
                          }}
                        >
                          {copiedPin === person.pin ? "✓ Copiado" : "Copiar"}
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteParticipant(person.id);
                              await loadParticipants();
                              setError("");
                            } catch (err) {
                              console.error("Error eliminando participante:", err);
                              setError("No se pudo eliminar el participante.");
                            }
                          }}
                          style={{
                            border: "none",
                            background: "transparent",
                            color: "#e88b8b",
                            cursor: "pointer",
                            fontSize: "17px"
                          }}
                          title="Eliminar participante"
                        >
                          ✕
                        </button>
                      </div>
                    </div>
                  ))}

                </div>
              )}
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            <button
              className="btn-back"
              onClick={() => setView("home")}
              style={{ marginTop: "20px" }}
            >
              ← Volver al inicio
            </button>
          </div>
        )}


        {view === "participant" && (
          <div className="form-card">
            <h2>¡Bienvenido al sorteo! 🎄</h2>

            <p>
              Selecciona tu nombre e introduce tu PIN personal
              para continuar.
            </p>

            <select
              className="participant-select"
              value={selectedParticipant}
              onChange={(e) => setSelectedParticipant(e.target.value)}
              required
            >
              <option value="">Selecciona tu nombre</option>

              {participantNames.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </select>

            <input
              type="password"
              placeholder="Ingresa tu PIN de 6 dígitos"
              value={participantPin}
              onChange={(e) => setParticipantPin(e.target.value)}
              maxLength={6}
              inputMode="numeric"
            />

            <button
              className="btn btn-green"
              type="button"
              onClick={handleParticipantAccess}
              disabled={
                !selectedParticipant ||
                participantPin.length !== 6 ||
                loading
              }
            >
              {loading ? "Verificando..." : "Continuar"}
            </button>

            <button
              className="btn-back"
              onClick={() => setView("home")}
            >
              ← Volver al inicio
            </button>
          </div>
        )}

        {view === "result" && (
          <div className="result-card">
            <div className="result-decoration">🎄</div>

            <p className="result-subtitle">
              AMIGO SECRETO 2026
            </p>

            <h2>¡Se está generando tu amigo secreto, esto puede tardar unos minutos!</h2>

            <p className="result-description">
              La persona que te corresponde es...
            </p>



            <div className="recipient-box">
              <span>🎁</span>
              <h1>{assignment?.recipientName}</h1>
            </div>

            <p className="result-secret">
              Recuerda que el presupuesto del regalo es de <strong>20€-30€!</strong> </p>

            <p className="result-secret">
              y recuerda mantener el secreto contigo.</p>

            <button
              className="btn btn-gold"
              onClick={() => {
                setView("participant");
                setParticipantPin("");
                setAssignment(null);
              }}
            >
              Volver
            </button>
          </div>
        )}


        {error && <div className="error-message">{error}</div>}
      </section>

      <footer>
        <p>HECHO POR: Cristian Villamil Andrade</p>

        <div className="footer-social">
          <a
            href="https://www.instagram.com/criisav/"
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram"
          >
            <i className="fa-brands fa-instagram"></i>
          </a>

          <a
            href="https://wa.me/573025892278"
            target="_blank"
            rel="noreferrer"
            aria-label="WhatsApp"
          >
            <i className="fa-brands fa-whatsapp"></i>
          </a>
        </div>

        <span>✦ FELIZ NAVIDAD 2026 ✦</span>
      </footer>
    </main>
  );
}

export default App;
