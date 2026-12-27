import type { Gesture, Job, PageSnapshot, RecordedAction, RunRecord, StepRecord } from '../shared/run'

// Display-only .example addresses fill gaps in the recorded-page examples.
function paper(author: string, title: string, journal: string, address: string, size: string | null, body = '') {
  return { author, title, journal, address, size, body } as const
}

export const papers = [
  paper('Abara 2018', 'Dam Density and Spring Flood Peaks', 'Flood Review', 'floodreview.example/spring-floods', '1.2 MB',
    'Spring peaks were lower in valleys with more dams per kilometer.'),
  paper('Lindqvist 2020', 'Wet Meadows After Twenty Years of Beaver Return', 'Meadow Journal', 'meadowjournal.example/wet-meadows', '3.4 MB',
    'Wet meadow area grew in most years after beavers returned.'),
  paper('Reyes 2017', 'Sediment Storage Behind Abandoned Dams', 'Sediment Letters', 'sedimentletters.example/storage', '2.1 MB',
    'Abandoned dams still held sediment ten years after beavers left.'),
  paper('Tamm 2021', 'Groundwater Near Beaver Ponds in Dry Summers', 'Groundwater Notes', 'groundwaternotes.example/dry-summers', '1.8 MB',
    'Wells beside ponds stayed higher through August than wells along open channels.'),
  paper('Whitlock 2022', 'Do Dam Analogues Raise the Water Table?', 'Stream Repair', 'streamrepair.example/water-table', '2.6 MB',
    'Water levels rose near most of the hand-built dams we measured.'),
  paper('Haddad 2019', 'Stream Temperature Below Beaver Ponds', 'Cold Water', 'coldwater.example/temperature', '1.5 MB',
    'Water below deep ponds was cooler at midday than water upstream.'),
  paper('Moreau 2023', 'Fish Passage at Small Natural Dams', 'Fish Passage', 'fishpassage.example/natural-dams', '4.0 MB',
    'Tagged fish passed most small dams when the water was high.'),
  paper('Marrant 2024', 'Slow Water: Beaver Dams and Late-Summer Streamflow', 'Small Catchments', 'smallcatchments.example/14/3/slow-water', null)
] as const

const eighth = papers[7]
const list: PageSnapshot = {
  kind: 'list', title: 'Beaver dam reading list', address: 'drive.example/beaver-dam-reading-list',
  rows: papers.map(({ title, author }) => ({ title, author }))
}
const folder: PageSnapshot = {
  kind: 'drive', title: 'Beaver dams', address: 'drive.example/beaver-dams', count: '7 files',
  files: papers.flatMap(({ author, size }) => size ? [{ name: author + '.pdf', size }] : [])
    .sort((a, b) => a.name.localeCompare(b.name))
}
const search: PageSnapshot = {
  kind: 'search', title: 'Search', address: 'search.example', query: 'slow water beaver dams',
  results: [
    { site: 'smallcatchments.example', title: 'Small Catchments, Volume 14, Issue 3' },
    { site: 'pondnotes.example', title: 'A walk along a slow creek' },
    { site: 'fieldguide.example', title: 'How to spot a beaver dam' }
  ]
}
const issue: PageSnapshot = {
  kind: 'issue', title: 'Small Catchments', address: 'smallcatchments.example/14/3', volume: 'Volume 14, Issue 3', heading: 'In this issue',
  contents: ['Editorial: Reading a Dry Creek', eighth.title, 'Counting Springs by Walking', 'What a Culvert Remembers'],
  linked: eighth.title
}
const article: PageSnapshot = {
  kind: 'article', title: 'Small Catchments', address: eighth.address, controls: { tab: 'Abstract' },
  volume: 'Volume 14, Issue 3', type: 'Research article, 2024',
  heading: eighth.title, authors: 'O. Marrant, T. Reave and I. Kolvik',
  abstract: 'Beaver dams hold back water that would otherwise leave a basin in spring. We compared dammed and undammed headwater streams through four dry summers. Dammed streams peaked lower in May and kept flowing longer into September, when neighboring channels had shrunk to separate pools.',
  caption: 'Figure 1. Relative streamflow from April to October.',
  references: [
    'Abara. Dam Density and Spring Flood Peaks. 2018.',
    'Haddad. Stream Temperature Below Beaver Ponds. 2019.',
    'Tamm. Groundwater Near Beaver Ponds in Dry Summers. 2021.'
  ],
  organizations: ['Larkmoor University', 'Tern Valley College', 'Another organization']
}
const refusal = {
  request: article.address + '.pdf',
  response: '403 Forbidden',
  message: '“This PDF is not included in your current access.”'
}

