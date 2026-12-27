import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { api } from './api';
import {
  approveApplicationFinal,
  markNotificationRead,
  recordManualApplication,
  saveAndConfirmResume,
  updateApplicationStatus,
  uploadResume,
} from './workflows';

jest.mock('./api', () => ({ api: jest.fn() }));

const apiMock = jest.mocked(api);

class MockFormData {
  append = jest.fn();
}

const originalFormData = globalThis.FormData;

describe('shared mobile user workflows', () => {
  beforeEach(() => {
    apiMock.mockReset();
    apiMock.mockResolvedValue({ success: true } as never);
    globalThis.FormData = MockFormData as unknown as typeof FormData;
  });

  afterEach(() => {
    globalThis.FormData = originalFormData;
  });

  it('saves resume corrections before confirming extracted data', async () => {
    await saveAndConfirmResume('resume/one', '{"skills":["TypeScript"]}');

    expect(apiMock).toHaveBeenNthCalledWith(1, '/api/v1/resumes/resume%2Fone/extraction', {
      method: 'PATCH',
      body: JSON.stringify({ data: { skills: ['TypeScript'] } }),
    });
    expect(apiMock).toHaveBeenNthCalledWith(2, '/api/v1/resumes/resume%2Fone/confirm', { method: 'POST' });
  });

  it('does not send invalid resume corrections to the backend', async () => {
    await expect(saveAndConfirmResume('resume-1', '[]')).rejects.toThrow('JSON object');
    expect(apiMock).not.toHaveBeenCalled();
  });

  it('records final approval, manual submission, and employer status using their dedicated endpoints', async () => {
    await approveApplicationFinal('application-1');
    await recordManualApplication('application-1');
    await updateApplicationStatus('application-1', 'interview');

    expect(apiMock).toHaveBeenNthCalledWith(1, '/api/v1/applications/application-1/approve-final', {
      method: 'POST',
      body: JSON.stringify({ document_ids: [] }),
    });
    expect(apiMock).toHaveBeenNthCalledWith(2, '/api/v1/applications/application-1/manual', {
      method: 'POST',
      body: JSON.stringify({ outcome_note: null }),
    });
    expect(apiMock).toHaveBeenNthCalledWith(3, '/api/v1/applications/application-1/status', {
      method: 'PATCH',
      body: JSON.stringify({ status: 'interview' }),
    });
  });

  it('uses the account notification read endpoint', async () => {
    await markNotificationRead('notification-1');

    expect(apiMock).toHaveBeenCalledWith('/api/v1/notifications/notification-1/read', { method: 'PATCH' });
  });

  it('rejects unsupported resume file types before creating a request', async () => {
    await expect(uploadResume({
      name: 'notes.txt',
      uri: 'file:///notes.txt',
      lastModified: 0,
    }, 'My resume')).rejects.toThrow('PDF or DOCX');
    expect(apiMock).not.toHaveBeenCalled();
  });

  it('uploads supported resume files as multipart data with the selected label', async () => {
    await uploadResume({
      name: 'resume.pdf',
      uri: 'file:///resume.pdf',
      mimeType: 'application/pdf',
      lastModified: 0,
    }, 'Product Designer');

    expect(apiMock).toHaveBeenCalledWith('/api/v1/resumes?label=Product%20Designer', {
      method: 'POST',
      body: expect.any(MockFormData),
    });
    const form = apiMock.mock.calls[0][1]?.body as unknown as MockFormData;
    expect(form.append).toHaveBeenCalledWith('file', expect.objectContaining({
      uri: 'file:///resume.pdf',
      name: 'resume.pdf',
      type: 'application/pdf',
    }));
  });
});
