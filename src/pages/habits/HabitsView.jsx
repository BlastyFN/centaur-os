import { Navigate, useParams } from 'react-router-dom'
import {
  getDefaultTabSlug,
  getModulePath,
  isValidModuleTab,
} from '../../config/modules'
import HabitsCalendario from './HabitsCalendario'
import HabitsEstadisticas from './HabitsEstadisticas'
import HabitsHoy from './HabitsHoy'
import HabitsLista from './HabitsLista'

function HabitsView() {
  const { tab } = useParams()

  if (!isValidModuleTab('habits', tab)) {
    return (
      <Navigate
        to={getModulePath('habits', getDefaultTabSlug('habits'))}
        replace
      />
    )
  }

  if (tab === 'hoy') return <HabitsHoy />
  if (tab === 'calendario') return <HabitsCalendario />
  if (tab === 'lista') return <HabitsLista />
  if (tab === 'estadisticas') return <HabitsEstadisticas />

  return (
    <Navigate
      to={getModulePath('habits', getDefaultTabSlug('habits'))}
      replace
    />
  )
}

export default HabitsView
