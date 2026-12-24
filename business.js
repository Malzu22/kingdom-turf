/* Everything specific to the business. Anything left empty stays off the page
   and is listed in the small preview note in the footer. */
window.BIZ = {
  name: 'Kingdom Turf Company',
  area: 'Converse and Schertz',
  cities: ['Converse', 'Schertz', 'Nearby'],

  phone: '',              // shown in the header, estimate section and footer
  email: '',              // shown in the footer
  logo: '',               // e.g. 'img/logo.svg'. Empty uses the drawn grass crown.

  // Texas requires both on any irrigation advertising, websites included (30 TAC 344.70).
  irrigatorName: '',
  irrigatorLicense: '',   // e.g. 'LI0012345'

  // Where estimate requests go: the address of a form service or your own server.
  // It receives the request as JSON. Empty keeps the form in preview mode.
  sendTo: ''
};
