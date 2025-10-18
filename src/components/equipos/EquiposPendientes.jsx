import React, { useState, useEffect } from 'react';
import apiService from '../../services/apiService';

const EquiposPendientes = () => {
  const [showWelcome, setShowWelcome] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Estados para datos reales
  const [estadisticas, setEstadisticas] = useState({
    conResponsable: 0,
    sinResponsable: 0,
    completas: 0,
    conUbicacion: 0,
    sinUbicacion: 0,
    incompletas: 0
  });

  const [equiposPendientes, setEquiposPendientes] = useState([]);

  // ✅ Cargar datos reales del backend
  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setLoading(true);
        setError('');

        // Cargar estadísticas
        const statsResponse = await apiService.obtenerEstadisticasPendientes();
        setEstadisticas({
          conResponsable: statsResponse.con_responsable || 0,
          sinResponsable: statsResponse.sin_responsable || 0,
          completas: statsResponse.completas || 0,
          conUbicacion: statsResponse.con_ubicacion || 0,
          sinUbicacion: statsResponse.sin_ubicacion || 0,
          incompletas: statsResponse.incompletas || 0
        });

        // Cargar equipos pendientes
        const equiposResponse = await apiService.obtenerEquiposPendientes();
        setEquiposPendientes(equiposResponse || []);

      } catch (err) {
        console.error('Error cargando datos:', err);
        setError('Error al cargar los datos. Intenta nuevamente.');
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, []);

  // Ocultar bienvenida después de 5 segundos
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, []);

  // Calcular porcentajes para las barras de progreso
  const calcularPorcentaje = (actual, total) => {
    return total > 0 ? (actual / total) * 100 : 0;
  };

  const totalEquipos = estadisticas.conResponsable + estadisticas.sinResponsable;

  // ✅ Mostrar loading mientras se cargan los datos
  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p style={styles.loadingText}>Cargando equipos pendientes...</p>
      </div>
    );
  }

  // ✅ Mostrar error si hay problema con la API
  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorIcon}>⚠️</div>
        <h3 style={styles.errorTitle}>Error al cargar los datos</h3>
        <p style={styles.errorMessage}>{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          style={styles.retryButton}
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Banner de Bienvenida */}
      {showWelcome && (
        <div style={styles.welcomeBanner}>
          <h1 style={styles.welcomeTitle}>¡Bienvenido al Inventario!</h1>
        </div>
      )}

      {/* Título Principal */}
      <div style={styles.header}>
        <h1 style={styles.title}>Equipos Pendientes</h1>
        <p style={styles.subtitle}>
          Total de equipos con observaciones: <strong>{equiposPendientes.length}</strong>
        </p>
      </div>

      {/* Sección de Estadísticas */}
      <div style={styles.statsSection}>
        <h2 style={styles.sectionTitle}>PROGRESO DE EQUIPOS PENDIENTES</h2>
        
        {/* Asignación de Responsable */}
        <div style={styles.statGroup}>
          <h3 style={styles.statTitle}>Asignación de Responsable:</h3>
          <div style={styles.progressContainer}>
            <div style={styles.progressLabel}>
              <span>Con Responsable: [{estadisticas.conResponsable}]</span>
              <span>Sin Responsable: [{estadisticas.sinResponsable}]</span>
            </div>
            <div style={styles.progressBarContainer}>
              <div 
                style={{
                  ...styles.progressBar,
                  width: `${calcularPorcentaje(estadisticas.conResponsable, totalEquipos)}%`,
                  backgroundColor: '#0D4014'
                }}
              />
              <div 
                style={{
                  ...styles.progressBar,
                  width: `${calcularPorcentaje(estadisticas.sinResponsable, totalEquipos)}%`,
                  backgroundColor: '#728C14'
                }}
              />
            </div>
          </div>
        </div>

        {/* Información Incompleta */}
        <div style={styles.statGroup}>
          <h3 style={styles.statTitle}>Información Incompleta:</h3>
          <div style={styles.singleProgressContainer}>
            <div style={styles.progressLabel}>
              <span>Completas: [{estadisticas.completas}]</span>
            </div>
            <div style={styles.progressBarContainer}>
              <div 
                style={{
                  ...styles.progressBar,
                  width: '100%',
                  backgroundColor: '#E5E7EB'
                }}
              />
              <div 
                style={{
                  ...styles.progressBar,
                  width: `${calcularPorcentaje(estadisticas.completas, totalEquipos)}%`,
                  backgroundColor: '#B4BF5E'
                }}
              />
            </div>
          </div>
        </div>

        {/* Asignación de Ubicación */}
        <div style={styles.statGroup}>
          <h3 style={styles.statTitle}>Asignación de Ubicación:</h3>
          <div style={styles.progressContainer}>
            <div style={styles.progressLabel}>
              <span>Con Ubicación: [{estadisticas.conUbicacion}]</span>
              <span>Sin Ubicación: [{estadisticas.sinUbicacion}]</span>
              <span>Incompletas: [{estadisticas.incompletas}]</span>
            </div>
            <div style={styles.progressBarContainer}>
              <div 
                style={{
                  ...styles.progressBar,
                  width: `${calcularPorcentaje(estadisticas.conUbicacion, totalEquipos)}%`,
                  backgroundColor: '#0D4014'
                }}
              />
              <div 
                style={{
                  ...styles.progressBar,
                  width: `${calcularPorcentaje(estadisticas.sinUbicacion, totalEquipos)}%`,
                  backgroundColor: '#728C14'
                }}
              />
              <div 
                style={{
                  ...styles.progressBar,
                  width: `${calcularPorcentaje(estadisticas.incompletas, totalEquipos)}%`,
                  backgroundColor: '#B4BF5E'
                }}
              />
            </div>
          </div>
        </div>

        <div style={styles.reminder}>
          <p>Recuerda que estos son los equipos que tienen pendientes!</p>
        </div>
      </div>

      {/* Línea separadora */}
      <div style={styles.separator}></div>

      {/* Lista de Equipos Pendientes */}
      <div style={styles.equiposList}>
        {equiposPendientes.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🎉</div>
            <h3 style={styles.emptyTitle}>¡No hay equipos pendientes!</h3>
            <p style={styles.emptyMessage}>
              Todos los equipos están al día. Buen trabajo!
            </p>
          </div>
        ) : (
          equiposPendientes
            .sort((a, b) => new Date(a.fecha_pendiente || a.fechaPendiente) - new Date(b.fecha_pendiente || b.fechaPendiente))
            .map((equipo) => (
              <div key={equipo.id} style={styles.equipoCard}>
                <h3 style={styles.equipoTitle}>{equipo.tipo_equipo || equipo.tipo}</h3>
                
                <div style={styles.equipoInfo}>
                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Serial:</span>
                    <span style={styles.infoValue}>{equipo.serie || equipo.serial}</span>
                  </div>
                  <div style={styles.infoRow}>
                    <span style={styles.infoLabel}>Placa:</span>
                    <span style={styles.infoValue}>{equipo.placa || 'N/A'}</span>
                  </div>
                  {equipo.responsable && (
                    <div style={styles.infoRow}>
                      <span style={styles.infoLabel}>Responsable:</span>
                      <span style={styles.infoValue}>{equipo.responsable}</span>
                    </div>
                  )}
                  {equipo.ubicacion && (
                    <div style={styles.infoRow}>
                      <span style={styles.infoLabel}>Ubicación:</span>
                      <span style={styles.infoValue}>{equipo.ubicacion}</span>
                    </div>
                  )}
                </div>

                <div style={styles.estadoSection}>
                  <div style={{
                    ...styles.estadoBadge,
                    backgroundColor: getEstadoColor(equipo.estado || equipo.observacion)
                  }}>
                    {equipo.estado || equipo.observacion || 'Pendiente'}
                  </div>
                </div>

                <div style={styles.observaciones}>
                  {Array.isArray(equipo.observaciones) ? (
                    equipo.observaciones.map((obs, index) => (
                      <div key={index} style={styles.observacion}>
                        • {obs}
                      </div>
                    ))
                  ) : (
                    <div style={styles.observacion}>
                      • {equipo.observaciones || 'Sin observaciones específicas'}
                    </div>
                  )}
                </div>

                {equipo.fecha_pendiente && (
                  <div style={styles.fechaPendiente}>
                    <small>Pendiente desde: {new Date(equipo.fecha_pendiente).toLocaleDateString()}</small>
                  </div>
                )}
              </div>
            ))
        )}
      </div>
    </div>
  );
};

