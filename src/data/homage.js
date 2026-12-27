const base = import.meta.env.BASE_URL + 'homage/falcons/'

export const FALCONS = {
  key: 'falcons',
  eyebrow: 'TEAM FALCONS',
  title: '2026 Cologne Major',
  members: [
    { name: 'm0NESY', fullName: 'Ilya Osipov', src: base + 'monesy.webp' },
    { name: 'NiKo', fullName: 'Nikola Kovač', src: base + 'niko.webp' },
    { name: 'karrigan', fullName: 'Finn Andersen', src: base + 'karrigan.webp' },
    { name: 'kyousuke', fullName: 'Maksim Lukin', src: base + 'kyousuke.webp' },
    { name: 'TeSeS', fullName: 'René Madsen', src: base + 'teses.webp' },
  ],
  photos: [
    ['cup', '金色彩带下的捧杯时刻'],
    ['victory', 'NiKo 振臂庆祝'],
    ['confetti', '仰望落下的金色彩带'],
    ['embrace', '夺冠后的拥抱'],
    ['outside', '赛场外合影'],
    ['portrait', '浅色头发的选手近照'],
    ['black', '身着黑衣的选手举手致意'],
  ].map(([id, alt]) => ({ id, alt, src: base + id + '.webp', thumb: base + id + '-sm.webp' })),
}
