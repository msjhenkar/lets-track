const $ = selector => document.querySelector(selector)
const auth = $('#auth'), editor = $('#editor'), modal = $('dialog')
const filter = $('#filter'), search = $('#search')
let registering = false, jobs = [], editing = null
for (const status of ['Applied','Screening','Interview','Offer','Rejected','Withdrawn']) {
  filter.add(new Option(status, status))
  editor.elements.status.add(new Option(status, status))
}

function signOut(message = '') {
  sessionStorage.removeItem('offerpath')
  jobs = []
  modal.close()
  editor.reset()
  auth.reset()
  $('#list').replaceChildren()
  $('#person').textContent = search.value = filter.value = ''
  $('main').hidden = true
  $('#gate').hidden = false
  $('#auth [role=alert]').textContent = message
}

async function api(path, method = 'GET', data) {
  const headers = {}
  const token = sessionStorage.getItem('offerpath')
  if (token) headers.Authorization = 'Bearer ' + token
  if (data) headers['Content-Type'] = 'application/json'
  const response = await fetch(path, {method, headers, body: JSON.stringify(data)})
  const result = await response.json().catch(() => null)
  if (response.status === 401 && token) signOut('Session expired. Please sign in again.')
  if (!response.ok || !result) throw Error(result?.detail || 'Request failed. Please try again.')
  return result
}

async function run(container, action) {
  const alert = container.querySelector('[role=alert]')
  const buttons = container.querySelectorAll('button')
  alert.textContent = ''
  buttons.forEach(button => button.disabled = true)
  try {
    await action()
  } catch (error) {
    alert.textContent = error.message
  } finally {
    buttons.forEach(button => button.disabled = false)
  }
}

$('#toggle').onclick = () => {
  registering = !registering
  $('#nameField').hidden = auth.elements.namedItem('name').disabled = !registering
  $('#password').autocomplete = registering ? 'new-password' : 'current-password'
  $('#password').minLength = registering ? 8 : 1
  $('#password').maxLength = registering ? 128 : 1024
  $('#password').placeholder = registering ? 'At least 8 characters' : 'Enter your password'
  $('#heading').textContent = registering ? 'Create account' : 'Welcome back'
  $('#intro').textContent = registering ? 'Start tracking your applications.' : 'Sign in to your application tracker.'
  $('#submitAuth').textContent = registering ? 'Create account' : 'Sign in'
  $('#promptText').textContent = registering ? 'Already registered?' : 'New to OfferPath?'
  $('#toggle').textContent = registering ? 'Sign in' : 'Create account'
  $('#auth [role=alert]').textContent = ''
}

async function load() {
  jobs = (await api('/applications')).reverse()
  render()
}

async function openTracker() {
  const profile = await api('/auth/test-auth')
  await load()
  $('#person').textContent = profile.name
  auth.reset()
  $('#gate').hidden = true
  $('main').hidden = false
}

auth.onsubmit = event => {
  event.preventDefault()
  run(auth, async () => {
    sessionStorage.removeItem('offerpath')
    const {name,email,password} = Object.fromEntries(new FormData(auth))
    if (registering) {
      await api('/auth/register', 'POST', {name,email,password})
      $('#toggle').onclick()
    }
    const login = await api('/auth/login', 'POST', {email,password})
    sessionStorage.setItem('offerpath', login.access_token)
    await openTracker()
  })
}

function element(tag, value) {
  const node = document.createElement(tag)
  node.textContent = value
  return node
}

function render() {
  const stats = $('#stats')
  stats.replaceChildren()
  for (const [label,status] of [['Total applications'],['Screening','Screening'],['Interviews','Interview'],['Offers','Offer']]) {
    const card = element('div', label)
    card.append(element('b', status ? jobs.filter(j => j.status === status).length : jobs.length))
    stats.append(card)
  }
  const list = $('#list')
  list.replaceChildren()
  for (const job of jobs) {
    if (filter.value && filter.value !== job.status) continue
    const terms = [job.job_title,job.company,job.location,job.source].join(' ').toLowerCase()
    if (!terms.includes(search.value.trim().toLowerCase())) continue
    const row = element('button','')
    row.className = 'row'
    const role = element('span',job.job_title)
    role.append(element('small',[job.company, job.location].filter(Boolean).join(' · ')))
    const badge = element('em',job.status)
    badge.className = job.status
    const date = job.date_applied && new Date(job.date_applied).toLocaleDateString(undefined,{dateStyle:'medium'})
    row.append(role,element('time',date || ''),badge,element('b','›'))
    row.onclick = () => edit(job)
    list.append(row)
  }
  if (!list.childElementCount) list.append(element('p', jobs.length ? 'No matches. Try another search or status.' : 'Add your first application to start tracking it here.'))
}

function updateLink() {
  const url = editor.elements.job_url.value.trim()
  $('#link').hidden = !/^https?:\/\//i.test(url)
  $('#link').href = $('#link').hidden ? '' : url
}

function edit(job) {
  editing = job?.id
  editor.reset()
  if (job) for (const field of editor.querySelectorAll('[name]')) field.value = job[field.name] ?? ''
  $('#title').textContent = job ? 'Edit application' : 'Add application'
  $('#remove').hidden = !job
  $('#editor [role=alert]').textContent = ''
  updateLink()
  modal.showModal()
}

function save(remove) {
  run(editor, async () => {
    const path = '/applications' + (editing ? '/' + editing : '')
    const data = Object.fromEntries(new FormData(editor))
    if (!remove && (!data.company.trim() || !data.job_title.trim())) throw Error('Enter a company and job title.')
    const result = await api(path, remove ? 'DELETE' : editing ? 'PUT' : 'POST', remove ? undefined : data)
    if (remove) jobs = jobs.filter(job => job.id !== editing)
    else if (editing) jobs = jobs.map(job => job.id === editing ? result : job)
    else {
      jobs.unshift(result)
      search.value = filter.value = ''
    }
    modal.close()
    render()
  })
}

editor.onsubmit = event => { event.preventDefault(); save(false) }
editor.elements.job_url.oninput = updateLink
modal.oncancel = event => { if ($('#close').disabled) event.preventDefault() }
$('#remove').onclick = () => { if (confirm('Permanently delete this application?')) save(true) }
$('#close').onclick = () => modal.close()
$('#add').onclick = () => edit()
$('#logout').onclick = () => signOut()
$('#refresh').onclick = () => run($('main'), load)
search.oninput = filter.onchange = render
if (sessionStorage.getItem('offerpath')) run(auth, openTracker)
