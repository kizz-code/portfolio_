import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import './motion.css'

const root = document.getElementById('root')
const app = <React.StrictMode><App /></React.StrictMode>

// Production HTML is prerendered (scripts/prerender.mjs), so hydrate it;
// the dev server serves an empty root, so render from scratch there.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
