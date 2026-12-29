import React from 'react'
import { NavigationDrawer, SearchDialog, SiteFooter, SiteHeader } from './components.js'
import {
  AboutPage,
  AnnouncementsPage,
  ContactPage,
  FormsPage,
  HomePage,
  HoursPage,
  NotFoundPage,
  PaymentPage,
  StaffPage,
} from './pages.js'
import { navigate, useCurrentPath } from './router.js'
import { legacyRedirects, updateMetadata } from './seo.js'

const e = React.createElement

const routeTable = {
  '/': HomePage,
  '/about-us': AboutPage,
  '/contact-us-directions': ContactPage,
  '/forms-for-patients': FormsPage,
  '/meet-the-staff': StaffPage,
  '/payment-faq': PaymentPage,
  '/announcements': AnnouncementsPage,
  '/hours-of-operation': HoursPage,
}

export default function App({ initialPath, year } = {}) {
  const currentPath = useCurrentPath(initialPath)
  const [drawerOpen, setDrawerOpen] = React.useState(false)
  const [searchOpen, setSearchOpen] = React.useState(false)

  React.useEffect(() => {
    const redirect = legacyRedirects[currentPath]
    if (redirect) {
      navigate(redirect, { replace: true })
      return
    }
    updateMetadata(currentPath)
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [currentPath])

  const EffectivePage = routeTable[currentPath] || NotFoundPage

  return e(
    React.Fragment,
    null,
    e(SiteHeader, { onMenu: () => setDrawerOpen(true), onSearch: () => setSearchOpen(true) }),
    e(NavigationDrawer, {
      open: drawerOpen,
      currentPath,
      onClose: () => setDrawerOpen(false),
    }),
    e(SearchDialog, { open: searchOpen, onClose: () => setSearchOpen(false) }),
    e('main', { id: 'main-content', className: 'site-main', tabIndex: -1 }, e(EffectivePage)),
    e(SiteFooter, { year }),
  )
}
