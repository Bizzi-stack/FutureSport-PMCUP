const fs = require('fs');
const path = require('path');

const appPath = path.join(__dirname, '../App.jsx');
let content = fs.readFileSync(appPath, 'utf8');

const oldBlock = `  const [pmcStudents, setPmcStudents] = useState(() => {
    try {
      ['eduvision-pmc-students', 'eduvision-pmc-students-v4', 'eduvision-pmc-students-v5', 'eduvision-pmc-students-v6', 'eduvision-pmc-students-v7', 'eduvision-pmc-students-v8', 'eduvision-pmc-students-v9'].forEach(k => {
        try { localStorage.removeItem(k); } catch {}
      });
      const saved = localStorage.getItem('eduvision-pmc-students-v10');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasLegacyMock = parsed.some(p => {
            const perf = p.performance?.['2026-2027'];
            if (!perf) return false;
            const m1 = perf['Matchday 1'];
            return m1 && ((m1.Goals || 0) > 0 || (m1.Assists || 0) > 0) && !p._matchContributions;
          });
          if (!hasLegacyMock) return parsed;
        }
      }
    } catch (err) {
      console.error("Error loading eduvision-pmc-students:", err);
    }
    return PMC_STUDENTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('eduvision-pmc-students-v10', JSON.stringify(pmcStudents));
    } catch {}
  }, [pmcStudents]);`;

const newBlock = `  const [pmcStudents, setPmcStudents] = useState(() => {
    try {
      ['eduvision-pmc-students', 'eduvision-pmc-students-v4', 'eduvision-pmc-students-v5', 'eduvision-pmc-students-v6', 'eduvision-pmc-students-v7', 'eduvision-pmc-students-v8', 'eduvision-pmc-students-v9', 'eduvision-pmc-students-v10'].forEach(k => {
        try { localStorage.removeItem(k); } catch {}
      });
      const saved = localStorage.getItem('eduvision-pmc-students-v11');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const hasLegacyMock = parsed.some(p => {
            const perf = p.performance?.['2026-2027'];
            if (!perf) return false;
            const m1 = perf['Matchday 1'];
            return m1 && ((m1.Goals || 0) > 0 || (m1.Assists || 0) > 0) && !p._matchContributions;
          });
          if (!hasLegacyMock) {
            const parsedMap = new Map(parsed.map(p => [p.id, p]));
            return PMC_STUDENTS.map(p => parsedMap.get(p.id) || p);
          }
        }
      }
    } catch (err) {
      console.error("Error loading eduvision-pmc-students:", err);
    }
    return PMC_STUDENTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('eduvision-pmc-students-v11', JSON.stringify(pmcStudents));
    } catch {}
  }, [pmcStudents]);`;

const isCRLF = content.includes('\r\n');
const targetOld = isCRLF ? oldBlock.replace(/\n/g, '\r\n') : oldBlock.replace(/\r\n/g, '\n');
const targetNew = isCRLF ? newBlock.replace(/\n/g, '\r\n') : newBlock.replace(/\r\n/g, '\n');

if (content.includes(targetOld)) {
  content = content.replace(targetOld, targetNew);
  fs.writeFileSync(appPath, content, 'utf8');
  console.log('✓ Successfully upgraded App.jsx to v11 cache with auto-merge');
} else {
  console.error('Target old block not found in App.jsx');
}
