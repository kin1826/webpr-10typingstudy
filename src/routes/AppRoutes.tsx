import { Navigate, Route, Routes } from 'react-router'
import { AppShell } from '../components/layout'
import { GamesRoute } from './GamesRoute'
import { HistoryRoute } from './HistoryRoute'
import { NotFoundRoute } from './NotFoundRoute'
import { StudyRoute } from './StudyRoute'
import { TestRoute } from './TestRoute'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate replace to="/test" />} />
        <Route path="/test" element={<TestRoute />} />
        <Route path="/study" element={<StudyRoute />} />
        <Route path="/study/:lessonId" element={<StudyRoute />} />
        <Route path="/games" element={<GamesRoute />} />
        <Route path="/history" element={<HistoryRoute />} />
        <Route path="*" element={<NotFoundRoute />} />
      </Route>
    </Routes>
  )
}
