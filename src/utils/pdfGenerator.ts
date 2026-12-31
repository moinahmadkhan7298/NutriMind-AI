import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DietPlan } from './dietGenerator';
import { DietTrayItem, UserProfile } from '../hooks/useAuth';

export const exportSelectedDietToPDF = (user: UserProfile | null, items: DietTrayItem[]) => {
  const doc = new jsPDF() as any;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const dateStr = new Date().toLocaleDateString();

  // Warm editorial cream header band
  doc.setFillColor(244, 241, 234);
  doc.rect(0, 0, pageWidth, 42, 'F');
  doc.setDrawColor(220, 214, 200);
  doc.line(0, 42, pageWidth, 42);

  doc.setTextColor(20, 20, 19);
  doc.setFontSize(20);
  doc.setFont('helvetica', 'bold');
  doc.text('NUTRI-MIND AI — Selected Diet Plan', 15, 21);

  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(92, 90, 85);
  const memberName = user ? `${user.firstName} ${user.lastName}`.trim() || user.email : 'Member';
  doc.text(`Prepared for: ${memberName}  ·  Goal: ${user?.goal || 'Personalized Nutrition'}`, 15, 31);
  doc.text(`Date: ${dateStr}`, pageWidth - 15, 31, { align: 'right' });

  const totalCal = Math.round(items.reduce((s, x) => s + (x.calories || 0), 0));
  const totalPro = Number(items.reduce((s, x) => s + (x.protein || 0), 0).toFixed(1));
  const totalCarbs = Number(items.reduce((s, x) => s + (x.carbs || 0), 0).toFixed(1));
  const totalFats = Number(items.reduce((s, x) => s + (x.fats || 0), 0).toFixed(1));

  // Summary strip
  doc.setFillColor(250, 248, 244);
  doc.roundedRect(15, 50, pageWidth - 30, 20, 3, 3, 'FD');
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(20, 20, 19);
  doc.text(`Total Items: ${items.length}`, 22, 62);
  doc.text(`Energy: ${totalCal} kcal`, 68, 62);
  doc.setTextColor(31, 111, 84);
  doc.text(`Protein: ${totalPro}g`, 115, 62);
  doc.setTextColor(92, 90, 85);
  doc.text(`Carbs: ${totalCarbs}g · Fats: ${totalFats}g`, pageWidth - 22, 62, { align: 'right' });

  const rows = items.map((item, idx) => [
    String(idx + 1),
    item.name,
    item.slot ? item.slot.toUpperCase() : 'MEAL',
    item.servingSize || '100g',
    `${Math.round(item.calories || 0)} kcal`,
    `${Number(item.protein || 0).toFixed(1)}g`,
    `${Number(item.carbs || 0).toFixed(1)}g`,
    `${Number(item.fats || 0).toFixed(1)}g`,
  ]);

  autoTable(doc, {
    startY: 78,
    head: [['#', 'Food Item', 'Slot', 'Serving', 'Calories', 'Protein', 'Carbs', 'Fats']],
    body: rows,
    theme: 'grid',
    styles: {
      fontSize: 9,
      textColor: [20, 20, 19],
      lineColor: [226, 221, 210],
      fillColor: [255, 255, 255],
    },
    headStyles: {
      fillColor: [20, 20, 19],
      textColor: [244, 241, 234],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [250, 248, 244],
    },
    margin: { left: 15, right: 15 },
  });

  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(134, 130, 122);
    doc.text(`NUTRI-MIND AI · Selected Diet Summary · Page ${i} of ${pages}`, pageWidth / 2, pageHeight - 10, {
      align: 'center',
    });
  }

  doc.save(`NUTRI-MIND-AI-Diet-${Date.now()}.pdf`);
};

