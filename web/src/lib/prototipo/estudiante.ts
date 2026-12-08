/**
 * Lo que el estudiante deja en el taller y sigue valiendo en las mesas
 * siguientes: su franja del oído, medida con el barrido (M0-E10). Sin
 * barrido, {oido_grave} vale 20 Hz y {oido_agudo}, 20 kHz (M0-E11-01).
 */
export const oidoDelEstudiante: { grave: number | null; agudo: number | null } = { grave: null, agudo: null };

export const franjaDelEstudiante = () => ({ grave: oidoDelEstudiante.grave ?? 20, agudo: oidoDelEstudiante.agudo ?? 20000 });
