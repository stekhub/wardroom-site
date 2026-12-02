// Wardroom site. Plain JavaScript, no dependencies. The page works without it; this adds the motion.
;(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  // Tabs: the install panel and the views. Arrow keys move between the tabs.
  for (const tablist of document.querySelectorAll('[role="tablist"]')) {
    const tabs = [...tablist.querySelectorAll('[role="tab"]')]
    const select = (chosen, focus) => {
      for (const tab of tabs) {
        const selected = tab === chosen
        tab.setAttribute('aria-selected', String(selected))
        tab.tabIndex = selected ? 0 : -1
        document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected
      }
      if (focus) chosen.focus()
      tablist.dispatchEvent(new CustomEvent('tabchange', { detail: chosen }))
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(tab, false))
      tab.addEventListener('keydown', (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key]
        if (step !== undefined) {
          event.preventDefault()
          select(tabs[(index + step + tabs.length) % tabs.length], true)
        }
      })
    })
  }

  // The caption below the views follows the chosen view.
  const viewCaption = document.getElementById('view-caption')
  const viewTabs = document.querySelector('.pills[role="tablist"]')
  const showCaption = () => {
    const tab = viewTabs.querySelector('[aria-selected="true"]')
    const panel = document.getElementById(tab.getAttribute('aria-controls'))
    viewCaption.textContent = panel.querySelector('figcaption').textContent.trim()
  }
  if (viewCaption && viewTabs) {
    viewTabs.addEventListener('tabchange', showCaption)
    showCaption()
  }

  // One theme for all screenshots, switched from any of the switches.
  const setTheme = (theme) => {
    if (theme === 'light') {
      // The light screenshots are only loaded when someone asks for them.
      for (const image of document.querySelectorAll('img[data-src]')) {
        image.src = image.dataset.src
        image.removeAttribute('data-src')
      }
    }
    for (const themed of document.querySelectorAll('.themed')) themed.dataset.theme = theme
    for (const button of document.querySelectorAll('[data-set-theme]')) {
      button.setAttribute('aria-pressed', String(button.dataset.setTheme === theme))
    }
  }
  for (const button of document.querySelectorAll('[data-set-theme]')) {
    button.addEventListener('click', () => setTheme(button.dataset.setTheme))
  }

  // Copy buttons.
  for (const button of document.querySelectorAll('.copy')) {
    const label = button.querySelector('span')
    const icon = button.querySelector('use')
    button.addEventListener('click', async () => {
      const text = button.dataset.copy ?? document.getElementById(button.dataset.copyFrom).textContent
      try {
        await navigator.clipboard.writeText(text.trim() + (button.dataset.copyFrom ? '\n' : ''))
      } catch {
        return
      }
      button.classList.add('done')
      label.textContent = 'Copied'
      icon.setAttribute('href', '#i-check')
      setTimeout(() => {
        button.classList.remove('done')
        label.textContent = 'Copy'
        icon.setAttribute('href', '#i-copy')
      }, 1600)
    })
  }

  // Sections come in as they are scrolled to.
  const revealed = document.querySelectorAll('.reveal')
  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          // Also what a jump down the page has passed.
          if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
            entry.target.classList.add('in')
            observer.unobserve(entry.target)
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    revealed.forEach((element) => observer.observe(element))
  } else {
    revealed.forEach((element) => element.classList.add('in'))
  }

  // The navigation gets a firmer background once the page is scrolled, and the window in the hero
  // leans back until it is scrolled into view.
  const nav = document.querySelector('.nav')
  const stage = document.getElementById('stage')
  const stageWindow = stage?.querySelector('.window')
  let scheduled = false
  const onScroll = () => {
    scheduled = false
    nav.classList.toggle('scrolled', window.scrollY > 24)
    if (stageWindow && !reducedMotion) {
      const top = stageWindow.getBoundingClientRect().top
      const progress = Math.min(1, Math.max(0, (top - window.innerHeight * 0.18) / (window.innerHeight * 0.75)))
      stageWindow.style.setProperty('--tilt', (progress * 16).toFixed(2))
    }
  }
  window.addEventListener(
    'scroll',
    () => {
      if (!scheduled) {
        scheduled = true
        requestAnimationFrame(onScroll)
      }
    },
    { passive: true },
  )
  window.addEventListener('resize', onScroll)
  onScroll()

  // The light in a card follows the pointer.
  for (const card of document.querySelectorAll('.card')) {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect()
      card.style.setProperty('--mx', `${event.clientX - box.left}px`)
      card.style.setProperty('--my', `${event.clientY - box.top}px`)
    })
  }

  // The time machine: an illustration with made-up subjects for each era.
  const ERAS = [
    [1986, ['Who needs more than one megabyte?', 'Typing in listings from a magazine', 'Is a hard disk worth the money?', 'Which printer ribbon lasts longest?']],
    [1989, ['Colour monitors: luxury or necessity?', 'My first program on punched cards', 'The best keyboard ever built', 'Should I learn C or stay with Pascal?']],
    [1992, ['Which modem for 2400 baud?', 'Has anyone tried this new free kernel?', 'A mouse: toy or tool?', 'Four megabytes ought to be enough']],
    [1995, ['Is this web thing going to last?', 'My first CD writer', 'Thirteen floppy disks for one program', 'Who reads the manual any more?']],
    [1998, ['Will the year 2000 really break things?', 'Flat screens: worth waiting for?', 'Is 56k as fast as a phone line gets?', 'The sound of a modem, written down']],
    [2000, ['The night when nothing happened', 'Do you still keep floppy disks?', 'Broadband reaches our village', 'My first computer, found in the attic']],
    [2004, ['A gigabyte of mail, for free?', 'Wireless at home: is it safe?', 'Tapes I can no longer read', 'When did computers become quiet?']],
    [2007, ['A phone without keys?', 'Solid state drives: worth it yet?', 'Where did everybody go?', 'Laptops lighter than their manuals']],
    [2011, ['The last shop that sold floppy disks', 'A whole computer for the price of a book', 'Is the desktop computer dying?', 'What was your first password?']],
    [2015, ['Restoring a machine from 1984', 'Who still has a working tape drive?', 'Emulators: the real thing or not?', 'Capacitors, and how to replace them']],
    [2020, ['Everyone works from the kitchen table now', 'Reading a disk nobody has a drive for', 'The magazine listings we typed in', 'Error messages that deserve a museum']],
    [2024, ['The oldest article you ever found here', 'Manuals that were better than the software', 'Bulletin boards you still miss', 'The machine room at night']],
  ]
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const range = document.getElementById('dial-range')
  const year = document.getElementById('dial-year')
  const list = document.getElementById('dial-list')
  if (range && year && list) {
    let shownEra
    const draw = () => {
      const value = Number(range.value)
      year.textContent = String(value)
      range.style.setProperty('--fill', `${((value - range.min) / (range.max - range.min)) * 100}%`)
      const era = [...ERAS].reverse().find(([from]) => value >= from)
      if (era !== shownEra) {
        shownEra = era
        list.replaceChildren(
          ...era[1].map((subject, index) => {
            const item = document.createElement('li')
            const date = document.createElement('span')
            const title = document.createElement('strong')
            title.textContent = subject
            item.append(title)
            date.dataset.month = MONTHS[(index * 5 + era[0]) % MONTHS.length]
            item.append(date)
            return item
          }),
        )
      }
      // The last year has not ended, so its months stay in the past.
      const lastYear = value === Number(range.max)
      for (const date of list.querySelectorAll('span')) {
        const month = lastYear ? MONTHS[MONTHS.indexOf(date.dataset.month) % 10] : date.dataset.month
        date.textContent = `${month} ${value}`
      }
    }
    range.addEventListener('input', draw)
    draw()
  }
})()
