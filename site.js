const icons = {
  pin: '<path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
  people: '<circle cx="9" cy="7" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-16a3 3 0 0 1 0 6m5 10v-2a6 6 0 0 0-4-5.6"/>',
  waves: '<path d="M2 7c3-4 6 4 10 0s7 4 10 0M2 12c3-4 6 4 10 0s7 4 10 0M2 17c3-4 6 4 10 0s7 4 10 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  cup: '<path d="M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm12 1h2a2 2 0 0 1 0 4h-2M2 21h18M8 3v2m4-2v2"/>',
  wifi: '<path d="M3 9a14 14 0 0 1 18 0M6 12a9 9 0 0 1 12 0m-9 3a5 5 0 0 1 6 0m-3 4h.01"/>',
};
document.querySelectorAll('[data-icon]').forEach(icon => {
  icon.setAttribute('aria-hidden', 'true');
  icon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + icons[icon.dataset.icon] + '</svg>';
});

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const booking = document.querySelector('#booking');
const arrival = document.querySelector('#arrival');
const departure = document.querySelector('#departure');
const guests = document.querySelector('#guests');
const dialog = document.querySelector('#modal');
const modalTitle = document.querySelector('#modal-title');
const modalBody = document.querySelector('#modal-body');
const offerNote = document.querySelector('#offer-note');
const price = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const shortDate = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });
const rooms = [
  { name: 'Quarto Areia', image: 'areia', capacity: 2, area: 22, rate: 289, details: 'Cama queen e bancada de trabalho.' },
  { name: 'Quarto Horizonte', image: 'horizonte', capacity: 2, area: 30, rate: 379, details: 'Cama king e varanda privativa com vista para o mar.' },
  { name: 'Suíte Brisa', image: 'brisa', capacity: 4, area: 42, rate: 489, details: 'Cama queen, cama de casal e vista para o mar.' },
];
let selectedOffer = '';
let selectedRoom = null;

function dateInputValue(date) {
  const adjusted = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return adjusted.toISOString().slice(0, 10);
}
function addDays(value, days) {
  const date = new Date(value + 'T00:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
function syncDeparture() {
  departure.min = addDays(arrival.value || arrival.min, 1);
  if (departure.value < departure.min) departure.value = departure.min;
}
arrival.min = dateInputValue(new Date());
arrival.value = arrival.min;
syncDeparture();
arrival.addEventListener('change', syncDeparture);
guests.addEventListener('change', () => {
  if (selectedRoom && Number(guests.value) > selectedRoom.capacity) {
    selectedRoom = null;
    offerNote.hidden = true;
  }
});

function showModal(title, content) {
  modalTitle.textContent = title;
  modalBody.innerHTML = content;
  dialog.showModal();
}

document.querySelectorAll('.offer-link').forEach(link => {
  link.addEventListener('click', () => {
    selectedRoom = null;
    selectedOffer = link.dataset.offer;
    const start = arrival.value || arrival.min;
    if (selectedOffer === 'fim') {
      const day = new Date(start + 'T00:00:00Z').getUTCDay();
      arrival.value = addDays(start, (5 - day + 7) % 7);
      guests.value = '2';
    } else {
      arrival.value = start;
    }
    syncDeparture();
    departure.value = addDays(arrival.value, selectedOffer === 'fim' ? 2 : 4);
    offerNote.hidden = false;
    offerNote.textContent = selectedOffer === 'fim'
      ? 'Pacote Fim de semana a dois selecionado.'
      : 'Pacote Estadia prolongada selecionado.';
    document.querySelector('#reservas').append(offerNote);
  });
});

booking.addEventListener('submit', event => {
  event.preventDefault();
  const start = arrival.valueAsDate;
  const end = departure.valueAsDate;
  const nights = Math.round((end - start) / 86400000);
  if (nights < 1) return;
  const count = Number(guests.value);
  const eligible = rooms.filter(room => room.capacity >= count && (!selectedRoom || room === selectedRoom));
  const results = eligible.map(room => {
    const weekend = selectedOffer === 'fim' && nights === 2 && start.getUTCDay() === 5 && count <= 2 && room.capacity === 2;
    const extended = selectedOffer === 'longa' && nights >= 4;
    const discount = weekend ? 15 : extended ? 20 : 0;
    const total = room.rate * nights * (1 - discount / 100);
    return '<div class="result"><strong>' + room.name + ' · ' + price.format(total) + '</strong><span>' +
      price.format(room.rate) + ' por noite antes de descontos' + (discount ? ' · ' + discount + '% de desconto' : '') + '</span></div>';
  }).join('');
  showModal('Simulação de diárias', '<p>' + shortDate.format(start) + ' a ' + shortDate.format(end) + ' · ' +
    nights + (nights === 1 ? ' noite' : ' noites') + ' · ' + count + (count === 1 ? ' hóspede' : ' hóspedes') +
    '</p>' + results + (selectedOffer ? '<p>Descontos exibidos conforme as condições do pacote escolhido.</p>' : '') +
    '<p>Valores ilustrativos com café da manhã incluso.</p>');
});

document.querySelectorAll('[data-room]').forEach(button => {
  button.addEventListener('click', () => {
    const room = rooms[Number(button.dataset.room)];
    showModal(room.name, '<img class="room-preview" src="assets/' + room.image + '.webp" alt="' + room.name + '">' +
      '<p>Até ' + room.capacity + ' hóspedes · ' + room.area + ' m²</p><p>' + room.details +
      ' Todas as acomodações têm ar-condicionado, Wi-Fi, frigobar e banheiro privativo.</p>' +
      '<button class="button" type="button" id="choose-room">Consultar este quarto</button>');
    document.querySelector('#choose-room').addEventListener('click', () => {
      selectedRoom = room;
      selectedOffer = '';
      offerNote.hidden = false;
      offerNote.textContent = room.name + ' selecionado.';
      document.querySelector('#reservas').append(offerNote);
      if (Number(guests.value) > room.capacity) guests.value = String(room.capacity);
      dialog.close();
      arrival.focus({ preventScroll: true });
      document.querySelector('#reservas').scrollIntoView();
    });
  });
});

document.querySelector('#event-button').addEventListener('click', () => {
  showModal('Simular orçamento', '<p>Estime o custo de um evento com sala por um dia e coffee break.</p>' +
    '<form class="event-form"><label>Participantes<input type="number" id="attendees" required min="1" max="120" value="30"></label>' +
    '<button class="button" type="submit">Calcular estimativa</button><output id="event-result" role="status"></output></form>');
  modalBody.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const count = document.querySelector('#attendees').valueAsNumber;
    const roomCost = count > 50 ? 1600 : 950;
    document.querySelector('#event-result').textContent = 'Estimativa para ' + count +
      (count === 1 ? ' participante' : ' participantes') + ' — ' + price.format(roomCost + 48 * count) + '. Valor ilustrativo.';
  });
});


