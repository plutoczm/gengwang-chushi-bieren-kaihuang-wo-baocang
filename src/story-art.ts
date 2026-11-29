const INK = '#282c39';
const BRASS = '#e1b678';

type Ink = string | CanvasGradient;
type Art = ReturnType<typeof makeBrush>;

function makeBrush(context: CanvasRenderingContext2D) {
  function shape(data: string, fill: Ink, edge: Ink = INK, weight = 2): void {
    const path = new Path2D(data);
    context.fillStyle = fill;
    context.fill(path);
    if (weight > 0) {
      context.strokeStyle = edge;
      context.lineWidth = weight;
      context.stroke(path);
    }
  }

  function stroke(data: string, color: Ink, weight: number): void {
    context.strokeStyle = color;
    context.lineWidth = weight;
    context.stroke(new Path2D(data));
  }

  function oval(x: number, y: number, rx: number, ry: number, fill: Ink, angle = 0): void {
    const path = new Path2D();
    path.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    context.fillStyle = fill;
    context.fill(path);
  }

  function wash(top: number, bottom: number, light: string, middle: string, deep: string): CanvasGradient {
    const gradient = context.createLinearGradient(0, top, 0, bottom);
    gradient.addColorStop(0, light);
    gradient.addColorStop(.48, middle);
    gradient.addColorStop(1, deep);
    return gradient;
  }

  // Short, deterministic fibers clipped to the dyed cloth and turned edges.
  function grain(data: string, x: number, y: number, width: number, height: number, count: number): void {
    context.save();
    context.clip(new Path2D(data));
    let seed = 713;
    function random(): number {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    const flecks = new Path2D();
    for (let i = 0; i < count; i++) {
      const px = x + random() * width;
      const py = y + random() * height;
      flecks.moveTo(px, py);
      flecks.lineTo(px + 1 + random() * 3, py - 1 - random() * 3);
    }
    context.strokeStyle = '#ffedc52b';
    context.lineWidth = .8;
    context.stroke(flecks);
    context.restore();
  }

  return { shape, stroke, oval, wash, grain };
}

function paintPossum({ shape, stroke, oval, wash, grain }: Art): void {
  // The swept tail and the second sleeve sit behind the whole figure.
  const tail = 'M211 302C249 306 306 290 319 250C331 215 324 181 306 175C290 170 280 184 288 199C273 197 269 181 279 171C296 150 325 158 336 180C352 212 343 252 326 277C304 312 258 332 213 327Z';
  shape(tail, wash(162, 325, '#f3b6ae', '#ce7e8d', '#8b536e'), INK, 3.6);
  stroke('M222 315C276 319 319 290 332 244C339 220 334 188 322 178', '#ffd3b88e', 2.6);
  stroke('M279 290l7 14m5-23 8 12m4-24 9 10m0-23 9 7m-3-22 9 5m-5-20 9 3m-8-19 8 1m-12-15 9-2m-16-10 7-4m-19-1 3-5', '#75435a86', 1.6);
  shape('M170 175Q223 168 240 196Q253 212 257 228L278 242Q283 252 272 264L234 267L164 234Z',
    wash(175, 266, '#557677', '#37545c', '#273641'), INK, 4);

  const robe = 'M155 177Q182 170 207 187C225 201 228 218 227 240C225 271 239 307 252 327Q261 340 243 342C193 352 114 346 71 329Q101 302 111 263L116 222Q122 192 155 177Z';
  shape(robe, wash(177, 344, '#86a39a', '#426b6e', '#273c56'), INK, 4.5);
  shape('M86 318Q117 302 129 266L133 238L158 234Q153 284 130 330Q106 327 86 318Z', '#acc0a74c', INK, 0);
  shape('M199 185Q237 211 220 257Q219 294 252 327Q260 339 242 341L201 346Q198 329 192 317Q173 284 179 248Z', '#23354b68', INK, 0);
  grain(robe, 73, 182, 180, 163, 340);
  stroke('M79 325C122 342 200 347 250 333', BRASS, 2.8);
  stroke('M115 326Q134 303 142 279M148 336Q164 315 169 290M197 337Q184 314 185 295', '#b7d0bb5f', 2.4);
  stroke('M94 323q13 0 17-8q4-6-4-7q-7 0-6 5q2 3 6 1M216 335q-8-4-7-9q3-5 9-1q6 4 13 3', '#e0bf8490', 1.6);

  shape('M131 186L149 179Q167 197 188 195L178 226Q157 220 131 186Z', '#e4d8ad', INK, 3);
  shape('M190 184L207 192Q189 224 150 250L130 247Q168 219 190 184Z', '#355c64', INK, 3.3);
  stroke('M195 191Q176 220 144 244', BRASS, 2.2);
  shape('M117 248Q156 258 184 240L189 253Q156 274 113 262Z', '#66464a', INK, 3.2);
  stroke('M121 253Q143 261 165 254', '#dc9c6c', 2.4);
  oval(151, 258, 7, 5, BRASS, -.1);
  oval(151, 258, 3, 3, '#387875');

  // The near arm folds back from the shoulder. Its paw closes over the far paw.
  shape('M268 237Q276 232 283 239Q287 244 282 251L272 258L258 253Z', '#b36f80', INK, 2.8);
  const sleeve = 'M199 190C225 198 231 217 232 233Q242 241 261 238L269 255Q239 271 216 258C204 248 201 232 189 223Q181 206 199 190Z';
  shape(sleeve, wash(192, 265, '#6a8986', '#486f73', '#304754'), INK, 3.8);
  grain(sleeve, 184, 190, 86, 79, 86);
  stroke('M199 200Q217 209 219 230Q224 249 247 251', '#a7beac90', 2.5);
  shape('M249 240L261 237L270 256L258 260Q251 251 249 240Z', '#bea471', INK, 2.6);
  shape('M264 240Q267 234 273 235Q280 237 278 244L286 241Q292 242 289 247L282 256Q275 259 269 254Z',
    wash(234, 258, '#f1b9ae', '#d39898', '#a56479'), INK, 2.6);
  stroke('M276 249l6-4m-3 8 6-4', '#88495f', 1.4);

  shape('M110 109Q89 94 95 67Q103 44 122 48Q144 52 143 82L129 111Z',
    wash(49, 107, '#a8b1b7', '#707d90', '#49556b'), INK, 4);
  shape('M106 90Q99 75 107 62Q117 52 127 66Q133 76 125 89Z', '#bb8692', INK, 0);
  const head = 'M128 87Q142 69 170 69L162 60Q178 62 190 71L191 63Q203 73 207 83C225 91 236 118 226 145L233 149L223 152Q221 167 206 178L210 185L197 185L194 194L179 187Q159 196 134 180Q117 170 103 166C79 164 64 154 49 147Q39 138 49 130C64 127 76 123 88 112Q104 96 128 87Z';
  shape(head, wash(66, 192, '#d4d9ca', '#9faeb2', '#667387'), INK, 4.6);
  shape('M48 134Q77 129 102 108Q121 90 151 87Q155 95 143 111Q130 129 144 148Q158 165 176 174Q152 182 132 172Q113 161 97 159Q68 157 48 144Z',
    wash(88, 177, '#f4ecd0', '#e5dfce', '#abb4b5'), INK, 0);
  shape('M139 105Q150 94 165 101Q180 109 169 137Q158 152 145 142Q131 132 139 105Z', '#64758a80', INK, 0);
  shape('M182 102C177 83 187 55 207 48C228 39 244 58 239 79Q235 100 214 112Q199 116 182 102Z',
    wash(45, 111, '#acaeb2', '#78869a', '#5c627c'), INK, 4);
  shape('M190 99C190 78 200 62 213 59Q231 55 230 73Q228 94 211 102Q202 107 190 99Z',
    wash(56, 105, '#f2b3ab', '#ce8c97', '#875774'), INK, 0);
  stroke('M199 96Q194 80 210 71Q221 65 224 72M189 78Q197 58 216 53', '#f8cfbc9b', 2.1);
  shape('M183 103Q186 98 187 96Q196 107 213 107L207 114L217 116Q202 124 183 103Z', '#aebcb8', INK, 0);
  stroke('M135 102Q148 94 160 102', '#566477', 4);
  shape('M129 117Q143 110 157 118Q149 129 134 125Z', '#faf0ce', INK, 2.6);
  oval(143, 120, 4.1, 5.1, '#302c40', .12);
  oval(141.6, 118.2, 1.5, 1.5, '#fff5db');
  stroke('M128 116Q142 111 158 118', '#302d3c', 3.4);
  shape('M42 133Q45 126 55 130Q62 132 60 137L53 145Q46 147 42 140Z',
    wash(128, 146, '#e6a4a5', '#c27b88', '#8a516e'), INK, 2.8);
  oval(49, 132.5, 3.5, 1.6, '#ffdad0', -.18);
  stroke('M59 143Q78 155 97 151Q106 149 110 144', '#6d5061', 2.6);
  stroke('M105 144q5-3 9 0M81 147q-20 2-37 12m44-7q-19 8-26 17', '#dce1d3', 1.65);
  oval(83, 141, 1.7, 1.5, '#89778c');
  oval(93, 139, 1.7, 1.5, '#89778c');
  oval(98, 144, 1.6, 1.3, '#89778c');
  stroke('M105 106l-12 9m20-14-7 7m61-27 7 1m-2 6 10 2m35 41-7 9m10-2-7 10m0 5-9 9m0 5-8 6m-58-13 10 5m-7-15 9 5m-36 3 10 4', '#f0f0d78c', 2.3);
  stroke('M180 146l11 6m-21-4 12 7m7 3 9 1m-26 8 14 5', '#56677e78', 2.2);
}

function paintCat({ shape, stroke, oval, wash, grain }: Art): void {
  // The tail and the ends of the head wrap counterbalance the raised paw.
  const tail = 'M122 308C80 318 57 295 65 270Q70 253 57 241Q42 227 30 242C17 261 25 297 43 315C64 340 100 342 133 331Z';
  shape(tail, wash(232, 338, '#f5bc76', '#d7824f', '#884b49'), INK, 4);
  shape('M26 250Q46 241 62 257Q62 264 65 269Q43 256 24 269ZM31 287Q48 274 65 284Q67 294 72 297Q46 289 39 304ZM56 324Q65 306 80 304L96 310Q77 320 76 334Z', '#8c4a4b', INK, 0);
  stroke('M33 245Q27 262 34 279M44 300Q65 327 96 324', '#ffd39899', 2.6);
  shape('M128 103Q111 92 90 88Q62 83 43 103L55 107L48 115Q72 102 102 107L125 116Z',
    wash(86, 116, '#e4a775', '#af6459', '#814751'), INK, 3.4);
  shape('M119 106Q94 86 75 108Q63 125 46 129L55 135L50 144Q75 139 89 124Q101 111 119 119Z',
    wash(97, 144, '#dea078', '#bb6b59', '#8d4c55'), INK, 3.4);
  stroke('M51 105Q83 90 112 104M58 135Q77 130 88 116', '#f4c38b99', 1.7);

  const jacket = 'M135 185Q180 168 221 195Q247 214 242 257Q240 285 255 323Q246 338 199 344Q152 352 103 328Q119 300 113 266L104 229Q108 198 135 185Z';
  shape(jacket, wash(184, 346, '#72988d', '#436e70', '#293e56'), INK, 4.6);
  shape('M118 224Q128 205 151 203L170 216Q155 249 151 277Q145 313 128 337L106 328Q121 296 114 267Z', '#92b1a38f', INK, 0);
  shape('M221 201Q245 221 238 256Q235 286 255 323L234 334Q220 301 205 279Q195 256 210 240Z', '#203a506c', INK, 0);
  grain(jacket, 103, 181, 156, 168, 320);
  stroke('M108 326Q167 353 247 327M128 334Q146 319 150 292M215 335Q214 310 207 296', '#d3b078', 2.4);
  shape('M141 194L155 188L199 207L217 190L227 201Q206 238 169 257L161 248Q178 233 185 221Z', '#d1bc90', INK, 3.2);
  stroke('M167 246Q202 226 218 200', '#fff0c394', 2);
  shape('M115 279Q160 296 235 271L241 286Q175 310 116 295Z', wash(273, 302, '#bc725a', '#985150', '#693f51'), INK, 3.5);
  stroke('M124 284Q161 298 204 285', '#f3ae76aa', 2);
  shape('M187 291Q202 290 211 303L226 315Q208 322 194 303L187 298Z', '#a25b54', INK, 2.8);
  oval(184, 294, 9, 6, '#d79764', -.24);
  stroke('M180 296l7-4', '#ffe1a7', 1.8);

  // A wrapped forearm raised beside the face, with visible knuckles and thumb.
  shape('M219 205Q243 213 259 197L278 208Q274 237 244 250L221 248Q213 234 219 205Z',
    wash(201, 249, '#6d9185', '#507878', '#375765'), INK, 3.6);
  const rightWrap = 'M249 222Q249 209 254 198L261 167L290 172Q290 197 279 212L270 230Q257 234 249 222Z';
  shape(rightWrap, wash(170, 229, '#fff0cb', '#d7c29e', '#9a8882'), INK, 3.5);
  grain(rightWrap, 249, 167, 41, 64, 45);
  stroke('M259 179Q270 188 288 184M257 190Q271 199 285 195M253 202Q263 212 280 209M250 214Q258 223 274 221', '#89776f', 2.35);
  stroke('M260 183Q271 191 286 188M257 194Q270 203 283 199M253 206Q263 215 278 213', '#fff0ccaa', 1.4);
  shape('M263 174Q254 165 257 156Q260 150 265 154L270 158Q268 146 275 142Q280 140 284 143Q290 138 295 145Q302 145 304 152Q309 157 304 165Q299 179 287 182Q274 183 263 174Z',
    wash(140, 182, '#ffe4a9', '#efa666', '#c57150'), INK, 3.6);
  stroke('M272 156Q280 154 282 163Q281 168 277 169M284 144l2 9m10-7 1 8', '#92534d', 2.15);
  stroke('M274 147l5-1m8 1 5-1m-27 12 3 3', '#fff0c7b0', 1.9);

  const head = 'M102 116Q86 79 95 48Q97 39 107 43Q127 53 148 79Q173 72 195 79L207 62Q224 40 244 35Q255 32 255 43Q258 75 240 107Q248 121 250 139L260 143L250 151Q250 172 228 191Q200 214 158 206Q130 202 117 181L103 177L108 170L96 163L105 155Q98 140 102 116Z';
  shape(head, wash(43, 207, '#ffd28a', '#eaa15f', '#b8664e'), INK, 4.7);
  shape('M105 96Q97 73 102 55Q119 63 133 83Z', wash(55, 99, '#f2b698', '#c98083', '#a65c6e'), INK, 0);
  shape('M210 83Q229 52 246 46Q246 75 231 94Z', wash(46, 95, '#f6bb97', '#d98988', '#a35f73'), INK, 0);
  stroke('M107 62q-3 13 3 23m131-31q-10 7-18 20', '#ffe2ae', 2.5);
  shape('M101 126Q114 125 128 137L109 139ZM104 144Q116 142 131 153L107 153ZM242 128Q231 131 225 139L248 135ZM248 145Q233 145 228 152L251 152Z', '#a45649', INK, 0);
  shape('M113 163Q134 151 153 160Q172 145 191 158Q210 150 235 160Q232 182 210 193Q181 207 151 196Q125 193 113 163Z',
    wash(151, 201, '#ffedbd', '#f5dba7', '#d0a578'), INK, 0);
  const band = 'M103 105Q117 94 144 88C181 80 215 80 244 95L241 113C208 101 175 100 146 108Q118 115 105 124Q97 119 103 105Z';
  shape(band, wash(83, 124, '#d9946a', '#b36958', '#824651'), INK, 3);
  grain(band, 98, 80, 148, 46, 140);
  stroke('M105 108Q121 98 145 94Q202 82 241 99M108 118Q123 110 148 104Q194 95 236 108', '#f5c38a', 2.1);
  shape('M175 86L184 91L179 100L169 95Z', '#ffdc9b', '#7e4b50', 1.5);
  oval(176.5, 93, 2, 2, '#668f87');
  shape('M107 104Q111 99 119 101Q127 106 121 116Q116 123 107 118Q101 115 107 104Z', '#c18161', INK, 2.5);
  stroke('M109 106l6 8', '#f5c38a', 2);

  stroke('M132 126Q143 119 154 128M198 126Q209 116 222 121', '#714341', 3.9);
  shape('M130 138Q147 131 162 140Q154 154 141 151Q135 151 130 138Z', '#fff2cc', INK, 2.5);
  shape('M196 139Q210 128 225 134Q221 149 211 150Q201 150 196 139Z', '#fff2cc', INK, 2.5);
  oval(150, 141, 6.3, 8.3, '#76a494', .06);
  oval(211.5, 139, 6.3, 8.7, '#76a494', .13);
  oval(151.6, 141, 2.9, 7.2, INK, .1);
  oval(213, 139, 2.9, 7.6, INK, .14);
  oval(149, 138, 1.9, 1.9, '#fff8db');
  oval(209.9, 136, 1.9, 1.9, '#fff8db');
  stroke('M130 137Q147 132 162 140M196 139Q210 129 225 133', INK, 3.1);
  shape('M170 155Q178 151 188 154Q190 157 183 162Q180 165 176 162Z', '#ad615b', '#73464c', 1.9);
  stroke('M180 164Q178 173 168 170Q164 169 162 167', '#714847', 2.35);
  shape('M181 164Q188 173 201 165Q199 176 192 179Q185 179 181 164Z', '#714047', '#714847', 1.9);
  shape('M193 169L199 167L197 173Z', '#fff2cf', INK, 0);
  oval(140, 160, 7.3, 2.9, '#d47f69aa', -.05);
  oval(218, 157, 6.4, 2.7, '#d47f69aa', -.2);
  stroke('M129 160q-12-3-23-2m25 7q-13 0-21 5m115-12q14-6 26-6m-28 11q13-3 23-1', '#ffedbe', 1.65);
  stroke('M120 174l7 7m4-4 8 7m72 2 6-4m1-6 6-5', '#fff2cd88', 2.2);

  shape('M111 220Q127 211 143 223L164 248L148 272Q128 269 112 256Q97 241 111 220Z',
    wash(214, 273, '#7da293', '#618a82', '#446772'), INK, 3.6);
  stroke('M114 228Q121 224 130 227L150 247', '#bad1ad', 2.2);
  const leftWrap = 'M141 246Q153 234 175 236L199 228L214 250Q194 265 165 272Q149 277 143 264Q138 257 141 246Z';
  shape(leftWrap, wash(230, 273, '#fff0ca', '#dcc5a0', '#9d8e84'), INK, 3.6);
  grain(leftWrap, 140, 228, 75, 49, 62);
  stroke('M151 242Q147 257 157 271M164 238Q158 254 171 269M177 236Q169 248 183 264M189 232Q184 243 195 259', '#8b796e', 2.3);
  stroke('M154 242Q152 256 160 270M167 239Q164 252 174 267M180 235Q177 247 187 262', '#fff0caad', 1.45);
  shape('M194 232Q199 223 208 219Q215 216 219 221Q226 220 228 226Q233 230 229 236Q229 243 218 248Q208 253 202 247Z',
    wash(219, 250, '#ffe4a9', '#ecaa6f', '#bf744f'), INK, 3);
  stroke('M210 232q6-6 10-5m-8 11 11-5', '#98604f', 1.9);
}

// The canvas is painted in logical pixels. Everything outside the silhouette stays clear.
export function paintPortrait(context: CanvasRenderingContext2D, character: 'possum' | 'cat'): void {
  context.save();
  context.clearRect(0, 0, 360, 360);
  context.lineJoin = 'round';
  context.lineCap = 'round';
  const art = makeBrush(context);
  if (character === 'possum') paintPossum(art);
  else paintCat(art);
  context.restore();
}
