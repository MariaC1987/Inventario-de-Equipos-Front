import React from 'react';
import VistaInformacion from './vistas/VistaInformacion';
import VistaGestion from './vistas/VistaGestion';
import './ModalEmergente.css';

const ModalEmergente = ({ 
  isOpen, 
  onClose, 
  equipo, 
  modo, // 'ver' o 'gestionar' 
}) => {
  if (!isOpen) return null;

  // Función intermedia para manejar el guardado
const manejarGuardado = async (datosActualizados) => {
  console.log('📦 ModalEmergente: Datos recibidos de VistaGestion:', datosActualizados);
  
  try {
    // ✅ VERIFICACIÓN CRÍTICA: Si ya fue editado exitosamente por editarEquipoUniversal
    if (datosActualizados.success && datosActualizados.message?.includes('actualizado')) {
      console.log('✅ Ya editado por editarEquipoUniversal, solo cerrar modal');
      
      // Mostrar mensaje de éxito
      alert(datosActualizados.message || '✅ Equipo actualizado correctamente');
      
      // Cerrar modal directamente
      onClose();
      return; // ¡NO llamar a onGuardar!
    }
    
    // Verificar que tenemos datos válidos
    if (!datosActualizados || !datosActualizados.serie) {
      console.error('❌ Datos inválidos recibidos:', datosActualizados);
      alert('Error: Datos inválidos para guardar');
      return;
    }
    
    console.log('🔄 ModalEmergente: Llamando a onGuardar del padre...');
    
    // Solo llamar a onGuardar si NO viene de una edición ya completada
    await onGuardar(datosActualizados);
    
    // Cerrar modal después de guardar exitosamente
    onClose();
    
  } catch (error) {
    console.error('❌ ModalEmergente: Error en manejarGuardado:', error);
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