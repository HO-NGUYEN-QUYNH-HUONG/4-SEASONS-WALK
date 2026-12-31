import type {
  ActivityKind,
  AutumnPastry,
  CatchId,
  CocoaFlavor,
  FlowerKind,
  IceCreamFlavor,
  IceCreamTopping,
  KiteStyle,
  MemoryId,
  SeasonConfig,
  SeasonId,
  SpotDefinition,
  TimeOfDay,
} from '../types/park';

export const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];
export const TIME_OF_DAY_ORDER: TimeOfDay[] = ['day', 'sunset', 'night'];

export const TIME_OF_DAY_META: Record<TimeOfDay, { label: string; shortLabel: string }> = {
  day: { label: 'Ban ngày', shortLabel: 'Sáng' },
  sunset: { label: 'Hoàng hôn', shortLabel: 'Hoàng hôn' },
  night: { label: 'Ban đêm', shortLabel: 'Đêm' },
};

export function getTimeOfDayFromProgress(progress: number): TimeOfDay {
  if (progress < 0.38) return 'day';
  if (progress < 0.68) return 'sunset';
  return 'night';
}

export const SPRING_FLOWER_THOUGHTS: Record<TimeOfDay, string[]> = {
  day: [
    'Hương hoa trên tay dịu ngọt quá...',
    'Lời nhắn trên tấm thiệp làm lòng nhẹ bẫng',
    'Sắc hoa mùa xuân nhìn thôi đã thấy vui rồi',
  ],
  sunset: [
    'Cánh hoa ánh lên trong nắng chiều dịu quá',
    'Gió chiều mang hương hoa thật bình yên',
  ],
  night: [
    'Ôm nhánh hoa nhỏ về dưới ánh đèn xuân...',
    'Đêm xuân êm ả, giữ lại lời chúc dịu dàng này',
  ],
};

export const FISHING_CATCHES: Record<CatchId, { name: string; desc: string; note: string; color: string; hint: string }> = {
  carp: {
    name: 'Cá Chép Vàng',
    desc: 'Vảy óng ánh nắng chiều, bơi rất khéo!',
    note: 'Vảy lấp lánh dưới nắng chiều, đã thả lại về sông.',
    color: '#f7c865',
    hint: 'Hay bơi lượn gần bờ hồ nắng ấm',
  },
  minnow: {
    name: 'Cá Bống Suối',
    desc: 'Nhỏ xinh lanh lợi thích đùa gợn nước.',
    note: 'Chú cá tí hon búng nước thật vui rồi lại lặn mất.',
    color: '#7fc8c2',
    hint: 'Thường cắn câu bất ngờ giữa nhịp sóng',
  },
  turtle: {
    name: 'Rùa Con',
    desc: 'Chậm rãi ngoi lên phơi nắng bên bờ hồ.',
    note: 'Chào nhẹ một cái rồi lại thong thả trôi theo dòng.',
    color: '#6ba368',
    hint: 'Kiên nhẫn ngồi thêm chút sẽ gặp',
  },
  starfish: {
    name: 'Sao Biển Hồ',
    desc: 'Lấp lánh như một ngôi sao vừa rơi xuống.',
    note: 'Chẳng hiểu sao lại có một ngôi sao hồng ở lòng hồ.',
    color: '#f08b78',
    hint: 'Món quà hiếm khi giật cần đúng nhịp',
  },
  boot: {
    name: 'Chiếc Ủng Cũ',
    desc: 'Ai đánh rơi từ hồi mưa rào năm ngoái nhỉ?',
    note: 'Kỷ vật vui nhộn nhất buổi chiều câu cá bên sông.',
    color: '#7b685b',
    hint: 'Bí ẩn dưới đáy sông lầy lội',
  },
};

export const KITE_STYLE_ORDER: KiteStyle[] = ['butterfly', 'koi', 'diamond', 'swallow'];

export const KITE_STYLE_LABELS: Record<KiteStyle, string> = {
  butterfly: 'Cánh bướm',
  koi: 'Cá chép',
  diamond: 'Hình thoi',
  swallow: 'Chim én',
};

export interface MemoryCatalogItem {
  id: MemoryId;
  season: SeasonId;
  title: string;
  diaryLine: string;
  hint: string;
  accent: string;
}

