import { Navigate, Route, Routes } from 'react-router'

export function App() {
  return (
    <main>
      <h1>TypePX</h1>
      <Routes>
        <Route path="/" element={<Navigate replace to="/test" />} />
        <Route path="/test" element={<h2>Test</h2>} />
        <Route path="/study" element={<h2>Study</h2>} />
        <Route path="/games" element={<h2>Games</h2>} />
        <Route path="*" element={<p>Không tìm thấy trang.</p>} />
      </Routes>
    </main>
  )
}
