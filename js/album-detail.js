(() => {
  const gallery = document.querySelector('.abd-gallery');
  if (!gallery || gallery.dataset.ready) return;
  const group = gallery.querySelector('.abd-photo-group');
  if (!group) return;
  gallery.dataset.ready = 'true';
  const previous = gallery.querySelector('[data-step="-1"]');
  const next = gallery.querySelector('[data-step="1"]');
  const counter = gallery.querySelector('.abd-counter');
  let photoIndex = 0;
  const photos = [...group.querySelectorAll('.abd-photo')];

  const showPhoto = index => {
    photoIndex = Math.max(0, Math.min(index, photos.length - 1));
    photos.forEach((photo, i) => { photo.hidden = i !== photoIndex; });
    group.querySelectorAll('.abd-thumbnail').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === photoIndex));
    });
    counter.textContent = `${photoIndex + 1} / ${photos.length}`;
    previous.hidden = next.hidden = photos.length < 2;
    previous.disabled = photoIndex === 0;
    next.disabled = photoIndex === photos.length - 1;
  };

  showPhoto(0);

  gallery.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-photo')) {
      showPhoto(Number(button.dataset.photo));
    } else if (button.hasAttribute('data-step')) {
      showPhoto(photoIndex + Number(button.dataset.step));
    }
  });
  gallery.querySelector('.abd-viewer').addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(photoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
})();