export const COCOA_FLAVORS: Array<{ id: CocoaFlavor; label: string; color: string; desc: string }> = [
  { id: 'marshmallow', label: 'Marshmallow', color: '#7c4d36', desc: 'Bồng bềnh kẹo dẻo trắng ấm' },
  { id: 'cinnamon', label: 'Cacao Quế', color: '#8a4f2d', desc: 'Thơm dịu hương quế mùa đông' },
  { id: 'dark_choco', label: 'Socola Đen', color: '#4d2b1c', desc: 'Đậm vị ấm nồng giữa trời tuyết' },
];

export const PHONE_MESSAGES: string[] = [
  'Alo, hôm nay bạn đã vất vả rồi, đi dạo chậm lại một chút nhé...',
  'Đừng quên uống một ngụm nước ấm và thả lỏng hai vai xuống nào.',
  'Không sao nếu hôm nay chưa làm xong hết mọi thứ, ngày mai nắng vẫn lên.',
  'Có những chiều thu yên ắng chỉ để nhắc rằng bạn đã làm rất tốt rồi.',
  'Nếu lòng đang ồn ào quá, hãy đứng lại nghe tiếng lá rơi vài giây nhé.',
];

export const BOOK_QUOTES: Array<{ title: string; author: string; text: string }> = [
  {
    title: 'Mùa thu đi qua phố nhỏ',
    author: 'Ghi chép bên đường',
    text: 'Mùa thu không vội vàng. Chiếc lá nào rời cành cũng xoay nhẹ một vòng như lời chào dịu dàng.',
  },
  {
    title: 'Sổ tay của những buổi chiều chậm',
    author: 'Khuyết danh',
    text: 'Hạnh phúc đôi khi chỉ là một chiếc ghế gỗ khô, một trang sách cũ và tiếng gió khẽ gõ vào cửa kính.',
  },
  {
    title: 'Trạm đọc cuối phố',
    author: 'Tạp văn thu',
    text: 'Mỗi quyển sách để lại trên kệ công cộng là một cái ôm lặng lẽ gửi cho người ghé sau.',
  },
  {
    title: 'Ánh đèn vàng trước giờ tối',
    author: 'Nhật ký mùa lá',
    text: 'Khi trời bắt đầu se lạnh, ánh đèn vàng sau khung kính bỗng trở nên ấm áp hơn gấp nhiều lần.',
  },
  {
    title: 'Hương trà bên sông cũ',
    author: 'Thư gửi tháng mười',
    text: 'Có những buổi chiều chẳng cần đi đâu xa, chỉ ngồi yên lắng nghe dòng nước cũng đủ thấy lòng nhẹ bẫng.',
  },
  {
    title: 'Những điều ở lại',
    author: 'Bút ký công viên',
    text: 'Người đi rồi, lá rơi rồi, nhưng cảm giác bình yên của khoảnh khắc mình thật sự dừng lại thì còn mãi.',
  },
];

