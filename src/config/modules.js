import { AiOutlineFire } from 'react-icons/ai'
import { BiTargetLock } from 'react-icons/bi'
import { PiStarFour } from 'react-icons/pi'

export const modules = {
  archetypes: {
    id: 'archetypes',
    title: 'Arquetipos',
    label: 'Arquetipos',
    icon: PiStarFour,
    tabs: [{ slug: 'inicio', label: 'Inicio' }],
  },
  habits: {
    id: 'habits',
    title: 'Habit tracker',
    label: 'Hábitos',
    icon: AiOutlineFire,
    tabs: [
      { slug: 'hoy', label: 'Hoy' },
      { slug: 'calendario', label: 'Calendario' },
      { slug: 'lista', label: 'Lista' },
      { slug: 'estadisticas', label: 'Estadísticas' },
    ],
  },
  projects: {
    id: 'projects',
    title: 'Project manager',
    label: 'Proyectos',
    icon: BiTargetLock,
    tabs: [
      { slug: 'backlog', label: 'Backlog' },
      { slug: 'semana', label: 'Semana' },
      { slug: 'timeline', label: 'Timeline' },
    ],
  },
}

export const moduleIds = ['archetypes', 'habits', 'projects']

export const DEFAULT_MODULE = 'archetypes'
export const DEFAULT_LOGIN_PATH = '/archetypes/inicio'
export const PROFILE_PATH = '/perfil'

export function getDefaultTabSlug(moduleId) {
  return modules[moduleId]?.tabs[0]?.slug ?? 'inicio'
}

export function getModulePath(moduleId, tabSlug) {
  return `/${moduleId}/${tabSlug}`
}

export function isValidModuleId(moduleId) {
  return moduleId in modules
}

export function isValidModuleTab(moduleId, tabSlug) {
  const config = modules[moduleId]
  if (!config) return false
  return config.tabs.some((tab) => tab.slug === tabSlug)
}

export function getTabLabel(moduleId, tabSlug) {
  const tab = modules[moduleId]?.tabs.find((item) => item.slug === tabSlug)
  return tab?.label ?? tabSlug
}

export function getModuleIdFromPathname(pathname) {
  const segment = pathname.split('/').filter(Boolean)[0]
  return isValidModuleId(segment) ? segment : null
}
