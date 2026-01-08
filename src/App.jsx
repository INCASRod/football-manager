import { AdminProvider } from './context/AdminContext'
import DonvaleFootballManager from './components/DonvaleFootballManager'

function App() {
  return (
    <AdminProvider>
      <DonvaleFootballManager />
    </AdminProvider>
  )
}

export default App