export const MEMORY_CATALOG: MemoryCatalogItem[] = [
  {
    id: 'spring-cat',
    season: 'spring',
    title: 'Vuốt ve mèo mùa Xuân',
    diaryLine: 'Chú mèo cam lim dim mắt dưới tán anh đào rơi nhẹ.',
    hint: 'Hãy ghé vuốt ve chú mèo đang dạo ở Mùa Xuân.',
    accent: '#d66b8c',
  },
  {
    id: 'spring-flower',
    season: 'spring',
    title: 'Nhận thiệp hoa Xuân',
    diaryLine: 'Ôm một nhánh hoa tươi kèm lời nhắn dịu dàng.',
    hint: 'Ghé quầy hoa Mùa Xuân và nhận 1 tấm thiệp.',
    accent: '#e07a9b',
  },
  {
    id: 'spring-painting',
    season: 'spring',
    title: 'Bức tranh hoa đào',
    diaryLine: 'Ba nét cọ màu nước lưu giữ cả chiều xuân bên hồ.',
    hint: 'Hoàn thành bức tranh màu nước trên giá vẽ Mùa Xuân.',
    accent: '#ec8fa9',
  },
  {
    id: 'summer-ice_cream',
    season: 'summer',
    title: 'Thưởng thức kem Hè',
    diaryLine: 'Cây kem mát lạnh vị yêu thích giữa trưa hè lấp lánh.',
    hint: 'Mua 1 cây kem tại xe kem ven hồ Mùa Hè.',
    accent: '#2d936c',
  },
  {
    id: 'summer-fishing',
    season: 'summer',
    title: 'Câu cá bên hồ Hè',
    diaryLine: 'Ngồi thả cần cùng bác câu cá, ngắm bóng cá lượn.',
    hint: 'Ngồi xuống câu cá cùng bạn ở Mùa Hè.',
    accent: '#3e8e9e',
  },
  {
    id: 'summer-gazebo',
    season: 'summer',
    title: 'Ngồi chòi ngắm sông Hè',
    diaryLine: 'Nghe chuông gió khẽ rung và nhấp ngụm trà ấm.',
    hint: 'Bước vào chòi gỗ bên hồ trong Mùa Hè.',
    accent: '#7a634c',
  },
  {
    id: 'autumn-bakery',
    season: 'autumn',
    title: 'Mua túi bánh Thu',
    diaryLine: 'Mùi bánh quế ấm nồng trong chiếc túi giấy kraft.',
    hint: 'Ghé tiệm bánh ngọt gỗ ở Mùa Thu.',
    accent: '#c85c2d',
  },
  {
    id: 'autumn-kite',
    season: 'autumn',
    title: 'Thả diều gió Thu',
    diaryLine: 'Ngước nhìn cánh diều chao liệng giữa trời thu cam vàng.',
    hint: 'Tới Bãi Thả Diều ven sông vào Mùa Thu.',
    accent: '#d97a34',
  },
  {
    id: 'autumn-phone',
    season: 'autumn',
    title: 'Bốt điện thoại mùa thu',
    diaryLine: 'Nghe một lời nhắn dịu dàng và đọc trang sách nhỏ sau khung kính.',
    hint: 'Ghé bốt điện thoại cổ điển ở Mùa Thu.',
    accent: '#a84a3c',
  },
  {
    id: 'winter-snowman',
    season: 'winter',
    title: 'Đắp người tuyết Đông',
    diaryLine: 'Tự tay gắn mũi cà rốt và quàng khăn đỏ cho người tuyết.',
    hint: 'Hoàn thành 3 bước đắp người tuyết ở Mùa Đông.',
    accent: '#4a769e',
  },
  {
    id: 'winter-cocoa',
    season: 'winter',
    title: 'Cacao nóng giữa tuyết',
    diaryLine: 'Ôm ly cacao bốc khói ấm áp cùng bánh quế giòn thơm.',
    hint: 'Ghé xe Cacao Nóng & Bánh Quế ở Mùa Đông.',
    accent: '#9c5a3c',
  },
  {
    id: 'winter-bonfire',
    season: 'winter',
    title: 'Lửa trại bên hồ băng',
    diaryLine: 'Hơ tay sưởi ấm và nướng kẹo marshmallow vàng giòn giữa tuyết.',
    hint: 'Ngồi sưởi ấm & nướng marshmallow bên bếp lửa Mùa Đông.',
    accent: '#d96b34',
  },
];

export const TEA_THOUGHTS: string[] = [
  'Ngụm trà ấm giữa chiều yên ả...',
  'Thơm mùi hoa nhài nhẹ nhàng quá.',
  'Ngồi đây nghe chuông gió thật dễ chịu.',
  'Uống chậm một ngụm cho lòng dịu lại.',
];

export const FISHING_DIALOGUES: Array<{ speaker: 'friend' | 'player'; text: string }> = [
  { speaker: 'friend', text: 'Hôm nay cá cắn câu chậm ghê.' },
  { speaker: 'player', text: 'Ngồi ngắm mặt sông thôi cũng thích lắm ạ.' },
  { speaker: 'friend', text: 'Ngồi hóng gió mát thật cháu nhỉ.' },
  { speaker: 'player', text: 'Gió từ mặt hồ thổi vào dễ chịu quá.' },
  { speaker: 'friend', text: 'Câu cá là để tập kiên nhẫn với lòng mình.' },
  { speaker: 'player', text: 'Cháu thấy thời gian như trôi chậm lại hẳn.' },
];