// Función para asignar colores según el estado
const getEstadoColor = (estado) => {
  const colores = {
    'Pendiente por REVISAR': '#B4BF5E', // Green Yellow
    'Pendiente por INSTALAR': '#728C14', // Olive Drab
    'Pendiente por MANTENIMIENTO': '#0D4014', // Forest Green
  };
  return colores[estado] || '#CED9A7'; // Default: Dark Vanilla
};




// Estilos usando tu paleta de colores
const styles = {

loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '4rem 2rem',
    textAlign: 'center'
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #f3f3f3',
    borderTop: '4px solid #0D4014',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    marginBottom: '1rem'
  },
  loadingText: {
    color: '#728C14',
    fontSize: '1.1rem'
  },
  errorContainer: {
    textAlign: 'center',
    padding: '3rem 2rem',
    backgroundColor: '#FEF2F2',
    border: '1px solid #FECACA',
    borderRadius: '8px',
    margin: '2rem'
  },
  errorIcon: {
    fontSize: '3rem',
    marginBottom: '1rem'
  },
  errorTitle: {
    color: '#DC2626',
    marginBottom: '0.5rem'
  },
  errorMessage: {
    color: '#7F1D1D',
    marginBottom: '1.5rem'
  },
  retryButton: {
    backgroundColor: '#0D4014',
    color: 'white',
    border: 'none',
    padding: '0.75rem 1.5rem',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '1rem'
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem 2rem',
    backgroundColor: '#F0F9FF',
    border: '1px solid #BAE6FD',
    borderRadius: '8px'
  },
  emptyIcon: {
    fontSize: '4rem',
    marginBottom: '1rem'
  },
  emptyTitle: {
    color: '#0D4014',
    marginBottom: '0.5rem'
  },
  emptyMessage: {
    color: '#728C14'
  },
  fechaPendiente: {
    marginTop: '1rem',
    textAlign: 'right',
    color: '#6B7280',
    fontSize: '0.85rem'
  },

