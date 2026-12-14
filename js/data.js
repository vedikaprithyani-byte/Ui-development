// STEPZY Product, Theme & Testimonials Data
window.STEPZY_DATA = (() => {
  'use strict';

  const SIZES = ['UK 6', 'UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11', 'UK 12'];
    const STAGES = ['Order Confirmed', 'Order Packed', 'Package Shipped', 'Out For Delivery', 'Order Delivered'];
    const STAGE_ICONS = [
      '<svg class="v-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="m9 14 2 2 4-4"/></svg>',
      '<svg class="v-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
      '<svg class="v-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>',
      '<svg class="v-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="5" r="2"/><path d="M10 22v-6l-2-2 1-5 4 1 3 2"/><path d="M14 22v-5l-2-2"/></svg>',
      '<svg class="v-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2 3 7v6c0 5 3.8 9.7 9 11 5.2-1.3 9-6 9-11V7l-9-5Z"/><path d="m9 12 2 2 4-4"/></svg>'
    ];

    const SHOES = [
      {
        num: '01', colourway: 'Olive', name: 'Moss Trail', price: 4999, isNew: false,
        desc: 'Earthy sage suede paired with gold star lace hardware.<br>Lightweight Plushfoam cushioning built for all-day grip.',
        src: './shoes/olive.png',
        theme: {
          bgA: '#BFAF78', bgB: '#EFE6C6', bgDeep: '#9A8A50', glow: '#FBF6E2',
          ink: '#33300F', sub: '#57532A', esp: '#33300F', gold: '#D9D08A',
          burnt: '#5F6A2E', tip: '#A3B04E', pale: '#F8F3DE', sh: '#3D3510',
          disc: '#F3EEDB', keyInk: '#33300F', hexS: '#33300F'
        }
      },
      {
        num: '02', colourway: 'Sandstone', name: 'Dune Pacer', price: 5299, isNew: false,
        desc: 'Warm mocha & jet-black suede panels on a crisp cream cup sole.<br>Engineered for effortless street style and daily comfort.',
        src: './shoes/sandstone.png',
        theme: {
          bgA: '#D2A47A', bgB: '#F4DEC4', bgDeep: '#B07E52', glow: '#FFF0DE',
          ink: '#3B2416', sub: '#6A4630', esp: '#3B2416', gold: '#E8BE8C',
          burnt: '#7A4A2A', tip: '#C98A55', pale: '#FBEBDA', sh: '#5A3418',
          disc: '#F6ECE2', keyInk: '#3B2416', hexS: '#3B2416'
        }
      },
      {
        num: '03', colourway: 'Rose', name: 'Bloom Rise', price: 5499, isNew: true,
        desc: 'Blush pink & berry red layers with a raised star side patch.<br>Sculpted wavy sole for cloud-soft campus and city miles.',
        src: './shoes/rose.png',
        theme: {
          bgA: '#E99CB1', bgB: '#FBDDE6', bgDeep: '#CC6F8A', glow: '#FFF0F4',
          ink: '#4A1626', sub: '#7A3A4E', esp: '#4A1626', gold: '#F7A9BE',
          burnt: '#D0607A', tip: '#E57D98', pale: '#FDEAF0', sh: '#6E2238',
          disc: '#FBEFF3', keyInk: '#4A1626', hexS: '#4A1626'
        }
      },
      {
        num: '04', colourway: 'Burgundy', name: 'Ruby Pulse', price: 5499, isNew: false,
        desc: 'Deep burgundy suede with metallic rose-gold star hardware.<br>Dual-density Plushfoam sole built for all-day city miles.',
        src: './shoes/burgundy.png',
        theme: {
          bgA: '#B5586B', bgB: '#EDB5C0', bgDeep: '#8E3446', glow: '#F8DDE3',
          ink: '#3A0E18', sub: '#5E2232', esp: '#3A0E18', gold: '#F3C3C8',
          burnt: '#6E1F2E', tip: '#D9707F', pale: '#F6DCE1', sh: '#4A0E1C',
          disc: '#F6E8EB', keyInk: '#3A0E18', hexS: '#3A0E18'
        }
      },
      {
        num: '05', colourway: 'Lavender', name: 'Lilac Float', price: 5199, isNew: true,
        desc: 'Soft mauve suede & cream perforated toe with metallic star accent.<br>Featherlight bounce engineered for long days on your feet.',
        src: './shoes/lavender.png',
        theme: {
          bgA: '#AA97DD', bgB: '#E8DFF8', bgDeep: '#8670C4', glow: '#F6F1FF',
          ink: '#2A1E52', sub: '#4C3E7A', esp: '#2A1E52', gold: '#C9B8F2',
          burnt: '#6A4FB8', tip: '#9A80E0', pale: '#F1ECFC', sh: '#2A1E52',
          disc: '#F1ECFA', keyInk: '#2A1E52', hexS: '#2A1E52'
        }
      },
      {
        num: '06', colourway: 'Plum', name: 'Velvet Dusk', price: 5799, isNew: false,
        desc: 'Rich plum suede finished with a signature gold star charm.<br>Plush padded collar and sculpted outsole for bold night fits.',
        src: './shoes/plum.png',
        theme: {
          bgA: '#2D2144', bgB: '#4F3B73', bgDeep: '#1B122B', glow: '#6B5296',
          ink: '#F4EFE2', sub: '#C4B9D8', esp: '#1E1530', gold: '#F4C430',
          burnt: '#F4C430', tip: '#F4C430', pale: '#F4D35E', sh: '#090514',
          disc: '#ECE8F4', keyInk: '#1E1530', hexS: '#F4C430'
        }
      },
      {
        num: '07', colourway: 'Panda', name: 'Mono Flux', price: 4999, isNew: true,
        desc: 'Timeless monochrome black & white leather with crisp contrast laces.<br>Versatile everyday low-top with responsive Plushfoam underfoot.',
        src: './shoes/panda.png',
        theme: {
          bgA: '#A9A9A9', bgB: '#EFEFEF', bgDeep: '#858585', glow: '#FFFFFF',
          ink: '#151515', sub: '#444444', esp: '#151515', gold: '#E6E6E6',
          burnt: '#151515', tip: '#5A5A5A', pale: '#F4F4F4', sh: '#111111',
          disc: '#F2F2F2', keyInk: '#151515', hexS: '#151515'
        }
      }
    ];

  const TESTIMONIALS = [
      {
        quote: '“CRAZIEST SHOES OUT THERE”',
        text: 'Wore the Ruby Pulse for a full college fest at JLU Bhopal and my feet felt weightless the entire day. Easily beats sneakers twice the price.',
        author: 'KARAN',
        shoeIdx: 3,
        bg: '#2b1018'
      },
      {
        quote: '“UNREAL COMFORT & FINISH”',
        text: 'Ordered Mono Flux for my brother and Moss Trail for myself. Super clean suede finish, arrived same day in Bhopal with live tracking.',
        author: 'ANANYA',
        shoeIdx: 0,
        bg: '#282510'
      },
      {
        quote: '“BEST EVERYDAY ROTATION”',
        text: 'The Lilac Float colourway turns heads everywhere on campus. Swapped from UK 7 to UK 8 right in the bag before checkout — zero hassle.',
        author: 'RIYA',
        shoeIdx: 4,
        bg: '#241a40'
      }
    ];

  return { SIZES, STAGES, STAGE_ICONS, SHOES, TESTIMONIALS };
})();
