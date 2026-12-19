;(() => {
  const section = document.getElementById('leadership')
  const manifesto = document.getElementById('manifesto')

  // Reuse the smiley's square grid, giving each teammate a different expression.
  const faces = section.querySelector('.team-faces')
  const face = 'M5 0H11V1H13V2H14V3H15V5H16V11H15V13H14V14H13V15H11V16H5V15H3V14H2V13H1V11H0V5H1V3H2V2H3V1H5Z'
  const eyes = [
    'M4 4h2v4H4zM10 4h2v4h-2z',
    'M3 6h1V5h2v1h1v1H5V6H4v1H3zM9 6h1V5h2v1h1v1h-1V6h-2v1H9z',
    'M2 5h12v2h-1v1h-3V7H9V6H7v1H6v1H3V7H2z',
    'M3 6h4v1H3zM10 4h2v4h-2z',
    'M4 5h2v2H4zM10 5h2v2h-2z',
    'M2 4h5v1h2V4h5v4H9V6H7v2H2zM3 5v2h3V5zM10 5v2h3V5z'
  ]
  const smiles = [
    'M3 9h1v1h1v1h6v-1h1V9h1v2h-1v1h-1v1H5v-1H4v-1H3z',
    'M4 9h8v2h-1v1h-1v1H6v-1H5v-1H4z',
    'M6 11h4v-1h1V9h1v2h-1v1H6z',
    'M7 9h2v1h1v2H9v1H7v-1H6v-2h1z',
    'M5 10h1v1h4v-1h1v2H5z'
  ]
  faces.innerHTML = [[0,0],[1,1],[5,2],[4,3],[3,0],[2,2],[0,4],[1,0],[5,1],[4,0]]
    .map(([e,m],i) => `<svg viewBox="0 0 16 16" style="--i:${i}" shape-rendering="crispEdges">
      <path d="${face}"/><g class="expression"><path class="eyes" fill-rule="evenodd" d="${eyes[e]}"/><path d="${smiles[m]}"/></g>
    </svg>`).join('')
  manifesto.querySelectorAll(':scope > h3 span').forEach((word, i) => word.style.setProperty('--word', i))

  if (!('IntersectionObserver' in window)) return
  const enter = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      const group = entry.target === faces ? faces : manifesto
      group.classList.add('entered')
      enter.unobserve(entry.target)
    }
  }, {rootMargin:'0px 0px -8% 0px'})
  enter.observe(faces)
  enter.observe(manifesto.querySelector('h3'))
})()
