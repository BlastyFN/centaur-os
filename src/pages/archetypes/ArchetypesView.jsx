import { Navigate, useParams } from 'react-router-dom'
import {
  getDefaultTabSlug,
  getModulePath,
  isValidModuleTab,
} from '../../config/modules'
import ArchetypesInicio from './ArchetypesInicio'

function ArchetypesView() {
  const { tab } = useParams()

  if (!isValidModuleTab('archetypes', tab)) {
    return (
      <Navigate
        to={getModulePath('archetypes', getDefaultTabSlug('archetypes'))}
        replace
      />
    )
  }

  if (tab === 'inicio') {
    return <ArchetypesInicio />
  }

  return (
    <Navigate
      to={getModulePath('archetypes', getDefaultTabSlug('archetypes'))}
      replace
    />
  )
}

export default ArchetypesView
