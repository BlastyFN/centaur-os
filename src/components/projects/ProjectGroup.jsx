import ProjectCard from './ProjectCard'
import styles from './projects.module.css'

function ProjectGroup({
  archetypeId,
  archetypeName,
  projects,
  tasksByProjectId,
  onEditProject,
  onNewTask,
  onEditTask,
}) {
  return (
    <section
      className={styles.group}
      aria-labelledby={`project-group-${archetypeId}`}
    >
      <header className={styles.groupHeader}>
        <h2
          id={`project-group-${archetypeId}`}
          className={`${styles.groupTitle} ${styles.typeArchetypeName}`}
        >
          {archetypeName}
        </h2>
      </header>
      <div className={styles.groupList}>
        {projects.map((project) => (
          <ProjectCard
            key={project.id}
            project={project}
            tasks={tasksByProjectId[project.id] ?? []}
            onEditProject={onEditProject}
            onNewTask={onNewTask}
            onEditTask={onEditTask}
          />
        ))}
      </div>
    </section>
  )
}

export default ProjectGroup
