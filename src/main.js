import React from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './app.js'
import './styles.css'

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('The site root element was not found.')
}

const initialPath = rootElement.dataset.prerenderPath
const year = rootElement.dataset.buildYear ? Number(rootElement.dataset.buildYear) : undefined
const app = React.createElement(
  React.StrictMode,
  null,
  React.createElement(App, { initialPath, year }),
)

if (initialPath) {
  hydrateRoot(rootElement, app)
} else {
  createRoot(rootElement).render(app)
}