export const THOUGHT_LINES: Record<SeasonId, Record<TimeOfDay, string[]>> = {
  spring: {
    day: ['Cà phê sáng nay ấm quá...', 'Nhấp ngụm cà phê nghe gió xuân nhẹ trôi'],
    sunset: ['Hoàng hôn hồng trên sông đẹp quá', 'Ly cà phê chiều xuân thật dịu dàng'],
    night: ['Cà phê ấm giữa đêm xuân tĩnh lặng...', 'Đèn phố hắt lên cánh đào rơi thật êm'],
  },
  summer: {
    day: ['Dưới bóng cây mát rượi luôn...', 'Ngoan nào, ở đây ngắm sông chút nhé'],
    sunset: ['Nắng chiều mùa hè vàng óng như mật', 'Gió sông thổi mát cả một buổi chiều'],
    night: ['Đêm hè có đom đóm lấp lánh kìa...', 'Trăng soi xuống mặt sông lăn tăn đẹp thật'],
  },
  autumn: {
    day: ['Mùi lá khô và gió thu dịu nhẹ...', 'Đi chậm lại một chút cũng chẳng sao'],
    sunset: ['Hoàng hôn trên sông đẹp thật', 'Sắc thu cam vàng làm lòng ấm lạ'],
    night: ['Ánh đèn vàng giữa đêm thu tĩnh lặng...', 'Nghe tiếng gió khẽ xào xạc qua tán phong'],
  },
  winter: {
    day: ['Gió đông se lạnh rồi', 'Chiếc khăn đỏ này ấm thật đấy...'],
    sunset: ['Chiều đông tắt nắng nhanh quá...', 'Ước gì có thêm một ly cacao nóng'],
    night: ['Tuyết rơi lặng lẽ dưới ánh đèn vàng...', 'Đêm đông yên ắng đến dịu lòng'],
  },
};

/** Width of each season's park segment in world pixels */
export const SEASON_LENGTH = 2600;

/** Total seamlessly looping park length (4 seasons) */
export const TOTAL_WORLD_LENGTH = SEASON_LENGTH * SEASON_ORDER.length;

/** Distance (px) from a spot center where the interaction prompt appears */
export const INTERACT_RADIUS = 105;

/** Walking speed in world px/sec */
export const WALK_SPEED = 175;
export const AUTO_WALK_SPEED = 112;

export interface SeasonActivityDefinition {
  id: string;
  season: SeasonId;
  kind: ActivityKind;
  localX: number;
  label: string;
  hint: string;
}

export function getDayCycleProgress(seasonProgress: number, timeOfDay: TimeOfDay): number {
  if (timeOfDay === 'day') {
    return Math.min(1, Math.max(0, seasonProgress / 0.38));
  }
  if (timeOfDay === 'sunset') {
    return Math.min(1, Math.max(0, (seasonProgress - 0.38) / 0.3));
  }
  return Math.min(1, Math.max(0, (seasonProgress - 0.68) / 0.32));
}

export interface WeatherMeta {
  tempC: number;
  desc: string;
}

export function getWeatherMeta(
  season: SeasonId,
  timeOfDay: TimeOfDay,
  isRaining: boolean,
): WeatherMeta {
  if (season === 'spring') {
    if (timeOfDay === 'night') return { tempC: 19, desc: 'Đêm xuân dịu êm' };
    if (timeOfDay === 'sunset') return { tempC: 21, desc: 'Hoàng hôn hoa đào' };
    return { tempC: 22, desc: 'Nắng dịu hoa bay' };
  }
  if (season === 'summer') {
    if (isRaining) return { tempC: 27, desc: 'Mưa rào bất chợt' };
    if (timeOfDay === 'night') return { tempC: 28, desc: 'Đêm hè lấp lánh' };
    if (timeOfDay === 'sunset') return { tempC: 30, desc: 'Nắng chiều vàng óng' };
    return { tempC: 32, desc: 'Nắng vàng rực rỡ' };
  }
  if (season === 'autumn') {
    if (timeOfDay === 'night') return { tempC: 15, desc: 'Đêm thu tĩnh lặng' };
    if (timeOfDay === 'sunset') return { tempC: 17, desc: 'Chiều thu dịu ấm' };
    return { tempC: 18, desc: 'Gió thu se lạnh' };
  }
  if (timeOfDay === 'night') return { tempC: 1, desc: 'Đêm đông tuyết phủ' };
  if (timeOfDay === 'sunset') return { tempC: 2, desc: 'Chiều đông lạnh nhẹ' };
  return { tempC: 3, desc: 'Tuyết rơi nhẹ' };
}

export const FLOWER_OPTIONS: Array<{
  kind: FlowerKind;
  name: string;
  color: string;
  accent: string;
}> = [
  { kind: 'sakura', name: 'Hoa Đào', color: '#f7a9c2', accent: '#ffe7ef' },
  { kind: 'tulip', name: 'Hoa Tulip', color: '#ef767a', accent: '#ffd3d5' },
  { kind: 'daisy', name: 'Cúc Họa Mi', color: '#fffdf7', accent: '#f7cb52' },
  { kind: 'lavender', name: 'Oải Hương', color: '#a285d6', accent: '#d9cbef' },
];

