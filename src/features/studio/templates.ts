export type TemplateId = 'flower' | 'house' | 'cat';
export const templates: {
  id: TemplateId;
  bn: string;
  en: string;
  icon: string;
  steps: [string, string][];
}[] = [
  {
    id: 'flower',
    bn: 'হাসিখুশি ফুল',
    en: 'A happy flower',
    icon: '🌼',
    steps: [
      ['মাঝখানে ছোট একটি গোল আঁকি।', 'Draw a small circle in the middle.'],
      ['গোলের চারপাশে পাপড়ি আঁকি।', 'Add petals around the circle.'],
      ['নিচে একটি লম্বা ডাঁটা আঁকি।', 'Draw a long stem underneath.'],
      ['ডাঁটার দুই পাশে পাতা আঁকি।', 'Add a leaf on each side.'],
      ['মাটি আর ছোট্ট ঘাস আঁকি।', 'Finish with the ground and grass.'],
    ],
  },
  {
    id: 'house',
    bn: 'আমার ছোট্ট বাড়ি',
    en: 'A little home',
    icon: '🏡',
    steps: [
      ['একটি বড় চারকোনা আঁকি।', 'Draw a large rectangle.'],
      ['ওপরে ত্রিভুজ ছাদ আঁকি।', 'Add a triangular roof on top.'],
      ['মাঝখানে একটি দরজা আঁকি।', 'Draw a door in the middle.'],
      ['দুই পাশে জানালা আঁকি।', 'Add a window on each side.'],
      ['সূর্য, রাস্তা আর ঘাস আঁকি।', 'Finish with the sun, a path and grass.'],
    ],
  },
  {
    id: 'cat',
    bn: 'মিষ্টি বিড়াল',
    en: 'A friendly cat',
    icon: '🐱',
    steps: [
      ['একটি বড় গোল মুখ আঁকি।', 'Draw a big round face.'],
      ['ওপরে দুটি ছোট কান আঁকি।', 'Add two small ears on top.'],
      ['চোখ, নাক আর হাসি আঁকি।', 'Draw eyes, a nose and a smile.'],
      ['দুই পাশে গোঁফ আঁকি।', 'Add whiskers on each side.'],
      ['নিচে শরীর, পা আর লেজ আঁকি।', 'Finish with a body, paws and a tail.'],
    ],
  },
];
export function drawTemplate(
  ctx: CanvasRenderingContext2D,
  id: TemplateId,
  steps = 5,
  color = '#34495e',
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const ellipse = (x: number, y: number, rx: number, ry: number, rotation = 0) => {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
    ctx.stroke();
  };
  const path = (points: [number, number][], close = false) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
    ctx.stroke();
  };
  const segments: Record<TemplateId, (() => void)[]> = {
    flower: [
      () => ellipse(400, 225, 40, 40),
      () => {
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ellipse(400 + Math.cos(a) * 86, 225 + Math.sin(a) * 86, 47, 26, a);
        }
      },
      () =>
        path([
          [391, 350],
          [391, 490],
          [409, 490],
          [409, 350],
        ]),
      () => {
        ctx.beginPath();
        ctx.moveTo(391, 435);
        ctx.bezierCurveTo(315, 435, 292, 389, 300, 373);
        ctx.bezierCurveTo(346, 370, 375, 391, 391, 435);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(409, 450);
        ctx.bezierCurveTo(482, 446, 508, 403, 501, 386);
        ctx.bezierCurveTo(457, 383, 423, 409, 409, 450);
        ctx.stroke();
      },
      () => {
        path([
          [200, 490],
          [600, 490],
        ]);
        path([
          [230, 490],
          [219, 460],
          [240, 477],
          [248, 449],
          [259, 490],
        ]);
        path([
          [533, 490],
          [522, 463],
          [541, 478],
          [554, 453],
          [566, 490],
        ]);
      },
    ],
    house: [
      () => ctx.strokeRect(207, 250, 386, 258),
      () =>
        path(
          [
            [168, 250],
            [400, 85],
            [632, 250],
            [168, 250],
          ],
          true,
        ),
      () => {
        ctx.strokeRect(357, 370, 86, 138);
        ellipse(425, 443, 3, 3);
      },
      () => {
        ctx.strokeRect(250, 305, 70, 72);
        ctx.strokeRect(480, 305, 70, 72);
        path([
          [285, 305],
          [285, 377],
        ]);
        path([
          [250, 341],
          [320, 341],
        ]);
        path([
          [515, 305],
          [515, 377],
        ]);
        path([
          [480, 341],
          [550, 341],
        ]);
      },
      () => {
        ellipse(655, 115, 34, 34);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          path([
            [655 + Math.cos(a) * 47, 115 + Math.sin(a) * 47],
            [655 + Math.cos(a) * 61, 115 + Math.sin(a) * 61],
          ]);
        }
        path([
          [357, 508],
          [327, 560],
        ]);
        path([
          [443, 508],
          [473, 560],
        ]);
        path([
          [110, 508],
          [207, 508],
        ]);
        path([
          [593, 508],
          [694, 508],
        ]);
        path([
          [137, 508],
          [130, 480],
          [148, 496],
          [158, 472],
          [169, 508],
        ]);
      },
    ],
    cat: [
      () => ellipse(400, 241, 135, 112),
      () => {
        path([
          [286, 181],
          [282, 91],
          [359, 135],
        ]);
        path([
          [442, 135],
          [518, 91],
          [515, 181],
        ]);
        path([
          [300, 155],
          [299, 123],
          [329, 143],
        ]);
        path([
          [470, 142],
          [500, 123],
          [499, 155],
        ]);
      },
      () => {
        ellipse(350, 230, 12, 17);
        ellipse(450, 230, 12, 17);
        path(
          [
            [388, 266],
            [412, 266],
            [400, 278],
          ],
          true,
        );
        ctx.beginPath();
        ctx.moveTo(400, 278);
        ctx.bezierCurveTo(389, 296, 373, 298, 362, 285);
        ctx.moveTo(400, 278);
        ctx.bezierCurveTo(411, 296, 427, 298, 438, 285);
        ctx.stroke();
      },
      () => {
        path([
          [290, 269],
          [232, 258],
        ]);
        path([
          [288, 284],
          [227, 286],
        ]);
        path([
          [291, 298],
          [237, 315],
        ]);
        path([
          [510, 269],
          [568, 258],
        ]);
        path([
          [512, 284],
          [573, 286],
        ]);
        path([
          [509, 298],
          [563, 315],
        ]);
      },
      () => {
        ctx.beginPath();
        ctx.moveTo(326, 334);
        ctx.bezierCurveTo(298, 386, 286, 465, 313, 498);
        ctx.lineTo(487, 498);
        ctx.bezierCurveTo(514, 465, 502, 386, 474, 334);
        ctx.stroke();
        ellipse(340, 498, 40, 21);
        ellipse(460, 498, 40, 21);
        ctx.beginPath();
        ctx.moveTo(505, 456);
        ctx.bezierCurveTo(609, 473, 639, 401, 593, 378);
        ctx.bezierCurveTo(566, 365, 549, 395, 572, 408);
        ctx.bezierCurveTo(594, 423, 563, 443, 510, 431);
        ctx.stroke();
      },
    ],
  };
  segments[id].slice(0, steps).forEach((draw) => draw());
  ctx.restore();
}
