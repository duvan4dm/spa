import { useState, useEffect } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2'; // NUEVO: Importamos las alertas bonitas
import './index.css';
import imgMasaje from './assets/masaje.png';
import imgFacial from './assets/facial.png';
import imgManicura from './assets/manicura.png';

function App() {
  const [datosCita, setDatosCita] = useState({
    nombre: '', email: '', telefono: '', fecha: '', hora: '', idServicio: '1' 
  });
  
  const [listaCitas, setListaCitas] = useState([]);
  const [listaServicios, setListaServicios] = useState([]); // NUEVO: Memoria para los servicios

  // NUEVO: Ahora cargamos las citas Y los servicios al mismo tiempo
  const cargarDatos = async () => {
    try {
      const resCitas = await axios.get('http://localhost:8080/api/citas');
      setListaCitas(resCitas.data);

      const resServicios = await axios.get('http://localhost:8080/api/servicios');
      setListaServicios(resServicios.data);
    } catch (error) {
      console.error("Error al cargar los datos:", error);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const manejarCambio = (evento) => {
    setDatosCita({ ...datosCita, [evento.target.name]: evento.target.value });
  };

  const enviarCita = async (evento) => {
    evento.preventDefault();
    const citaParaBackend = {
      fecha: datosCita.fecha,
      hora: datosCita.hora + ":00",
      usuario: { nombre: datosCita.nombre, email: datosCita.email, telefono: datosCita.telefono },
      servicio: { idServicio: parseInt(datosCita.idServicio) } // Tomamos el servicio que el usuario eligió
    };

    try {
      await axios.post('http://localhost:8080/api/citas', citaParaBackend);
      
      // NUEVO: Alerta bonita de éxito
      Swal.fire({
        title: '¡Reserva Confirmada!',
        text: 'Te esperamos en Aura Spa 🌿',
        icon: 'success',
        confirmButtonColor: '#8FA28C'
      });
      
      cargarDatos(); // Recargamos la lista
    } catch (error) {
      // NUEVO: Alerta bonita de error
      Swal.fire({
        title: 'Horario Ocupado',
        text: error.response ? error.response.data : "Error al conectar con el servidor",
        icon: 'error',
        confirmButtonColor: '#d33'
      });
    }
  };

  // NUEVO: Función para cancelar (borrar) una cita
  const cancelarCita = async (idCita) => {
    // Preguntamos primero para evitar borrados por accidente
    const confirmacion = await Swal.fire({
      title: '¿Estás seguro?',
      text: "Se cancelará esta reserva de forma permanente.",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#8FA28C',
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'Volver'
    });

    if (confirmacion.isConfirmed) {
      try {
        await axios.delete(`http://localhost:8080/api/citas/${idCita}`);
        Swal.fire('Cancelada', 'La cita ha sido eliminada.', 'success');
        cargarDatos(); // Recargamos la lista para que desaparezca
      } catch (error) {
        Swal.fire('Error', 'No se pudo cancelar la cita.', 'error');
      }
    }
  };

  return (
    <div>
      <nav className="navbar">
        <a href="#" className="nav-logo">Aura Spa 🌿</a>
        <div className="nav-links">
          <a href="#">Inicio</a>
          <a href="#servicios">Servicios</a>
          <a href="#reservar">Contacto</a>
        </div>
      </nav>

      <header className="hero">
        <h1>Encuentra tu paz interior</h1>
        <p>Relajación profunda y cuidado personal en un ambiente de serenidad.</p>
        <a href="#reservar" className="btn-principal">Reservar cita</a>
      </header>

    <section id="servicios" className="seccion">
        <h2>Nuestros Servicios</h2>
        <div className="grid-servicios">
          
          {/* Tarjeta 1 */}
          <div className="tarjeta-servicio" style={{ 
            backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.5)), url(${imgMasaje})` 
          }}>
            <h3>Masajes Relajantes</h3>
            <p>Libera la tensión acumulada con aceites esenciales.</p>
          </div>

          {/* Tarjeta 2 */}
          <div className="tarjeta-servicio" style={{ 
            backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.5)), url(${imgFacial})` 
          }}>
            <h3>Cuidado Facial</h3>
            <p>Limpieza profunda e hidratación para una piel radiante.</p>
          </div>

          {/* Tarjeta 3 */}
          <div className="tarjeta-servicio" style={{ 
            backgroundImage: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.5)), url(${imgManicura})` 
          }}>
            <h3>Manicura y Pedicura</h3>
            <p>Cuidado estético con productos orgánicos de alta calidad.</p>
          </div>

        </div>
      </section>

      <section id="reservar" className="seccion" style={{ backgroundColor: 'var(--color-fondo)' }}>
        <h2>Agenda tu Visita</h2>
        <div className="contenedor-reservas">
          <form onSubmit={enviarCita} className="formulario-cita">
            
            <label>Elige tu Servicio:</label>
            {/* NUEVO: Menú desplegable dinámico desde la base de datos */}
            <select name="idServicio" onChange={manejarCambio} required style={{ padding: '12px', borderRadius: '4px', border: '1px solid #ddd', fontFamily: 'Montserrat' }}>
              {listaServicios.map(servicio => (
                <option key={servicio.idServicio} value={servicio.idServicio}>
                  {servicio.nombre} - ${servicio.precio}
                </option>
              ))}
            </select>

            <label style={{ marginTop: '15px' }}>Tus Datos Personales:</label>
            <input type="text" name="nombre" placeholder="Nombre completo" onChange={manejarCambio} required />
            <input type="email" name="email" placeholder="Correo electrónico" onChange={manejarCambio} required />
            <input type="tel" name="telefono" placeholder="Teléfono" onChange={manejarCambio} required />
            
            <label style={{ marginTop: '15px' }}>Elige tu Fecha y Hora:</label>
            <input type="date" name="fecha" onChange={manejarCambio} required />
            <input type="time" name="hora" onChange={manejarCambio} required />

            <button type="submit" className="btn-principal" style={{ marginTop: '20px', width: '100%' }}>
              Confirmar Reserva
            </button>
          </form>

          <h3 style={{ marginTop: '40px', borderTop: '1px solid #eee', paddingTop: '20px' }}>Próximas Citas</h3>
          {listaCitas.length === 0 ? (
            <p style={{ color: '#888' }}>No hay citas programadas.</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {listaCitas.map((cita) => (
                <li key={cita.idCita} style={{ padding: '15px 0', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong>{cita.usuario.nombre}</strong><br/>
                    <span style={{ fontSize: '0.9em', color: '#666' }}>{cita.fecha} a las {cita.hora.substring(0,5)} | {cita.servicio.nombre}</span>
                  </div>
                  
                  {/* NUEVO: Botón de cancelar */}
                  <button 
                    onClick={() => cancelarCita(cita.idCita)}
                    style={{ backgroundColor: '#ff4d4f', color: 'white', border: 'none', padding: '8px 12px', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

export default App;