export const HEALING_MESSAGES: string[] = [
  'Bạn đã đi qua nhiều ngày vội vã rồi — hôm nay hãy cho phép mình chậm lại một chút nhé.',
  'Giống như những cánh hoa nở đúng mùa, mọi điều tốt đẹp với bạn cũng đang trên đường tới.',
  'Cảm ơn bạn đã dành vài phút bình yên để hít thở và lắng nghe bản thân.',
  'Hôm nay dù có chút gió lạnh hay mưa bất chợt, bạn vẫn xứng đáng được dịu dàng vỗ về.',
  'Một bước nhỏ thật thong thả vẫn đưa bạn đến nơi có nắng ấm.',
  'Mong bạn luôn giữ được sự ấm áp nhỏ bé như tách cà phê sáng đầu xuân.',
];

export const SEASON_ACTIVITIES: Record<SeasonId, SeasonActivityDefinition[]> = {
  spring: [
    {
      id: 'cat',
      season: 'spring',
      kind: 'cat',
      localX: 430,
      label: 'Vuốt mèo',
      hint: 'Chú mèo nhỏ đang dạo trên bãi cỏ',
    },
    {
      id: 'flower_cart',
      season: 'spring',
      kind: 'flower_cart',
      localX: 1240,
      label: 'Nhận hoa & thiệp',
      hint: 'Quầy hoa tươi mùa xuân kèm lời nhắn dịu dàng',
    },
    {
      id: 'easel',
      season: 'spring',
      kind: 'easel',
      localX: 2200,
      label: 'Vẽ tranh màu nước',
      hint: 'Ngồi trước giá vẽ ghi lại hàng hoa đào ven hồ',
    },
  ],
  summer: [
    {
      id: 'cart',
      season: 'summer',
      kind: 'ice_cream',
      localX: 455,
      label: 'Mua kem',
      hint: 'Chọn vị kem & topping yêu thích',
    },
    {
      id: 'shelter',
      season: 'summer',
      kind: 'shelter',
      localX: 2200,
      label: 'Vào chòi nghỉ',
      hint: 'Ngồi trong chòi gỗ hóng gió mát ngắm mặt sông',
    },
    {
      id: 'fishing',
      season: 'summer',
      kind: 'fishing',
      localX: 1440,
      label: 'Câu cá cùng bạn',
      hint: 'Ngồi xuống bên bờ hồ thư giãn',
    },
  ],
  autumn: [
    {
      id: 'bakery',
      season: 'autumn',
      kind: 'bakery',
      localX: 465,
      label: 'Mua bánh',
      hint: 'Quầy bánh nóng kèm túi giấy kraft xinh xắn',
    },
    {
      id: 'phone_booth',
      season: 'autumn',
      kind: 'phone_booth',
      localX: 1180,
      label: 'Vào bốt điện thoại',
      hint: 'Nghe lời nhắn thoại & đọc kệ sách mini mùa thu',
    },
    {
      id: 'kite',
      season: 'autumn',
      kind: 'kite',
      localX: 2210,
      label: 'Thả diều',
      hint: 'Ngước nhìn trời thu thả diều chao liệng',
    },
  ],
  winter: [
    {
      id: 'snowman',
      season: 'winter',
      kind: 'snowman',
      localX: 455,
      label: 'Đắp người tuyết',
      hint: 'Lăn tuyết từng bước cùng nhau',
    },
    {
      id: 'cocoa_cart',
      season: 'winter',
      kind: 'cocoa_cart',
      localX: 1420,
      label: 'Cacao nóng & Bánh quế',
      hint: 'Mua ly cacao ấm bốc khói giữa trời tuyết',
    },
    {
      id: 'bonfire',
      season: 'winter',
      kind: 'bonfire',
      localX: 2200,
      label: 'Sưởi ấm lửa trại',
      hint: 'Ngồi hơ tay & nướng marshmallow bên hồ đóng băng',
    },
  ],
};

export const ICE_CREAM_FLAVORS: Array<{ id: IceCreamFlavor; label: string; color: string; shade: string }> = [
  { id: 'vanilla', label: 'Vani', color: '#fff4d6', shade: '#ecd8a6' },
  { id: 'strawberry', label: 'Dâu tây', color: '#f7a8be', shade: '#e07e9a' },
  { id: 'matcha', label: 'Matcha', color: '#9ed18b', shade: '#78b065' },
];

export const ICE_CREAM_TOPPINGS: Array<{ id: IceCreamTopping; label: string }> = [
  { id: 'sprinkles', label: 'Cốm cầu vồng' },
  { id: 'chocolate', label: 'Sốt Socola' },
  { id: 'wafer', label: 'Bánh quế' },
];

