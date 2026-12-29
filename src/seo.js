import { offices, searchPages, site, staff } from './site-data.js'

// The public route list is shared by the search UI, sitemap, build, and metadata.
// Keep canonical paths extensionless and without a trailing slash (except /).
export const publicPaths = searchPages.map(({ path }) => path)
export const legacyRedirects = {
  '/annoucements': '/announcements',
  '/contact': '/contact-us-directions',
  '/help': '/forms-for-patients',
  '/staff': '/meet-the-staff',
  '/payment': '/payment-faq',
  '/hours': '/hours-of-operation',
}

const titles = {
  '/': 'Windsor Medical Center & Med Sleep, LLC | East Windsor & Union, NJ',
  '/about-us': 'Medical Specialties & About Us',
  '/contact-us-directions': 'East Windsor & Union Office Locations, Phone & Directions',
  '/forms-for-patients': 'Patient Registration & Medical Forms',
  '/meet-the-staff': 'Meet Our Physicians & Office Staff',
  '/payment-faq': 'Payment, Insurance & Cancellation FAQ',
  '/announcements': 'Practice Announcements & Updates',
  '/hours-of-operation': 'Office Hours & Physician Availability',
}

const descriptions = {
  '/': 'Windsor Medical Center & Med Sleep, LLC serves East Windsor and Union, NJ. Find office locations, physician information, appointment details and patient forms.',
  '/about-us': 'Learn about our medical practice in East Windsor and Union, NJ, including internal medicine, nephrology, sleep disorders and professional qualifications.',
  '/contact-us-directions': 'Find the addresses, phone numbers, fax, email and directions for Windsor Medical Center offices in East Windsor and Union, New Jersey. Call before visiting.',
  '/forms-for-patients': 'Access public blank patient registration, medical history, medication, privacy, release and questionnaire forms. Bring completed forms to your appointment.',
  '/meet-the-staff': 'Meet Dr. Rajaram Kandasamy, Dr. Sri Sujanthy Rajaram and the office staff serving Windsor Medical Center patients in East Windsor and Union, NJ.',
  '/payment-faq': 'Review payment methods, insurance questions, copays and appointment cancellation information. Contact your office to confirm current policies.',
  '/announcements': 'Read Windsor Medical Center public practice notices, office availability reminders and links to official public updates on X.',
  '/hours-of-operation': 'Review regular East Windsor and Union office days, telephone availability and physician appointment schedules. Call ahead to confirm availability.',
}

const url = (path) => `${site.domain}${path}`
const organization = { '@id': url('/#practice') }
const website = { '@id': url('/#website') }
const image = url('/images/doctors-home.png')
const physicians = staff.filter((person) => person.role === 'Physician')
const contact = '/contact-us-directions'

function practiceNode(path) {
  const node = {
    '@type': 'MedicalOrganization',
    ...organization,
    name: site.name,
    url: url('/'),
  }
  if (path === '/') {
    node.alternateName = site.shortName
  }
  if (path === '/about-us') {
    node.description = 'Specialty and primary medical services, including internal medicine, sleep disorders and nephrology.'
    node.medicalSpecialty = ['https://schema.org/PrimaryCare', 'https://schema.org/Renal']
  }
  if (path === contact) {
    node.email = site.email
    node.subOrganization = offices.map((office) => ({ '@id': url(`${contact}#${office.id}`) }))
  }
  return node
}

