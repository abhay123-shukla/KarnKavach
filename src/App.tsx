import { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { AuditDashboard } from './components/AuditDashboard';
import { ControlBar } from './components/ControlBar';
import { DiffViewer } from './components/DiffViewer';
import { Header, type AppView } from './components/Header';
import { HomeView } from './components/HomeView';
import {
  ALL_PII_TYPES,
  type PIIType,
  type RedactionMode,
} from './engine/patterns';
import { redactText } from './engine/redactor';
import { SAMPLE_DATASETS } from './engine/samples';

const Background3D = lazy(() =>
  import('./components/Background3D').then((mod) => ({
    default: mod.Background3D,
  })),
);

const DEFAULT_SAMPLE = SAMPLE_DATASETS[0];

function App() {
  const [activeView, setActiveView] = useState<AppView>('home');
  const [rawText, setRawText] = useState<string>(DEFAULT_SAMPLE.content);
  const [debouncedText, setDebouncedText] = useState<string>(
    DEFAULT_SAMPLE.content,
  );
  const [activeSampleId, setActiveSampleId] = useState<string | null>(
    DEFAULT_SAMPLE.id,
  );
  const [sourceFileName, setSourceFileName] = useState<string | null>(null);
  const [mode, setMode] = useState<RedactionMode>('pseudonymize');
  const [enabledTypes, setEnabledTypes] = useState<Set<PIIType>>(
    () => new Set<PIIType>(ALL_PII_TYPES),
  );

  // Debounce live typing/editing by 150ms so large files stay 60fps smooth
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedText(rawText);
    }, 150);
    return () => window.clearTimeout(timer);
  }, [rawText]);

  const result = useMemo(
    () => redactText(debouncedText, mode, enabledTypes),
    [debouncedText, mode, enabledTypes],
  );

  const totalDetected = useMemo(
    () =>
      ALL_PII_TYPES.reduce((sum, type) => sum + result.counts[type], 0),
    [result.counts],
  );

  const handleSelectSample = (sampleId: string, content: string) => {
    setActiveSampleId(sampleId);
    setSourceFileName(null);
    setRawText(content);
    setDebouncedText(content);
  };

  const handleTryLiveSample = () => {
    handleSelectSample(DEFAULT_SAMPLE.id, DEFAULT_SAMPLE.content);
    setActiveView('studio');
  };

  const handleUploadFile = (fileName: string, content: string) => {
    setActiveSampleId(null);
    setSourceFileName(fileName);
    setRawText(content);
    setDebouncedText(content);
  };

  const handleClear = () => {
    setActiveSampleId(null);
    setSourceFileName(null);
    setRawText('');
    setDebouncedText('');
  };

  const handleRawTextChange = (nextText: string) => {
    setActiveSampleId(null);
    setRawText(nextText);
  };

  const handleToggleType = (type: PIIType) => {
    setEnabledTypes((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-[#f5ebd6] flex flex-col">
      <Suspense fallback={<div aria-hidden="true" className="fixed inset-0 -z-10 bg-[#140d0b]" />}>
        <Background3D />
      </Suspense>

      <Header
        activeView={activeView}
        processingTimeMs={result.processingTimeMs}
        totalDetected={totalDetected}
        onChangeView={setActiveView}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-10">
        {activeView === 'home' && (
          <HomeView
            onEnterStudio={() => setActiveView('studio')}
            onTrySample={handleTryLiveSample}
          />
        )}

        {activeView === 'studio' && (
          <div className="view-enter space-y-5">
            <ControlBar
              activeSampleId={activeSampleId}
              sourceFileName={sourceFileName}
              mode={mode}
              enabledTypes={enabledTypes}
              result={result}
              hasText={rawText.length > 0}
              onSelectSample={handleSelectSample}
              onUploadFile={handleUploadFile}
              onClear={handleClear}
              onModeChange={setMode}
              onToggleType={handleToggleType}
            />

            <DiffViewer
              rawText={rawText}
              sanitizedText={result.sanitizedText}
              matches={result.matches}
              mode={mode}
              onRawTextChange={handleRawTextChange}
            />
          </div>
        )}

        {activeView === 'audit' && (
          <AuditDashboard
            counts={result.counts}
            mode={mode}
            processingTimeMs={result.processingTimeMs}
            pseudonymMap={result.pseudonymMap}
            onChangeMode={setMode}
          />
        )}
      </main>
    </div>
  );
}

export default App;