export const exportPlanToPDF = (user: UserProfile, plan: DietPlan, aiInsight?: string) => {
  const doc = new jsPDF() as any;
  const timestamp = new Date().toLocaleDateString();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  // Helper to add dark background to a page
  const addDarkBackground = () => {
    doc.setFillColor(10, 10, 10); // var(--bg-main) equivalent
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
  };

  addDarkBackground();

  // --- Header Section ---
  doc.setFillColor(18, 18, 18); // var(--bg-surface)
  doc.rect(0, 0, pageWidth, 40, 'F');
  
  doc.setTextColor(59, 130, 246); // var(--accent-primary)
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('NUTRI-MIND AI Diet Report', 15, 20);
  
  doc.setTextColor(150, 150, 150);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('PRECISION METABOLIC ARCHITECTURE V3.1', 15, 28);
  
  doc.setTextColor(100, 100, 100);
  doc.text(`ISSUED: ${timestamp}`, pageWidth - 15, 28, { align: 'right' });

  let currentY = 55;

  // --- SECTION 1: MEAL INVENTORY ---
  doc.setTextColor(59, 130, 246);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('SECTION 1: MEAL INVENTORY', 15, currentY);
  currentY += 10;

  const mealSlots = [
    { label: 'Breakfast', items: plan.meals?.breakfast || [] },
    { label: 'Lunch', items: plan.meals?.lunch || [] },
    { label: 'Dinner', items: plan.meals?.dinner || [] },
    { label: 'Snacks', items: plan.meals?.snack || [] }
  ];

  const hasInventory = mealSlots.some(slot => slot.items.length > 0);

  if (!hasInventory) {
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'italic');
    doc.text('No items currently in inventory. Please add meals from the library or generate a plan.', 15, currentY + 5);
    currentY += 20;
  } else {
    mealSlots.forEach(slot => {
      if (slot.items.length === 0) return;

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text(slot.label.toUpperCase(), 15, currentY);
      currentY += 5;

      const rows = slot.items.map(item => [
        item.name || 'Unknown Item',
        `${item.calories || 0} kcal`,
        `${item.protein || 0}g`,
        `${item.carbs || 0}g`,
        `${item.fats || 0}g`,
        item.servingSize || '1 serving'
      ]);

      autoTable(doc, {
        startY: currentY,
        head: [['Food Name', 'Calories', 'Protein', 'Carbs', 'Fats', 'Serving']],
        body: rows,
        theme: 'grid',
        styles: { 
          fillColor: [20, 20, 20], 
          textColor: [200, 200, 200], 
          fontSize: 9,
          lineColor: [40, 40, 40] 
        },
        headStyles: { 
          fillColor: [30, 30, 30], 
          textColor: [59, 130, 246],
          fontStyle: 'bold'
        },
        margin: { left: 15, right: 15 }
      });

      currentY = (doc as any).lastAutoTable.finalY + 15;

      // Page break if near bottom
      if (currentY > pageHeight - 40) {
        doc.addPage();
        addDarkBackground();
        currentY = 20;
      }
    });
  }

  // --- SECTION 2: AI DIET PLAN ---
  if (currentY > pageHeight - 60) {
    doc.addPage();
    addDarkBackground();
    currentY = 20;
  } else {
    // Divider
    doc.setDrawColor(40, 40, 40);
    doc.line(15, currentY, pageWidth - 15, currentY);
    currentY += 15;
  }

  doc.setTextColor(59, 130, 246);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('SECTION 2: GENERATED AI PLAN', 15, currentY);
  currentY += 12;

  if (!plan || !plan.goal) {
    doc.setTextColor(150, 150, 150);
    doc.setFontSize(11);
    doc.setFont('helvetica', 'italic');
    doc.text('No AI plan generated yet. Use the "Initialize Intelligence" button to create one.', 15, currentY + 5);
  } else {
    // Plan Overview Box
    doc.setFillColor(18, 18, 18);
    doc.roundedRect(15, currentY, pageWidth - 30, 45, 3, 3, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text('PLAN OBJECTIVE:', 25, currentY + 12);
    doc.setFontSize(14);
    doc.setTextColor(59, 130, 246);
    doc.text(plan.goal.toUpperCase(), 25, currentY + 20);

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.text('DAILY ENERGY TARGET:', 25, currentY + 32);
    doc.setFontSize(14);
    doc.text(`${plan.targetCalories} kcal`, 25, currentY + 40);

    doc.setFontSize(10);
    doc.text('MACRO TARGETS:', pageWidth / 2 + 10, currentY + 12);
    doc.setTextColor(150, 150, 150);
    doc.text(`Protein: ${plan.targetProtein}g`, pageWidth / 2 + 10, currentY + 22);
    doc.text(`Carbs: ${plan.targetCarbs}g`, pageWidth / 2 + 10, currentY + 30);
    doc.text(`Fats: ${plan.targetFats}g`, pageWidth / 2 + 10, currentY + 38);

    currentY += 60;

    // Meal Summary / Cards
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.text('PLAN ITEMS SUMMARY', 15, currentY);
    currentY += 8;

    const allMeals = [
      ...(plan.meals?.breakfast || []),
      ...(plan.meals?.lunch || []),
      ...(plan.meals?.dinner || []),
      ...(plan.meals?.snack || [])
    ];

    if (allMeals.length > 0) {
      allMeals.forEach((meal, idx) => {
        if (currentY > pageHeight - 25) {
          doc.addPage();
          addDarkBackground();
          currentY = 20;
        }
        doc.setFillColor(25, 25, 25);
        doc.rect(15, currentY, pageWidth - 30, 12, 'F');
        doc.setTextColor(200, 200, 200);
        doc.setFontSize(10);
        doc.text(`${idx + 1}. ${meal.name}`, 20, currentY + 8);
        doc.setFontSize(9);
        doc.setTextColor(100, 100, 100);
        doc.text(`${meal.calories} kcal`, pageWidth - 45, currentY + 8, { align: 'right' });
        currentY += 15;
      });
    }

    currentY += 5;

    // Grocery List
    if (currentY > pageHeight - 50) {
      doc.addPage();
      addDarkBackground();
      currentY = 20;
    }

    doc.setTextColor(59, 130, 246);
    doc.setFontSize(12);
    doc.text('GROCERY INVENTORY', 15, currentY);
    currentY += 8;

    const groceryItems = plan.groceryList || [];
    if (groceryItems.length > 0) {
      const groceryRows = [];
      for (let i = 0; i < groceryItems.length; i += 2) {
        groceryRows.push([
          `• ${groceryItems[i]}`,
          groceryItems[i+1] ? `• ${groceryItems[i+1]}` : ''
        ]);
      }

      autoTable(doc, {
        startY: currentY,
        body: groceryRows,
        theme: 'plain',
        styles: { 
          textColor: [150, 150, 150], 
          fontSize: 9,
          cellPadding: 2
        },
        margin: { left: 15, right: 15 }
      });
      currentY = (doc as any).lastAutoTable.finalY + 15;
    } else {
      doc.setTextColor(100, 100, 100);
      doc.setFontSize(9);
      doc.text('No grocery items mapped.', 15, currentY + 5);
      currentY += 15;
    }

    // AI Insight Summary
    if (currentY > pageHeight - 40) {
      doc.addPage();
      addDarkBackground();
      currentY = 20;
    }

    doc.setFillColor(30, 30, 50); // Slight blue tint for insight
    doc.roundedRect(15, currentY, pageWidth - 30, 25, 2, 2, 'F');
    doc.setTextColor(100, 180, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('AI INTELLIGENCE INSIGHT', 20, currentY + 8);
    doc.setTextColor(200, 200, 200);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    
    const insightText = aiInsight || `Metabolic state optimized for ${plan.goal.toLowerCase()}. Maintain hydration and consistent meal timing for peak performance.`;
    const splitInsight = doc.splitTextToSize(insightText, pageWidth - 45);
    doc.text(splitInsight, 20, currentY + 15);
  }

  // --- Page Numbers & Footer ---
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(80, 80, 80);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    doc.text('NUTRI-MIND AI - FOR CLINICAL ARCHITECTURE PURPOSES ONLY', 15, pageHeight - 10);
  }

  doc.save(`NUTRI-MIND-AI-Report-${plan.goal.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.pdf`);
};