function clinicNodes() {
  // Exact address details are taken from the public Contact page.
  const details = {
    'east-windsor': { locality: 'East Windsor', postalCode: '08512' },
    union: { locality: 'Union', postalCode: '07083' },
  }
  return offices.map((office) => ({
    '@type': 'MedicalClinic',
    '@id': url(`${contact}#${office.id}`),
    name: office.fullName,
    url: url(`${contact}#${office.id}`),
    parentOrganization: organization,
    telephone: office.phoneDial,
    faxNumber: site.faxDial,
    email: site.email,
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${office.street}${office.id === 'union' ? ', Suite 101' : ', Building B'}`,
      addressLocality: details[office.id].locality,
      addressRegion: 'NJ',
      postalCode: details[office.id].postalCode,
      addressCountry: 'US',
    },
    hasMap: office.directions,
    // Do not publish openingHoursSpecification: staff can work remotely,
    // and appointments/actual on-site availability are not guaranteed.
  }))
}

function physicianNodes() {
  return physicians.map((person) => ({
    '@type': 'Physician',
    '@id': url(`/meet-the-staff#${person.id}`),
    url: url(`/meet-the-staff#${person.id}`),
    name: person.name,
    description: `${person.credentials} — ${person.specialties}`,
    image: url(person.image),
    memberOf: organization,
    ...(person.name.includes('Kandasamy')
      ? { medicalSpecialty: 'https://schema.org/Renal' }
      : {}),
    // Schema.org has no exact Sleep Medicine, Internal Medicine or
    // Critical Care enumeration; retain the real specialties in description.
  }))
}

function structuredData(path, title, description) {
  const graph = [{
    '@type': 'WebPage',
    '@id': url(`${path}#webpage`),
    url: url(path),
    name: title,
    description,
    isPartOf: website,
    about: organization,
  }]
  if (path === '/') {
    graph.push({
      '@type': 'WebSite', ...website,
      name: site.name, alternateName: site.shortName, url: url('/'),
      publisher: organization,
    }, practiceNode(path))
  }
  if (path === '/about-us') graph.push(practiceNode(path))
  if (path === contact) graph.push(practiceNode(path), ...clinicNodes())
  if (path === '/meet-the-staff') graph.push(practiceNode(path), ...physicianNodes())
  if (path === '/announcements') graph.push({ ...practiceNode(path), sameAs: [site.xProfileUrl] })
  return { '@context': 'https://schema.org', '@graph': graph }
}

export function getMetadata(path) {
  if (!publicPaths.includes(path)) return {
    title: `Page not found | ${site.shortName}`,
    description: 'The requested page does not exist.',
    robots: 'noindex, follow',
    canonical: null,
    schema: null,
  }
  const title = path === '/' ? titles[path] : `${titles[path]} | ${site.shortName}`
  const description = descriptions[path]
  return {
    title, description, canonical: url(path),
    robots: 'index, follow',
    image,
    schema: structuredData(path, title, description),
  }
}

export function seoTags(path) {
  const m = getMetadata(path)
  const tags = [
    ['title', {}, m.title],
    ['meta', { name: 'description', content: m.description }],
    ['meta', { name: 'robots', content: m.robots }],
  ]
  if (m.canonical) tags.push(
    ['link', { rel: 'canonical', href: m.canonical }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: site.name }],
    ['meta', { property: 'og:title', content: m.title }],
    ['meta', { property: 'og:description', content: m.description }],
    ['meta', { property: 'og:url', content: m.canonical }],
    ['meta', { property: 'og:image', content: m.image }],
    ['meta', { property: 'og:image:alt', content: 'Windsor Medical Center physician feature' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: m.title }],
    ['meta', { name: 'twitter:description', content: m.description }],
    ['meta', { name: 'twitter:image', content: m.image }],
    ['script', { type: 'application/ld+json' }, JSON.stringify(m.schema).replace(/</g, '\\u003c')],
  )
  return tags
}

export function updateMetadata(path) {
  // Replace only our tags; do not disturb unrelated verification tags.
  document.head.querySelectorAll('[data-wmc-seo], title').forEach((tag) => tag.remove())
  for (const [name, attrs, content] of seoTags(path)) {
    const node = document.createElement(name)
    node.setAttribute('data-wmc-seo', '')
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
    if (content !== undefined) node.textContent = content
    document.head.appendChild(node)
  }
}
