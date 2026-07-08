import { useEffect, useState } from 'react';
import { Download, FileText, RefreshCw, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageTransition } from '@/components/PageTransition';
import { Button } from '@/components/ui/button';
import { fetchReports, downloadPdfReport, type ReportItem } from '@/services/reports.service';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/context/ToastContext';

export function Reports() {
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const toast = useToast();

  async function loadReports() {
    try {
      setLoading(true);
      const data = await fetchReports();
      setReports(data);
      setError('');
    } catch {
      setError('Unable to load reports right now.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReports();
  }, []);

  const handleDownload = async (reportId: string) => {
    try {
      setDownloadingId(reportId);
      
      // In this version, we only have one main PDF endpoint that generates
      // the full eligibility report regardless of which card is clicked,
      // as they are all part of the same citizen journey summary.
      await downloadPdfReport();
      
      toast.showToast({
        type: 'success',
        title: 'Report Downloaded',
        description: 'Your PDF report has been generated and downloaded successfully.',
      });
    } catch (error) {
      toast.showToast({
        type: 'error',
        title: 'Download Failed',
        description: 'Failed to generate the PDF report. Please try again.',
      });
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <PageTransition>
      <section className="glass rounded-[24px] p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-orange-200">Reports</p>
            <h1 className="mt-2 text-3xl font-semibold text-white">PDF Reports</h1>
            <p className="mt-2 text-sm text-muted-foreground">Export-ready summaries for your scheme journey.</p>
          </div>
          <Button variant="secondary" onClick={loadReports}>
            <RefreshCw className="h-4 w-4" /> Refresh
          </Button>
        </div>

        {error ? <div className="mt-5 rounded-[20px] border border-red-400/20 bg-red-500/10 p-4 text-sm text-red-200">{error}</div> : null}

        <div className="mt-6 space-y-3">
          {loading
            ? [0, 1, 2].map((item) => <Skeleton key={item} className="h-20" />)
            : reports.length === 0
              ? <EmptyState />
              : reports.map((report, index) => (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col gap-4 rounded-[20px] border border-white/10 bg-white/[0.04] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="rounded-2xl bg-orange-400/10 p-3 text-orange-200">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="font-semibold text-white">{report.title}</h2>
                        <p className="mt-2 text-sm text-muted-foreground">{report.description}</p>
                        <p className="mt-2 text-sm text-slate-300">{report.details}</p>
                      </div>
                    </div>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={() => handleDownload(report.id)}
                      disabled={downloadingId !== null}
                    >
                      {downloadingId === report.id ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Generating...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </>
                      )}
                    </Button>
                  </motion.div>
                ))}
        </div>
      </section>
    </PageTransition>
  );
}

function EmptyState() {
  return (
    <div className="rounded-[20px] border border-dashed border-white/15 bg-white/[0.03] p-8 text-center text-sm text-slate-300">
      No reports have been generated yet. Start a chat to create your first summary.
    </div>
  );
}
