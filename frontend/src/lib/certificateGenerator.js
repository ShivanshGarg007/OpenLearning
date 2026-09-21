import { jsPDF } from "jspdf";

export function generateCertificate(studentName, courseName, dateCompleted = new Date().toLocaleDateString()) {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4' // 842 x 595 pt
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();
  const centerX = width / 2;

  // Background
  doc.setFillColor(244, 240, 228); // #F4F0E4 (var(--color-canvas))
  doc.rect(0, 0, width, height, 'F');

  // Outer Border
  doc.setDrawColor(83, 125, 150); // #537D96 (var(--color-primary))
  doc.setLineWidth(12);
  doc.rect(24, 24, width - 48, height - 48);

  // Inner Border
  doc.setDrawColor(68, 161, 148); // #44A194 (var(--color-accent))
  doc.setLineWidth(2);
  doc.rect(38, 38, width - 76, height - 76);

  // Certificate Header
  doc.setTextColor(26, 26, 26); // #1a1a1a (var(--color-ink))
  doc.setFontSize(44);
  doc.setFont("times", "bold");
  doc.text("CERTIFICATE OF COMPLETION", centerX, 150, { align: 'center' });

  // Subheader
  doc.setFontSize(16);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(82, 82, 82); // #525252 (var(--color-body))
  doc.text("This is to proudly certify that", centerX, 210, { align: 'center' });

  // Student Name
  doc.setFontSize(40);
  doc.setTextColor(83, 125, 150); // #537D96 (var(--color-primary))
  doc.setFont("times", "italic");
  doc.text(studentName || "Learner", centerX, 270, { align: 'center' });

  // Text
  doc.setFontSize(16);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(82, 82, 82);
  doc.text("has successfully completed the comprehensive course", centerX, 330, { align: 'center' });

  // Course Name
  doc.setFontSize(28);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(26, 26, 26);
  const splitCourse = doc.splitTextToSize(courseName || "OpenLearning Course", width - 200);
  doc.text(splitCourse, centerX, 380, { align: 'center' });

  // Date
  doc.setFontSize(14);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(82, 82, 82);
  doc.text(`Date of Completion: ${dateCompleted}`, centerX, 470, { align: 'center' });
  
  // Left Signature
  doc.setDrawColor(82, 82, 82);
  doc.setLineWidth(1);
  doc.line(150, 500, 300, 500);
  doc.setFontSize(12);
  doc.text("Course Instructor", 225, 520, { align: 'center' });

  // Right Signature
  doc.line(width - 300, 500, width - 150, 500);
  doc.text("OpenLearning Administrator", width - 225, 520, { align: 'center' });

  // Download
  const safeCourseName = (courseName || "Course").replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`Certificate_${safeCourseName}.pdf`);
}
