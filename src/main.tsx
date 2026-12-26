import { createRoot, hydrateRoot } from 'react-dom/client'
import { Site, resolvePage } from './site'
import './styles.css'
import './desktop.css'
import './profile.css'
import './system.css'

const root = document.getElementById('root')!
const page = resolvePage(
  window.location.pathname,
  root.dataset.locale === 'en' ? 'en' : 'es',
)
document.documentElement.lang = page.locale
const site = <Site {...page} />
if (root.hasChildNodes() && !page.notFound) {
  hydrateRoot(root, site)
} else {
  createRoot(root).render(site)
}
import './expansion.css'