// Resto de estilos...

  container: {
    padding: '2rem',
    backgroundColor: '#FFFFFF',
    minHeight: '100vh',
    fontFamily: 'Arial, sans-serif'
  },
  welcomeBanner: {
    backgroundColor: '#0D4014',
    color: '#FFFFFF',
    padding: '1.5rem',
    borderRadius: '8px',
    marginBottom: '2rem',
    textAlign: 'center'
  },
  welcomeTitle: {
    margin: 0,
    fontSize: '1.8rem',
    fontWeight: 'bold'
  },
  header: {
    marginBottom: '2rem'
  },
  title: {
    color: '#06090D',
    fontSize: '2rem',
    fontWeight: 'bold',
    margin: 0
  },
  statsSection: {
    backgroundColor: '#F8F9FA',
    padding: '1.5rem',
    borderRadius: '8px',
    marginBottom: '2rem'
  },
  sectionTitle: {
    color: '#06090D',
    fontSize: '1.3rem',
    fontWeight: 'bold',
    marginBottom: '1.5rem'
  },
  statGroup: {
    marginBottom: '1.5rem'
  },
  statTitle: {
    color: '#0D4014',
    fontSize: '1.1rem',
    fontWeight: 'bold',
    marginBottom: '0.5rem'
  },
  progressContainer: {
    marginBottom: '1rem'
  },
  singleProgressContainer: {
    marginBottom: '1rem'
  },
  progressLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
    fontSize: '0.9rem',
    color: '#06090D'
  },
  progressBarContainer: {
    display: 'flex',
    height: '20px',
    backgroundColor: '#E5E7EB',
    borderRadius: '10px',
    overflow: 'hidden'
  },
  progressBar: {
    height: '100%',
    transition: 'width 0.3s ease'
  },
  reminder: {
    textAlign: 'center',
    marginTop: '1rem',
    color: '#728C14',
    fontStyle: 'italic'
  },
  separator: {
    height: '2px',
    backgroundColor: '#CED9A7',
    margin: '2rem 0'
  },
  equiposList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  equipoCard: {
    border: '1px solid #CED9A7',
    borderRadius: '8px',
    padding: '1.5rem',
    backgroundColor: '#FFFFFF'
  },
  equipoTitle: {
    color: '#0D4014',
    fontSize: '1.3rem',
    fontWeight: 'bold',
    marginBottom: '1rem'
  },
  equipoInfo: {
    marginBottom: '1rem'
  },
  infoRow: {
    display: 'flex',
    marginBottom: '0.3rem'
  },
  infoLabel: {
    fontWeight: 'bold',
    color: '#06090D',
    minWidth: '120px'
  },
  infoValue: {
    color: '#06090D'
  },
  estadoSection: {
    marginBottom: '1rem'
  },
  estadoBadge: {
    display: 'inline-block',
    padding: '0.3rem 0.8rem',
    borderRadius: '20px',
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: '0.9rem'
  },
  observaciones: {
    color: '#06090D'
  },
  observacion: {
    marginBottom: '0.3rem',
    fontSize: '0.9rem'
  }
};

export default EquiposPendientes;