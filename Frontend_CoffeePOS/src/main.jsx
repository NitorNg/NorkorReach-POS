import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import SupabaseAuth from '../Components/SupabseAuth'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <SupabaseAuth />
  </StrictMode>,
)
