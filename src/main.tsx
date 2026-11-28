import { createRoot } from 'react-dom/client'
import { App } from './App'
import './styles/base.css'
import './styles/discover.css'
import './styles/collection.css'
import './styles/dialog.css'

createRoot(document.getElementById('root')!).render(<App />)
