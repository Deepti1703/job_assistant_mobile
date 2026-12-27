import type { DocumentPickerAsset } from 'expo-document-picker';
import { api } from './api';

export async function uploadResume(file: DocumentPickerAsset, label: string) {
  const extension = file.name.split('.').pop()?.toLowerCase();
  if (!extension || !['pdf', 'docx'].includes(extension)) {
    throw new Error('Choose a PDF or DOCX resume.');
  }

  const form = new FormData();
  form.append('file', {
    uri: file.uri,
    name: file.name,
    type: file.mimeType || (extension === 'pdf'
      ? 'application/pdf'
      : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'),
  } as unknown as Blob);

  return api(`/api/v1/resumes?label=${encodeURIComponent(label.trim() || file.name)}`, {
    method: 'POST',
    body: form,
  });
}

export async function saveAndConfirmResume(resumeId: string, extractionText: string) {
  const data: unknown = JSON.parse(extractionText);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Resume corrections must be a JSON object.');
  }

  const id = encodeURIComponent(resumeId);
  await api(`/api/v1/resumes/${id}/extraction`, {
    method: 'PATCH',
    body: JSON.stringify({ data }),
  });
  return api(`/api/v1/resumes/${id}/confirm`, { method: 'POST' });
}

export function approveApplicationFinal(applicationId: string) {
  return api(`/api/v1/applications/${encodeURIComponent(applicationId)}/approve-final`, {
    method: 'POST',
    body: JSON.stringify({ document_ids: [] }),
  });
}

export function recordManualApplication(applicationId: string) {
  return api(`/api/v1/applications/${encodeURIComponent(applicationId)}/manual`, {
    method: 'POST',
    body: JSON.stringify({ outcome_note: null }),
  });
}

export function updateApplicationStatus(applicationId: string, status: string) {
  return api(`/api/v1/applications/${encodeURIComponent(applicationId)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export function markNotificationRead(notificationId: string) {
  return api(`/api/v1/notifications/${encodeURIComponent(notificationId)}/read`, {
    method: 'PATCH',
  });
}
