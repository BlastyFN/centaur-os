import { useEffect, useState } from 'react'
import ArchetypeCard from '../../components/archetypes/ArchetypeCard'
import ArchetypeModal from '../../components/archetypes/ArchetypeModal'
import AuthLoadingScreen from '../../components/ui/AuthLoadingScreen'
import PageView from '../../components/ui/PageView'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Alert from '../../components/ui/Alert'
import EmptyState from '../../components/ui/EmptyState'
import { useAuth } from '../../context/AuthContext'
import { subscribeUserArchetypes } from '../../lib/archetypes'
import styles from './ArchetypesInicio.module.css'

const LOAD_ERROR_MESSAGE =
  'No se pudieron cargar tus arquetipos. Intenta de nuevo mas tarde.'

function ArchetypesInicio() {
  const { user } = useAuth()
  const [archetypes, setArchetypes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingArchetype, setEditingArchetype] = useState(null)

  useEffect(() => {
    if (!user) return undefined

    const unsubscribe = subscribeUserArchetypes(
      user.uid,
      (data) => {
        setArchetypes(data)
        setIsLoading(false)
        setError(null)
      },
      () => {
        setArchetypes([])
        setIsLoading(false)
        setError(LOAD_ERROR_MESSAGE)
      },
    )

    return () => {
      unsubscribe()
      setArchetypes([])
      setIsLoading(true)
    }
  }, [user])

  if (isLoading) {
    return <AuthLoadingScreen label="Cargando arquetipos…" />
  }

  return (
    <>
      <PageView>
        <PageHeader
          title="Arquetipos"
          lead="Personas simbólicas que orientan decisiones, hábitos y proyectos."
          actions={
            <Button
              type="button"
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
            >
              Nuevo arquetipo
            </Button>
          }
        />

        {error && <Alert tone="error">{error}</Alert>}

        {archetypes.length === 0 ? (
          <EmptyState message="Aún no tienes arquetipos. Crea el primero con el botón de arriba." />
        ) : (
          <section className={styles.grid} aria-label="Listado de arquetipos">
            {archetypes.map((archetype) => (
              <ArchetypeCard
                key={archetype.id}
                name={archetype.name}
                summary={archetype.summary}
                onClick={() => setEditingArchetype(archetype)}
              />
            ))}
          </section>
        )}
      </PageView>

      <ArchetypeModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <ArchetypeModal
        isOpen={!!editingArchetype}
        archetype={editingArchetype}
        onClose={() => setEditingArchetype(null)}
      />
    </>
  )
}

export default ArchetypesInicio