export const AUTUMN_PASTRIES: Array<{ id: AutumnPastry; label: string; desc: string }> = [
  { id: 'croissant', label: 'Bánh Croissant', desc: 'Bơ Pháp vàng giòn thơm phức' },
  { id: 'apple_tart', label: 'Bánh Tart Táo', desc: 'Ngọt thanh vị táo quế mùa thu' },
  { id: 'pumpkin_pie', label: 'Bánh Bí Đỏ', desc: 'Ấm béo dịu nhẹ chuẩn chiều thu' },
];

export const SPOT_DEFINITIONS: SpotDefinition[] = [
  {
    id: 'bench',
    type: 'bench',
    localX: 760,
    label: 'Ghế đá ven đường',
    actionHint: {
      spring: 'Ngồi nhấp ly cà phê ấm',
      summer: 'Ngồi vuốt ve chú chó nhỏ',
      autumn: 'Ngồi ngắm lá phong rơi',
      winter: 'Ngồi xoa tay giữ ấm',
    },
  },
  {
    id: 'picnic',
    type: 'picnic',
    localX: 1840,
    label: 'Bãi cỏ ven sông',
    actionHint: {
      spring: 'Trải thảm picnic ngắm hoa đào',
      summer: 'Trải thảm picnic dưới bóng mát',
      autumn: 'Trải thảm picnic ngắm sông thu',
      winter: 'Trải thảm ấm ngắm tuyết rơi',
    },
  },
];

