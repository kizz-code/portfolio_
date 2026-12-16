// 05 "My path so far": four stops, oldest first, set left and right of a zig-zag spine.
// `gesture` / `mouth` feed the row's guide-line dot; only the EPAM row gets one.

export const pathHead = {
  index: '05',
  label: 'Path',
  title: 'My path so far',
  intro: 'From the first year of college to a Data Engineer seat at EPAM.',
}

export const pathSteps = [
  {
    no: '05.1',
    // Still studying: the résumé gives Sept 2023 to May 2027.
    date: '2023 to 2027',
    title: 'IET DAVV, Indore',
    text: 'B.Tech in Computer Science and Engineering, graduating May\u00a02027. Networking in C++ on the side: a ping tool and an HTTP client written straight on sockets.',
  },
  {
    no: '05.2',
    date: 'Jun to Dec 2026',
    title: 'Equinext Strategies',
    // No month count: Work gives the exact dates (22 Jun to 1 Dec 2026).
    text: 'Owned a live mutual fund platform end to end, signed off by the partner.',
  },
  {
    no: '05.3',
    date: 'Dec 2026',
    title: "EPAM's data programme",
    text: 'Python, SQL window functions, data warehousing and Hadoop, before joining.',
  },
  {
    no: '05.4',
    date: 'Jan 2027',
    title: 'EPAM Systems',
    text: 'Data Engineer intern.',
    gesture: 'salute',
    mouth: 'smile',
    // Perch 8: he salutes from this row's top rule.
    perch: 'path-epam',
  },
]
