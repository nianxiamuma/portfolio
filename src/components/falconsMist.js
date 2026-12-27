export const smooth = n => n*n*(3-2*n)

// Paint the destination once in viewport coordinates. The entire scene shares one moving edge.
export function createMist(stage, curtain) {
  const rear = stage.querySelector('.rear')
  const album = rear.querySelector('.album')
  const feature = album.querySelector('.feature')
  const thumbs = [...album.querySelectorAll('nav button')]
  const output = curtain.getContext('2d')
  const still = document.createElement('canvas')
  const scene = still.getContext('2d')
  function bounds(node) {
    const rect = node.getBoundingClientRect()
    const parent = stage.getBoundingClientRect()
    return { x: rect.x - parent.x, y: rect.y - parent.y, w: rect.width, h: rect.height }
  }
  function paintImage(image) {
    const {x,y,w,h} = bounds(image)
    const style = getComputedStyle(image)
    const [px,py] = style.objectPosition.split(' ').map(value => parseFloat(value) / 100)
    const fit = style.objectFit === 'contain' ? Math.min : Math.max
    if (!image.naturalWidth) return
    const scale = fit(w / image.naturalWidth, h / image.naturalHeight)
    const iw = image.naturalWidth * scale
    const ih = image.naturalHeight * scale
    scene.save()
    scene.beginPath()
    scene.rect(x,y,w,h)
    scene.clip()
    scene.drawImage(image,x + (w-iw)*px,y + (h-ih)*py,iw,ih)
    scene.restore()
  }
  function prepareStill() {
    const {width, height} = stage.getBoundingClientRect()
    const ratio = Math.min(window.devicePixelRatio, 1920/width, 1600/height)
    curtain.width = still.width = Math.round(width*ratio)
    curtain.height = still.height = Math.round(height*ratio)
    scene.scale(ratio,ratio)
    scene.fillStyle = '#05060b'
    scene.fillRect(0,0,width,height)
    const wall = rear.querySelector('.wall')
    paintImage(wall)
    const area = bounds(wall)
    const landscape = width/height > 1.25
    const gradient = landscape
      ? scene.createLinearGradient(area.x + area.w*.78,0,area.x + area.w,0)
      : scene.createLinearGradient(0,area.y+area.h*.82,0,area.y+area.h)
    gradient.addColorStop(0,'rgba(5,6,11,0)')
    gradient.addColorStop(1,'#05060b')
    scene.fillStyle = gradient
    scene.fillRect(0,0,width,height)
    const box = bounds(album)
    scene.shadowColor = '#0009'
    scene.shadowBlur = 60*ratio
    scene.shadowOffsetY = 15*ratio
    scene.fillStyle = '#05060bf5'
    scene.fillRect(box.x,box.y,box.w,box.h)
    scene.shadowColor = 'transparent'
    paintImage(feature)
    thumbs.forEach(button => {
      scene.globalAlpha = button.getAttribute('aria-pressed') === 'true' ? 1 : .65
      paintImage(button.firstElementChild)
      if (button.getAttribute('aria-pressed') === 'true') {
        const frame = bounds(button)
        scene.strokeStyle = '#ecc990'
        scene.lineWidth = 2
        scene.strokeRect(frame.x+1,frame.y+1,frame.w-2,frame.h-2)
      }
    })
    scene.globalAlpha = 1
  }
  const mask = document.createElement('canvas')
  const smoke = document.createElement('canvas')
  const matte = mask.getContext('2d')
  const vapor = smoke.getContext('2d')
  const clamp = n => Math.min(1, Math.max(0,n))
  const noiseTable = Float32Array.from({length:65536},() => Math.random()-.5)
  function noise(x,y) {
    const col = Math.floor(x), row = Math.floor(y)
    const index = (col + row*256) & 65535
    const u = smooth(x-col), v = smooth(y-row)
    const a = noiseTable[index]*(1-u) + noiseTable[(index+1)&65535]*u
    const b = noiseTable[(index+256)&65535]*(1-u) + noiseTable[(index+257)&65535]*u
    return a + (b-a)*v
  }
  function turbulence(x,y) {
    return noise(x,y) + .45*noise(1.85*x+.8*y,1.85*y-.8*x)
      + .21*noise(4.1*x,4.1*y) + .09*noise(8*x+4,8*y)
  }
  let map
  function prepareMist() {
    const aspect = stage.clientWidth / stage.clientHeight
    const width = Math.round(Math.sqrt(145000*aspect))
    const height = Math.round(width/aspect)
    if (map?.width === width && map.height === height) return
    mask.width = smoke.width = width
    mask.height = smoke.height = height
    // Extra rows and columns let the cloud texture drift without a visible wrap.
    const stride = Math.ceil(width*1.14)
    const length = stride*Math.ceil(height*1.16)
    const drift = new Float32Array(length)
    const texture = new Float32Array(length)
    const strands = new Float32Array(length)
    for(let i=0; i<length; i++){
      const x = (i%stride)/width, y = Math.floor(i/stride)/height
      const u = (x-y)*2.5, v = (x+y)*3.6
      const twist = turbulence(u+17,v-8)
      const curl = turbulence(u+twist*.8,v+twist*.7)
      const fold = turbulence(u*1.7+curl,v*2.1+twist*1.8)
      const filament = turbulence(2.6*u+1.85*fold,5.5*v+2.6*curl+1.4*twist)
      drift[i] = .128*twist + .12*curl + .046*fold + .015*filament
      texture[i] = clamp(.55 + .83*fold + .49*filament)
      strands[i] = Math.pow(1-Math.abs(Math.sin(3.7*v + 5*curl + 4.7*fold + filament)),3)
    }
    const opacity = matte.createImageData(width,height)
    opacity.data.fill(255)
    const colors = vapor.createImageData(width,height)
    map = {width,height,stride,drift,texture,strands,opacity,colors}
  }
  const flecks = Array.from({length:180},()=>({
    x:Math.random(),y:Math.random(),phase:Math.random()*6.28,size:.35+Math.random()*1.15
  }))
  function drawMist(t) {
    const {width,height,stride,drift,texture,strands,opacity,colors} = map
    const progress = t*1.48-.24
    const fade = smooth(clamp(Math.min(t,1-t)*6))
    const alpha = opacity.data, rgba = colors.data
    for (let row=0;row<height;row++) {
      const y = row/height
      const dx = width*(.02 + .075*t + .016*Math.sin(13*y-7*t))
      const dy = height*(.015 + .105*t + .012*Math.cos(9*y+5*t))
      const offset = (row+Math.floor(dy))*stride+Math.floor(dx)
      const u = dx - Math.floor(dx), v = dy - Math.floor(dy)
      const a = (1-u)*(1-v), b = u*(1-v), c = (1-u)*v, d = u*v
      for (let col=0;col<width;col++) {
        const i = row*width+col, k = i*4
        const source = offset+col, next = source+stride, base = row*stride+col
        const bend = a*drift[source]+b*drift[source+1]+c*drift[next]+d*drift[next+1]
        const distance = progress - .5*(col/width+y) + drift[base]*.64 + bend*.36
        const transition = smooth(clamp(.5 + distance*6.3))
        alpha[k+3] = 255*transition
        const cloud = .34*texture[base]+.66*(a*texture[source]+b*texture[source+1]+c*texture[next]+d*texture[next+1])
        const vein = .28*strands[base]+.72*(a*strands[source]+b*strands[source+1]+c*strands[next]+d*strands[next+1])
        const density = clamp(1-Math.abs(distance)*3.55)
        const wisp = clamp(1-Math.abs(distance+.068)*4.5)
        const warm = clamp(.46+distance*4+vein*.8)
        rgba[k] = 174+warm*81
        rgba[k+1] = 207+warm*28
        rgba[k+2] = 255-warm*50
        rgba[k+3] = fade*(density*density*(46+181*cloud) + wisp*wisp*(35*cloud+135*vein))
      }
    }
    matte.putImageData(opacity,0,0)
    vapor.putImageData(colors,0,0)
    const w = curtain.width,h = curtain.height
    output.globalCompositeOperation = 'copy'
    output.drawImage(still,0,0)
    output.globalCompositeOperation = 'destination-in'
    output.drawImage(mask,0,0,w,h)
    output.globalCompositeOperation = 'source-over'
    output.drawImage(smoke,0,0,w,h)
    output.fillStyle = '#ffedc1'
    for (const dot of flecks) {
      const age = progress - .5*(dot.x+dot.y)
      const glow = clamp(1-5*Math.abs(age))
      if (!glow) continue
      output.globalAlpha = glow*fade*(.6+.35*Math.cos(dot.phase+20*t))
      output.beginPath()
      output.arc((dot.x+.04*age*Math.sin(dot.phase))*w,(dot.y-age*.22)*h,dot.size,0,2*Math.PI)
      output.fill()
    }
    output.globalAlpha = 1
  }
  return { prepareMist, prepareStill, drawMist }
}