export const SEASONS: Record<SeasonId, SeasonConfig> = {
  spring: {
    id: 'spring',
    name: 'Mùa Xuân',
    shortName: 'Xuân',
    englishName: 'Spring',
    moodLine: 'Hoa đào rơi nhẹ trong làn gió sớm',
    outfitSummary: 'Váy hoa dịu nhẹ & ly cà phê ấm',
    benchActivity: 'Đang nhấp ngụm cà phê ấm dưới tán hoa anh đào',
    picnicActivity: 'Thư giãn bên dòng sông mùa xuân hồng phấn',
    weatherCount: 44,
    windBase: 26,
    breezeAudioFreq: 520,
    breezeAudioGain: 0.032,
    birdChance: 0.42,
    hasLampGlow: false,
    hasBreathSteam: false,
    hasDog: false,
    palette: {
      skyTop: '#cfe2f6',
      skyMid: '#f3d9e3',
      skyBottom: '#fdece4',
      sunColor: '#fff6e8',
      sunGlow: 'rgba(255, 224, 214, 0.72)',
      sunY: 22,
      cloudColor: '#fff9f8',
      cloudOpacity: 0.82,
      farHill: '#b8c3d6',
      midHill: '#9ab4b8',
      bridgeColor: '#d9d0c8',
      bridgeHighlight: '#efe7e0',
      farTreePrimary: '#a9bf9e',
      farTreeSecondary: '#e8b9c6',
      farBank: '#96ba82',
      riverTop: '#8db8d8',
      riverBottom: '#c5dce8',
      riverShimmer: 'rgba(255, 245, 248, 0.72)',
      riverReflection: 'rgba(244, 194, 208, 0.35)',
      lawnTop: '#90c276',
      lawnBottom: '#6da15c',
      wallColor: '#cfc8be',
      wallTop: '#e3ddd4',
      pathBase: '#e4d5c6',
      pathBrickA: '#d9c2b0',
      pathBrickB: '#e9d8c8',
      pathCurb: '#f2e8dc',
      pathShadow: 'rgba(116, 86, 78, 0.16)',
      treeTrunk: '#6a5248',
      treeCanopyA: '#f5b8cb',
      treeCanopyB: '#fbd6e2',
      treeCanopyC: '#e697b1',
      lampGlow: 'rgba(255, 232, 190, 0.25)',
      lampGlowOpacity: 0.08,
      ambientTint: 'rgba(255, 218, 225, 0.08)',
      accentColor: '#d66b8c',
      uiSurface: 'rgba(255, 249, 247, 0.76)',
      uiText: '#433339',
      uiMuted: '#78616a',
      uiBorder: 'rgba(214, 107, 140, 0.22)',
      groundScatterColor: '#f3a9bf',
      groundScatterSecondary: '#fce0e9',
      picnicClothA: '#f4b6c6',
      picnicClothB: '#fffaf7',
    },
  },
  summer: {
    id: 'summer',
    name: 'Mùa Hè',
    shortName: 'Hè',
    englishName: 'Summer',
    moodLine: 'Nắng vàng rợp bóng, sông xanh lấp lánh',
    outfitSummary: 'Áo thun năng động & chú chó nhỏ',
    benchActivity: 'Đang vuốt ve chú chó nhỏ tinh nghịch',
    picnicActivity: 'Hóng gió mát rượi dưới tán cây xanh mướt',
    weatherCount: 28,
    windBase: 16,
    breezeAudioFreq: 680,
    breezeAudioGain: 0.028,
    birdChance: 0.52,
    hasLampGlow: false,
    hasBreathSteam: false,
    hasDog: true,
    palette: {
      skyTop: '#4fa3d9',
      skyMid: '#8ad0f0',
      skyBottom: '#e8f6ea',
      sunColor: '#fff6c2',
      sunGlow: 'rgba(255, 232, 138, 0.78)',
      sunY: 16,
      cloudColor: '#ffffff',
      cloudOpacity: 0.9,
      farHill: '#7db0a4',
      midHill: '#639e85',
      bridgeColor: '#e2d8c5',
      bridgeHighlight: '#f5efe2',
      farTreePrimary: '#5d9e66',
      farTreeSecondary: '#488856',
      farBank: '#6fb35b',
      riverTop: '#3e9cc2',
      riverBottom: '#82d1de',
      riverShimmer: 'rgba(255, 252, 224, 0.85)',
      riverReflection: 'rgba(130, 218, 224, 0.35)',
      lawnTop: '#6ec052',
      lawnBottom: '#4b983f',
      wallColor: '#c9c4b8',
      wallTop: '#e7e1d4',
      pathBase: '#e6d6bc',
      pathBrickA: '#d9c29f',
      pathBrickB: '#ede0ca',
      pathCurb: '#f6efe0',
      pathShadow: 'rgba(42, 82, 46, 0.19)',
      treeTrunk: '#5f4634',
      treeCanopyA: '#439649',
      treeCanopyB: '#66b95c',
      treeCanopyC: '#2f763a',
      lampGlow: 'rgba(255, 240, 180, 0.2)',
      lampGlowOpacity: 0.04,
      ambientTint: 'rgba(255, 244, 186, 0.07)',
      accentColor: '#2d936c',
      uiSurface: 'rgba(248, 253, 250, 0.78)',
      uiText: '#233b30',
      uiMuted: '#537264',
      uiBorder: 'rgba(45, 147, 108, 0.24)',
      groundScatterColor: '#fff5b5',
      groundScatterSecondary: '#73c65e',
      picnicClothA: '#57b894',
      picnicClothB: '#fffdf7',
    },
  },
  autumn: {
    id: 'autumn',
    name: 'Mùa Thu',
    shortName: 'Thu',
    englishName: 'Autumn',
    moodLine: 'Chiều thu vàng cam, lá phong xoay nhẹ',
    outfitSummary: 'Áo măng tô dài & đôi bốt da ấm',
    benchActivity: 'Lắng nghe tiếng lá khô khẽ xào xạc',
    picnicActivity: 'Thưởng trà nóng bên dòng sông nhuộm nắng chiều',
    weatherCount: 42,
    windBase: 32,
    breezeAudioFreq: 420,
    breezeAudioGain: 0.042,
    birdChance: 0.14,
    hasLampGlow: true,
    hasBreathSteam: false,
    hasDog: false,
    palette: {
      skyTop: '#6b7aa1',
      skyMid: '#d99873',
      skyBottom: '#f7d59c',
      sunColor: '#ffe7b3',
      sunGlow: 'rgba(255, 178, 102, 0.75)',
      sunY: 28,
      cloudColor: '#ffe5c8',
      cloudOpacity: 0.72,
      farHill: '#9e7a78',
      midHill: '#b07b60',
      bridgeColor: '#b8947d',
      bridgeHighlight: '#d8ba9e',
      farTreePrimary: '#c67d47',
      farTreeSecondary: '#a94f3d',
      farBank: '#a78c52',
      riverTop: '#6b7f94',
      riverBottom: '#c99b7c',
      riverShimmer: 'rgba(255, 224, 168, 0.75)',
      riverReflection: 'rgba(229, 134, 68, 0.35)',
      lawnTop: '#b8964e',
      lawnBottom: '#8c6d36',
      wallColor: '#a89281',
      wallTop: '#c9b5a3',
      pathBase: '#cfb59b',
      pathBrickA: '#ba9a7d',
      pathBrickB: '#dcc5ae',
      pathCurb: '#e8d7c3',
      pathShadow: 'rgba(72, 42, 24, 0.24)',
      treeTrunk: '#4d372a',
      treeCanopyA: '#d97834',
      treeCanopyB: '#f0b14b',
      treeCanopyC: '#b4432e',
      lampGlow: 'rgba(255, 198, 108, 0.65)',
      lampGlowOpacity: 0.42,
      ambientTint: 'rgba(240, 146, 70, 0.08)',
      accentColor: '#c85c2d',
      uiSurface: 'rgba(255, 247, 238, 0.78)',
      uiText: '#442b1f',
      uiMuted: '#7a5644',
      uiBorder: 'rgba(200, 92, 45, 0.24)',
      groundScatterColor: '#d46b2c',
      groundScatterSecondary: '#e8ad44',
      picnicClothA: '#c96a38',
      picnicClothB: '#fff4e3',
    },
  },
  winter: {
    id: 'winter',
    name: 'Mùa Đông',
    shortName: 'Đông',
    englishName: 'Winter',
    moodLine: 'Tuyết rơi tĩnh lặng dưới ánh đèn vàng ấm',
    outfitSummary: 'Áo khoác dày & khăn quàng đỏ nổi bật',
    benchActivity: 'Đang xoa tay giữ ấm trong làn hơi thở mờ',
    picnicActivity: 'Quấn khăn ấm ngắm mặt sông mùa đông tĩnh mịch',
    weatherCount: 145,
    windBase: 20,
    breezeAudioFreq: 310,
    breezeAudioGain: 0.038,
    birdChance: 0.0,
    hasLampGlow: true,
    hasBreathSteam: true,
    hasDog: false,
    palette: {
      skyTop: '#536885',
      skyMid: '#8fa4be',
      skyBottom: '#d8e2ec',
      sunColor: '#f2f7ff',
      sunGlow: 'rgba(218, 232, 250, 0.58)',
      sunY: 24,
      cloudColor: '#e8eff6',
      cloudOpacity: 0.68,
      farHill: '#8d9fb5',
      midHill: '#a8b9cb',
      bridgeColor: '#b7c2ce',
      bridgeHighlight: '#e4ebf2',
      farTreePrimary: '#7d93a8',
      farTreeSecondary: '#d8e3ed',
      farBank: '#cfdbe6',
      riverTop: '#5d7c98',
      riverBottom: '#a7bfcf',
      riverShimmer: 'rgba(240, 248, 255, 0.72)',
      riverReflection: 'rgba(255, 214, 140, 0.25)',
      lawnTop: '#dbe6f0',
      lawnBottom: '#b4c6d7',
      wallColor: '#9ba8b6',
      wallTop: '#e3ebf2',
      pathBase: '#c6cfd8',
      pathBrickA: '#b4bec8',
      pathBrickB: '#d9e1e8',
      pathCurb: '#f0f5f9',
      pathShadow: 'rgba(32, 48, 72, 0.2)',
      treeTrunk: '#4a4e57',
      treeCanopyA: '#627d87',
      treeCanopyB: '#eef5fa',
      treeCanopyC: '#495f6a',
      lampGlow: 'rgba(255, 212, 128, 0.92)',
      lampGlowOpacity: 0.95,
      ambientTint: 'rgba(130, 165, 205, 0.1)',
      accentColor: '#c93e44',
      uiSurface: 'rgba(242, 247, 252, 0.8)',
      uiText: '#233245',
      uiMuted: '#53677f',
      uiBorder: 'rgba(84, 118, 152, 0.25)',
      groundScatterColor: '#f7fbff',
      groundScatterSecondary: '#d6e3ee',
      picnicClothA: '#b83c42',
      picnicClothB: '#f7f2ec',
    },
  },
};

export function normalizeWorldX(worldX: number): number {
  const mod = worldX % TOTAL_WORLD_LENGTH;
  return mod < 0 ? mod + TOTAL_WORLD_LENGTH : mod;
}

export function getSeasonInfoFromWorldX(worldX: number): {
  season: SeasonId;
  seasonIndex: number;
  localX: number;
  seasonProgress: number;
} {
  const wrapped = normalizeWorldX(worldX);
  const seasonIndex = Math.floor(wrapped / SEASON_LENGTH) % SEASON_ORDER.length;
  const localX = wrapped - seasonIndex * SEASON_LENGTH;
  return {
    season: SEASON_ORDER[seasonIndex],
    seasonIndex,
    localX,
    seasonProgress: localX / SEASON_LENGTH,
  };
}
