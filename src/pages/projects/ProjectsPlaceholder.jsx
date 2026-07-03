import PageView from '../../components/ui/PageView'
import PageHeader from '../../components/ui/PageHeader'
import EmptyState from '../../components/ui/EmptyState'

function ProjectsPlaceholder({ title, description }) {
  return (
    <PageView>
      <PageHeader title={title} lead={description} />
      <EmptyState message="Esta vista estará disponible próximamente." />
    </PageView>
  )
}

export default ProjectsPlaceholder
