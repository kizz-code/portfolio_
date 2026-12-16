import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
// Base tokens and shared classes load before App, so every section stylesheet (imported by its
// component) comes later in the CSS bundle and can refine .btn, .wrap and friends at equal
// specificity.
import './styles.css'
import App from './App.jsx'

const root = document.getElementById('root')
const app = <React.StrictMode><App /></React.StrictMode>

// Production HTML is prerendered (scripts/prerender.mjs), so hydrate it;
// the dev server serves an empty root, so render from scratch there.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
