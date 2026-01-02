import React from 'react';
import VistaInformacion from './vistas/VistaInformacion';
import VistaGestion from './vistas/VistaGestion';
import './ModalEmergente.css';

const ModalEmergente = ({ 
  isOpen, 
  onClose, 
  equipo, 
  modo, // 'ver' o 'gestionar'
  onGuardar 
}) => {
  if (!isOpen) return null;

  // Función intermedia para manejar el guardado
  const manejarGuardado = async (datosActualizados) => {
    console.log('📦 ModalEmergente: Datos recibidos de VistaGestion:', datosActualizados);
    
    try {
      // Verificar que tenemos datos válidos
      if (!datosActualizados || !datosActualizados.serie) {
        console.error('❌ Datos inválidos recibidos:', datosActualizados);
        alert('Error: Datos inválidos para guardar');
        return;
      }
      
      console.log('🔄 ModalEmergente: Llamando a onGuardar...');
      
      // Llamar a la función onGuardar proporcionada por el padre
      await onGuardar(datosActualizados);
      
      // Cerrar modal después de guardar exitosamente
      onClose();
      
    } catch (error) {
      console.error('❌ ModalEmergente: Error en manejarGuardado:', error);
      // No cerramos el modal si hay error, para que el usuario pueda corregir
      alert(`Error al guardar: ${error.message}`);
    }
  };

  return (
    <div className="modal-overlay-estatico" onClick={onClose}>
      <div 
        className="modal-contenido-estatico" 
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header del Modal - Fijo */}
        <div className="modal-header-estatico">
          <h2>
            {modo === 'ver' ? 'Información del Equipo' : 'Editar Equipo'}
            {equipo && equipo.serie && ` - ${equipo.serie}`}
          </h2>
          <button className="modal-cerrar-estatico" onClick={onClose}>
            ✕
          </button>
        </div>

        {/* Contenido con scroll interno */}
        <div className="modal-body-estatico">
          {modo === 'ver' ? (
            <VistaInformacion equipo={equipo} />
          ) : (
            <VistaGestion 
              equipo={equipo} 
              onGuardar={manejarGuardado}  
              onCancelar={onClose}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ModalEmergente;