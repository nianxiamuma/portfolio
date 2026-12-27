import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HomeCardsPage from '../pages/HomeCardsPage'
import FalconsCard from '../components/FalconsCard'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

it('索引保留锚点并隐藏 Falcons 序号', () => {
  vi.stubGlobal('scrollTo', vi.fn())
  render(<MemoryRouter><HomeCardsPage /></MemoryRouter>)
  const card = screen.getByRole('link', { name: /2026 Cologne Major/ })
  expect(card.getAttribute('href')).toBe('/?nointro#homage-falcons')
  expect(within(card).getByText('冠军阵容与夺冠影像')).toBeTruthy()
  expect(within(card).queryByText(/^\d{2}$/)).toBeNull()
})

it('五人阵容与七张纪念照分面展示，连点仅翻一次，换图后缩略图顺序固定', () => {
  vi.stubGlobal('matchMedia', () => ({ matches: false }))
  render(<FalconsCard />)
  expect(screen.getAllByRole('button').slice(0, 5).map(b => b.getAttribute('aria-label').split(' ')[0]))
    .toEqual(['NiKo', 'm0NESY', 'karrigan', 'kyousuke', 'TeSeS'])
  const flip = screen.getByRole('button', { name: '夺冠影像' })
  fireEvent.click(flip)
  fireEvent.click(flip)
  expect(screen.getByRole('button', { name: '返回阵容' })).toBeTruthy()
  const choices = screen.getAllByRole('button', { name: /^查看/ })
  expect(choices).toHaveLength(7)
  fireEvent.click(choices[2])
  expect(screen.getByRole('img').getAttribute('src')).toMatch(/confetti.webp$/)
  expect(choices[0].getAttribute('aria-label')).toContain('捧杯')
  expect(choices[2].getAttribute('aria-pressed')).toBe('true')
})
