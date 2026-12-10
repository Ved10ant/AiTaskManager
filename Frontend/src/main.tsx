import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { Toaster } from "react-hot-toast";
import { GoogleOAuthProvider } from "@react-oauth/google";
import { getGoogleClientId } from "./config/env";


createRoot(document.getElementById('root')!).render(
  <GoogleOAuthProvider clientId={getGoogleClientId()}>
    <StrictMode>
      <App />
      <Toaster position="top-right" toastOptions={{ duration: 4000 }} />
    </StrictMode>
  </GoogleOAuthProvider>
)
