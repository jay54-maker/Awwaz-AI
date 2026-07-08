import { api } from './api';
import type { ApiResponse } from '@/types/api';

export interface ReportItem {
  id: string;
  title: string;
  description: string;
  details: string;
}

export async function fetchReports() {
  const response = await api.get<ApiResponse<ReportItem[]>>('/reports');
  return response.data.data ?? [];
}

export async function downloadPdfReport() {
  const response = await api.get('/reports/pdf', {
    responseType: 'blob', // Important for downloading files
  });
  
  // Create a URL for the blob
  const url = window.URL.createObjectURL(new Blob([response.data]));
  
  // Create a temporary link element and click it to trigger download
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'Awaaz-AI-Report.pdf');
  document.body.appendChild(link);
  link.click();
  
  // Clean up
  link.parentNode?.removeChild(link);
  window.URL.revokeObjectURL(url);
}
