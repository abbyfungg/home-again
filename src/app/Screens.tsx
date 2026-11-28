import { lazy, Suspense } from 'react'
import type { Screen } from '../state/store'

// Code-split each screen so the first load only ships Welcome / Onboarding / Home.
const BuildScreen = lazy(() => import('../features/IsoBuild').then((m) => ({ default: m.IsoBuild })))
const WorldMap = lazy(() => import('../features/WorldMap').then((m) => ({ default: m.WorldMap })))
const VisitScreen = lazy(() => import('../features/Visit').then((m) => ({ default: m.VisitScreen })))
const Neighbourhood = lazy(() => import('../features/Neighbourhood').then((m) => ({ default: m.Neighbourhood })))
const LifeScreen = lazy(() => import('../features/Life').then((m) => ({ default: m.LifeScreen })))
const CapsuleScreen = lazy(() => import('../features/Life').then((m) => ({ default: m.CapsuleScreen })))
const ProfileScreen = lazy(() => import('../features/Life').then((m) => ({ default: m.ProfileScreen })))

export function ScreenLoading() {
  return <div className="screen-loading" role="status" aria-live="polite"><span className="loading-dot" aria-hidden />Opening the door…</div>
}

function pick(screen: Screen) {
  switch (screen.name) {
    case 'build': return <BuildScreen />
    case 'map': return <WorldMap />
    case 'visit': return <VisitScreen homeId={screen.homeId} />
    case 'neighbourhood': return <Neighbourhood />
    case 'chapters': return <LifeScreen />
    case 'profile': return <ProfileScreen />
    case 'capsule': return <CapsuleScreen capsuleId={screen.capsuleId} />
    default: return null
  }
}

export function Screens({ screen }: { screen: Screen }) {
  const el = pick(screen)
  return el ? <Suspense fallback={<ScreenLoading />}>{el}</Suspense> : null
}
