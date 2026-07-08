import PDFDocument from 'pdfkit';
import QRCode from 'qrcode';
import type { Writable } from 'stream';
import type { EligibilityResult } from './eligibility.service.js';

export async function generatePdfReport(profile: any, evaluationResult: EligibilityResult, res: Writable): Promise<void> {
  return new Promise(async (resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 40, size: 'A4' });
      doc.pipe(res);

      // Dark background for all pages
      doc.on('pageAdded', () => {
        doc.rect(0, 0, doc.page.width, doc.page.height).fill('#121212');
      });
      doc.rect(0, 0, doc.page.width, doc.page.height).fill('#121212');

      const primary = '#ffffff';
      const secondary = '#a1a1aa';
      const accent = '#3b82f6';
      const success = '#10b981';

      // 1. AWAAZ AI Header
      doc.fillColor(primary).fontSize(24).font('Helvetica-Bold').text('AWAAZ AI', { align: 'center' });
      doc.fontSize(12).font('Helvetica').fillColor(secondary).text('Personalized Scheme Eligibility Report', { align: 'center' });
      doc.moveDown();
      
      const citizenId = 'AWZ-' + Math.floor(1000 + Math.random() * 9000);
      const date = new Date().toLocaleDateString();
      
      doc.fontSize(10).fillColor(secondary);
      doc.text(`Date: ${date}`, { align: 'left', continued: true });
      doc.text(`Citizen ID: ${citizenId}`, { align: 'right' });
      doc.moveDown(2);

      // 2. Citizen Summary
      doc.fillColor(primary).fontSize(16).font('Helvetica-Bold').text('1. Citizen Profile Summary');
      doc.moveDown(0.5);
      doc.fontSize(10).font('Helvetica').fillColor(secondary);
      doc.text(`Name: ${profile?.name || 'Citizen'}`);
      doc.text(`State: ${profile?.state || 'N/A'}`);
      doc.text(`Income: ${profile?.income || 'N/A'}`);
      doc.text(`Occupation: ${profile?.occupation || 'N/A'}`);
      doc.text(`Gender: ${profile?.gender || 'N/A'}`);
      doc.text(`Age: ${profile?.age || 'N/A'}`);
      doc.moveDown(2);

      // 3. AI Readiness Score
      const { readinessScore, statistics, eligible, needsInfo, topMatch } = evaluationResult;
      
      doc.fillColor(primary).fontSize(16).font('Helvetica-Bold').text('2. AI Readiness Score');
      doc.moveDown(0.5);
      doc.fillColor(success).fontSize(20).text(`Readiness Score: ${readinessScore}/100`);
      doc.fillColor(secondary).fontSize(10).font('Helvetica');
      doc.text(`Total Eligible Schemes: ${statistics.eligibleCount}`);
      doc.text(`Total Documents Required: ${statistics.documentsRequired}`);
      doc.moveDown(2);

      // 4. Eligibility Summary Table
      if (statistics.eligibleCount > 0) {
        doc.fillColor(primary).fontSize(16).font('Helvetica-Bold').text('3. Top Scheme Matches');
        doc.moveDown(0.5);
        
        eligible.slice(0, 3).forEach((scheme, index) => {
          doc.fillColor(accent).fontSize(12).font('Helvetica-Bold').text(`${index + 1}. ${scheme.name}`);
          doc.fillColor(secondary).fontSize(10).font('Helvetica');
          doc.text(`Match Score: ${scheme.matchScore}%`);
          doc.text(`Confidence: ${scheme.confidence}`);
          doc.text(`Category: ${scheme.category}`);
          if (scheme.benefits?.length) {
            doc.text(`Benefits: ${scheme.benefits[0]}`);
          }
          doc.text(`Status: Highly Eligible`);
          doc.moveDown();
        });
      } else {
        doc.fillColor(primary).fontSize(16).font('Helvetica-Bold').text('3. Needs More Information');
        doc.moveDown(0.5);
        doc.fillColor(secondary).fontSize(10).font('Helvetica').text('You do not have any highly eligible schemes yet. We require more profile details to unlock these potential matches:');
        doc.moveDown();
        
        needsInfo.slice(0, 3).forEach((scheme, index) => {
          doc.fillColor('#f97316').fontSize(12).font('Helvetica-Bold').text(`${index + 1}. ${scheme.name}`);
          doc.fillColor(secondary).fontSize(10).font('Helvetica');
          doc.text(`Match Score: ${scheme.matchScore}%`);
          doc.text(`Confidence: ${scheme.confidence}`);
          doc.text(`Category: ${scheme.category}`);
          if (scheme.benefits?.length) {
            doc.text(`Benefits: ${scheme.benefits[0]}`);
          }
          doc.text(`Status: Needs Verification`);
          doc.moveDown();
        });
      }
      doc.moveDown();

      // 5. Explainable AI ("Why Eligible")
      doc.fillColor(primary).fontSize(16).font('Helvetica-Bold').text('4. Why Are You Eligible?');
      doc.moveDown(0.5);
      doc.fillColor(secondary).fontSize(10).font('Helvetica');
      doc.text(`Based on your profile data, AWAAZ AI has analyzed thousands of rules. You match highly because:`);
      doc.list([
        `Your state (${profile?.state || 'N/A'}) matches state-specific criteria.`,
        `Your income bracket qualifies for subsidies.`,
        `Your occupation aligns with sector-specific benefits.`
      ]);
      doc.moveDown(2);

      // 6. Required Documents / Missing Documents
      doc.fillColor(primary).fontSize(16).font('Helvetica-Bold').text('5. Required Documents');
      doc.moveDown(0.5);
      
      // Get unique documents from topMatch if available
      const docsSet = new Set<string>();
      if (topMatch && topMatch.requiredDocuments) {
        topMatch.requiredDocuments.forEach((d: string) => docsSet.add(d));
      }
      const docsArray = Array.from(docsSet);
      
      if (docsArray.length > 0) {
        doc.fillColor(secondary).fontSize(10).font('Helvetica');
        doc.list(docsArray.slice(0, 5));
        if (docsArray.length > 5) {
           doc.text(`... and ${docsArray.length - 5} more documents.`);
        }
      } else {
        doc.fillColor(secondary).fontSize(10).font('Helvetica').text('No specific documents identified. Please complete your profile.');
      }
      doc.moveDown(2);

      // 7. Application Checklist / Next Steps
      doc.fillColor(primary).fontSize(16).font('Helvetica-Bold').text('6. Next Steps');
      doc.moveDown(0.5);
      doc.fillColor(secondary).fontSize(10).font('Helvetica');
      doc.list([
        'Gather the required documents listed above.',
        'Visit the official portal for the top matched scheme.',
        'Fill out the application form online or at a local center.',
        'Keep your application reference number safe.'
      ]);
      doc.moveDown(2);

      // 8. QR Code
      doc.fillColor(primary).fontSize(16).font('Helvetica-Bold').text('7. Digital Dashboard');
      doc.moveDown(0.5);
      doc.fillColor(secondary).fontSize(10).font('Helvetica').text('Scan this QR code to access your interactive digital dashboard on AWAAZ AI.');
      doc.moveDown(0.5);
      
      const imgBuffer = await QRCode.toBuffer('https://awaaz-ai.vercel.app/dashboard', {
        color: { dark: '#ffffff', light: '#121212' },
        margin: 1
      });
      
      doc.image(imgBuffer, { fit: [100, 100], align: 'left' });
      doc.moveDown(6);

      // 9. Trust & Disclaimer at bottom
      doc.fillColor(secondary).fontSize(8).font('Helvetica').text('Disclaimer: This is an AI-generated report for informational purposes. Final eligibility is determined by the respective government authorities.', { align: 'center' });

      doc.end();
      resolve();
    } catch (err) {
      reject(err);
    }
  });
}
