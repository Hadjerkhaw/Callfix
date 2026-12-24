import { apiFetch } from './api';

export async function uploadPublicImage(file) {
  if (!file) throw new Error('Aucun fichier sélectionné.');
  if (!file.type.startsWith('image/')) {
    throw new Error('Veuillez sélectionner un fichier image valide.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('L\'image ne doit pas dépasser 2 Mo.');
  }

  const formData = new FormData();
  formData.append('file', file);

  return apiFetch('/api/files/public-image', {
    method: 'POST',
    body: formData,
  });
}

export async function uploadCandidateCv(file) {
  if (!file) throw new Error('Aucun fichier sélectionné.');
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Le CV ne doit pas dépasser 5 Mo.');
  }

  const formData = new FormData();
  formData.append('file', file);

  return apiFetch('/api/files/cv', {
    method: 'POST',
    body: formData,
  });
}
