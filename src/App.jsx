import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Stories from './pages/Stories'
import Jobs from './pages/Jobs'
import ProgressBar from './components/ProgressBar'

function App() {
  return (
    <BrowserRouter>
      <ProgressBar />
      <Routes>
        <Route path="/" element={<Stories />} />
        <Route path="/jobs" element={<Jobs />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