function action(gesture: Gesture, page: PageSnapshot, target: string, label: string, liveMs = 1300): RecordedAction {
  return { label, liveMs, frame: { kind: 'page', page, target, gesture } }
}

const jobs = {
  open: { id: 'open', active: 'Opening the reading list', settled: 'Opened the reading list', detail: 'Eight papers' },
  save: { id: 'save', active: 'Saving papers to Drive', settled: 'Saved papers to Drive', detail: 'Papers 1 to 7', total: 8 },
  check: { id: 'check', active: 'Checking the Drive folder', settled: 'Checked the Drive folder', detail: 'Seven PDFs' },
  find: { id: 'find', active: 'Finding the eighth paper', settled: 'Found the eighth paper', detail: 'Slow Water' },
  // A failed job never takes the past tense, which would read as a success.
  download: { id: 'download', active: 'Downloading the PDF', settled: 'Download the PDF', detail: 'Access denied', fails: true }
} as const satisfies Record<string, Job>

const steps: StepRecord[] = []
function capture(job: Job, title: string, outcome: string, after: PageSnapshot, actions: RecordedAction[]) {
  steps.push({ id: steps.length + 1, kind: 'captured', title, outcome, job,
    before: steps.at(-1)?.after ?? null, after, actions })
}

capture(jobs.open, 'Open the reading list', 'Read eight titles', list, [
  action('read', list, 'heading', 'Opened the reading list'),
  action('read', list, 'titles', 'Read eight titles'),
  action('read', list, 'row-8', 'Located the eighth paper')
])

for (const [index, paper] of papers.slice(0, 7).entries()) {
  const page: PageSnapshot = {
    kind: 'paper', title: paper.journal, address: paper.address,
    journal: paper.journal, author: paper.author, heading: paper.title, body: paper.body
  }
  capture(jobs.save, 'Save paper ' + (index + 1) + ', ' + paper.author, 'Saved to Drive', page, [
    action('read', page, 'heading', 'Opened ' + paper.author, 750),
    { ...action('click', page, 'download', 'Saved ' + paper.author + '.pdf to Drive', 850),
      note: paper.author + '.pdf saved to Drive' }
  ])
}

capture(jobs.check, 'Check the Drive folder', 'Found seven PDFs', folder, [
  action('read', folder, 'heading', 'Opened the Drive folder'),
  action('read', folder, 'filenames', 'Checked the filenames'),
  action('read', folder, 'count', 'Read “7 files”')
])
capture(jobs.find, 'Search for the eighth paper', 'Found the journal', search, [
  action('search', search, 'query', 'Searched for the eighth paper')
])
capture(jobs.find, 'Open the journal issue', 'Found the article in the contents', issue, [
  action('read', issue, 'heading', 'Opened the journal issue')
])
capture(jobs.find, 'Find the eighth paper', 'Opened the article page', article, [
  action('click', issue, 'slow-water', 'Clicked “Slow Water” in the issue'),
  action('read', article, 'heading', 'Opened the article'),
  action('read', article, 'access-options', 'Read the access options')
])
steps.push({
  id: 13, kind: 'failed', title: 'Download the PDF', outcome: 'Access denied', job: jobs.download,
  before: article, after: null, result: refusal,
  attempt: { tried: 'The PDF link on the article page', obstacle: 'The publisher refused the request' },
  actions: [
    action('click', article, 'download', 'Clicked Download PDF'),
    { label: 'Received 403 Forbidden', liveMs: 2200, frame: { kind: 'result', result: refusal } }
  ]
}, {
  id: 14, kind: 'end', title: 'End the run', outcome: 'Finished with seven saved papers',
  job: null, before: null, after: null, actions: []
})

function freezeRecord<T extends object>(record: T): T {
  for (const value of Object.values(record)) {
    if (value && typeof value === 'object' && !Object.isFrozen(value)) freezeRecord(value)
  }
  return Object.freeze(record)
}

freezeRecord(papers)
export const eighthPaper: RunRecord = freezeRecord<RunRecord>({
  title: 'Save eight papers to Drive',
  prompt: 'Save the eight papers on my beaver dam reading list to Drive.',
  acknowledgment: 'I’ll open your reading list, then save each paper to Drive as a PDF.',
  claims: [
    { text: 'I saved seven papers to Drive.', citation: { tab: 'Evidence', stepId: 9 } },
    { text: 'The publisher blocked access to the eighth.', citation: { tab: 'All Steps', stepId: 13 } }
  ],
  steps,
  evidence: [
    { stepId: 1, description: 'The agent opened the reading list and read eight titles.', targets: ['row-8'] },
    { stepId: 9, description: 'The agent opened the Drive folder and found seven files.', targets: ['count'] },
    { stepId: 12, description: 'The agent opened the article page and read its access options.', targets: ['download', 'organization'] }
  ]
})
