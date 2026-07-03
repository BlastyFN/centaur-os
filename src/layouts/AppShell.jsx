import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/layout/Sidebar'
import ModuleNavbar from '../components/layout/ModuleNavbar'
import StarField from '../components/ui/StarField'
import styles from './AppShell.module.css'

function AppShell() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  return (
    <div className={styles.appShell}>
      <Sidebar
        collapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((current) => !current)}
      />

      <div className={styles.mainColumn}>
        <StarField count={60} speed={1} />
        <ModuleNavbar />
        <Outlet />
      </div>
    </div>
  )
}

export default AppShell
