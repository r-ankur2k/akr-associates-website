const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
}
menu.onclick = () => setMenu(!nav.classList.contains('open'));
nav.onclick = () => setMenu(false);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {setMenu(false); menu.focus();}
});

const enquiry = document.querySelector('#email-form');
enquiry.addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(enquiry);
  const lines = ['Dear Mr Rai,', '', fields.get('message')];
  if (fields.get('preferred')) lines.push('', 'Preferred appointment date: ' + fields.get('preferred'));
  lines.push('', 'Regards,', fields.get('sender'));
  const subject = encodeURIComponent(fields.get('topic'));
  const body = encodeURIComponent(lines.join('\r\n'));
  document.querySelector('#email-help').hidden = false;
  window.location.href = 'mailto:advocateakrai86@gmail.com?subject=' + subject + '&body=' + body;
});
