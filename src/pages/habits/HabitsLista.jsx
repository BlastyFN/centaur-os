import { useEffect, useMemo, useState } from 'react'
import HabitGroup from '../../components/habits/HabitGroup'
import HabitModal from '../../components/habits/HabitModal'
import HabitViewModal from '../../components/habits/HabitViewModal'
import AuthLoadingScreen from '../../components/ui/AuthLoadingScreen'
import PageView from '../../components/ui/PageView'
import PageHeader from '../../components/ui/PageHeader'
import Button from '../../components/ui/Button'
import Alert from '../../components/ui/Alert'
import EmptyState from '../../components/ui/EmptyState'
import habitStyles from '../../components/habits/habits.module.css'
import { useAuth } from '../../context/AuthContext'
import { subscribeUserArchetypes } from '../../lib/archetypes'
import { subscribeUserHabits } from '../../lib/habits'

const LOAD_ERROR_MESSAGE =
  'No se pudieron cargar tus hábitos. Intenta de nuevo más tarde.'

const ORPHAN_ARCHETYPE_ID = 'orphan'

function getArchetypeLabel(archetypeId, archetypeNamesById) {
  if (!archetypeId) return 'Sin arquetipo'
  return archetypeNamesById[archetypeId] ?? 'Arquetipo desconocido'
}

function HabitsLista() {
  const { user } = useAuth()
  const [habits, setHabits] = useState([])
  const [archetypes, setArchetypes] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingHabit, setEditingHabit] = useState(null)
  const [viewingHabit, setViewingHabit] = useState(null)

  useEffect(() => {
    if (!user) return undefined

    let habitsReady = false
    let archetypesReady = false

    const maybeFinishLoading = () => {
      if (habitsReady && archetypesReady) {
        setIsLoading(false)
      }
    }

    const unsubscribeHabits = subscribeUserHabits(
      user.uid,
      (data) => {
        setHabits(data)
        habitsReady = true
        setError(null)
        maybeFinishLoading()
      },
      () => {
        setHabits([])
        habitsReady = true
        setIsLoading(false)
        setError(LOAD_ERROR_MESSAGE)
      },
    )

    const unsubscribeArchetypes = subscribeUserArchetypes(
      user.uid,
      (data) => {
        setArchetypes(data)
        archetypesReady = true
        maybeFinishLoading()
      },
      () => {
        setArchetypes([])
        archetypesReady = true
        maybeFinishLoading()
      },
    )

    return () => {
      unsubscribeHabits()
      unsubscribeArchetypes()
      setHabits([])
      setArchetypes([])
      setIsLoading(true)
    }
  }, [user])

  const archetypeNamesById = useMemo(
    () => Object.fromEntries(archetypes.map((item) => [item.id, item.name])),
    [archetypes],
  )

  const groupedHabits = useMemo(() => {
    const habitsByArchetype = habits.reduce((groups, habit) => {
      const key = habit.archetypeId || ORPHAN_ARCHETYPE_ID
      if (!groups[key]) groups[key] = []
      groups[key].push(habit)
      return groups
    }, {})

    const orderedArchetypeIds = [
      ...archetypes
        .map((archetype) => archetype.id)
        .filter((id) => habitsByArchetype[id]?.length),
      ...(habitsByArchetype[ORPHAN_ARCHETYPE_ID] ? [ORPHAN_ARCHETYPE_ID] : []),
    ]

    return orderedArchetypeIds.map((archetypeId) => ({
      archetypeId,
      archetypeName: getArchetypeLabel(
        archetypeId === ORPHAN_ARCHETYPE_ID ? '' : archetypeId,
        archetypeNamesById,
      ),
      habits: habitsByArchetype[archetypeId] ?? [],
    }))
  }, [habits, archetypes, archetypeNamesById])

  if (isLoading) {
    return <AuthLoadingScreen label="Cargando hábitos…" />
  }

  return (
    <>
      <PageView>
        <PageHeader
          title="Lista"
          lead="Hábitos organizados por arquetipo. Visualiza el detalle o edita cada uno desde aquí."
          actions={
            <Button
              type="button"
              variant="primary"
              onClick={() => setIsCreateModalOpen(true)}
            >
              Nuevo hábito
            </Button>
          }
        />

        {error && <Alert tone="error">{error}</Alert>}

        {habits.length === 0 ? (
          <EmptyState message="Aún no tienes hábitos registrados. Crea el primero con el botón de arriba." />
        ) : (
          <div className={habitStyles.groupedList} aria-label="Hábitos por arquetipo">
            {groupedHabits.map((group) => (
              <HabitGroup
                key={group.archetypeId}
                archetypeId={group.archetypeId}
                archetypeName={group.archetypeName}
                habits={group.habits}
                onViewHabit={setViewingHabit}
                onEditHabit={setEditingHabit}
              />
            ))}
          </div>
        )}
      </PageView>

      <HabitModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <HabitModal
        isOpen={!!editingHabit}
        habit={editingHabit}
        onClose={() => setEditingHabit(null)}
      />

      <HabitViewModal
        isOpen={!!viewingHabit}
        habit={viewingHabit}
        archetypeName={
          viewingHabit
            ? getArchetypeLabel(viewingHabit.archetypeId, archetypeNamesById)
            : ''
        }
        onClose={() => setViewingHabit(null)}
      />
    </>
  )
}

export default HabitsLista
