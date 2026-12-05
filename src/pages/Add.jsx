import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store.jsx';
import { checkFile, extractTopics } from '../lib/extract.js';
import Button from '../components/Button.jsx';
import Icon from '../components/Icon.jsx';
import { BackLink } from '../components/Blocks.jsx';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const size = (n) => `${Math.max(0.1, n / 1048576).toFixed(1)} MB`;

// S-10 Add / S-11 Upload slides. Add opens straight on the upload zone (Phase 3 user check).
export default function Add() {
  const { state, offline, setDraft } = useStore();
  const nav = useNavigate();
  const [phase, setPhase] = useState('idle'); // idle | extracting | error | paused | none
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [err, setErr] = useState(null);
  const [over, setOver] = useState(false);
  const input = useRef(null);
  const cancelled = useRef(false);
  const alive = useRef(true);
  const offlineRef = useRef(offline);
  offlineRef.current = offline;

  useEffect(() => {
    alive.current = true; cancelled.current = false;
    return () => { alive.current = false; cancelled.current = true; };
  }, []);

  const pick = () => input.current && input.current.click();

  const start = async (f) => {
    if (!f) return;
    setFile(f); setErr(null);
    const bad = checkFile(f);
    if (bad) { setErr({ ...bad, newFile: true }); setPhase('error'); return; }
    if (offlineRef.current) { setPhase('paused'); return; }
    cancelled.current = false; setProgress(0); setPhase('extracting');
    try {
      // The short pause makes sure the progress message can be read on small files.
      const [topics] = await Promise.all([
        extractTopics(f, { onProgress: (p) => alive.current && setProgress(p), isCancelled: () => cancelled.current }),
        sleep(900),
      ]);
      if (!alive.current || cancelled.current) return;
      if (state.settings.simulateError) throw new Error('simulated server error');
      if (offlineRef.current) { setPhase('paused'); return; }
      if (topics.length === 0) { setPhase('none'); return; }
      setDraft({ fileName: f.name, topics, cover: topics.cover || '' });
      nav('/add/topics');
    } catch (e) {
      if (!alive.current || cancelled.current) return;
      setErr({ title: 'We couldn’t read this file', message: 'Something went wrong while reading it. Try again or add the topics by hand.' });
      setPhase('error');
    }
  };

  const cancel = () => { cancelled.current = true; setPhase('idle'); setFile(null); setProgress(0); };
  const reset = () => { setPhase('idle'); setFile(null); setErr(null); if (input.current) input.current.value = ''; };
  const retry = () => { if (err && err.newFile) { reset(); pick(); } else start(file); };
  const onFiles = (list) => { const f = list && list[0]; if (input.current) input.current.value = ''; start(f); };
  const pct = Math.round(progress * 100);
  const sample = `${import.meta.env.BASE_URL}samples/Lecture5_Deadlocks.pptx`;

  return (
    <div className="page">
      <BackLink to="/" />
      <h1>Upload slides</h1>
      <p className="muted">Retentia reads your lecture slides and suggests the topics to remember. You choose which ones to keep.</p>
      <input ref={input} type="file" hidden accept=".pdf,.ppt,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.presentationml.presentation" onChange={(e) => onFiles(e.target.files)} data-testid="file-input" />

      {phase === 'idle' && (
        <>
          <div className={`dropzone${over ? ' over' : ''}`} role="group" aria-label="Upload area"
            onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); onFiles(e.dataTransfer.files); }}>
            <Icon name="upload" size={48} color="var(--primary)" />
            <p>Drag a file here, or</p>
            <Button onClick={pick}>Choose file</Button>
            <p className="caption muted">PDF or PowerPoint, up to 50 MB</p>
            <p className="caption muted">Your topics are filed under a course on the next screen.</p>
          </div>
          <div><Button variant="text" to="/add/manual">Add a topic manually instead</Button></div>
          <p className="caption muted">Want to try it first? <a href={sample} download>Download a sample lecture (.pptx)</a> and upload it here.</p>
        </>
      )}

      {phase === 'extracting' && (
        <section className="card stack" aria-live="polite">
          <div className="file-chip"><Icon name="fileText" size={28} color="var(--primary)" /><div><strong>{file && file.name}</strong><div className="caption muted">{file && size(file.size)}</div></div></div>
          <div className="loading-line"><span className="spinner dark" aria-hidden="true" /><span>Reading {file && file.name}… {pct}%</span></div>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label="Finding topics"><div className="progress-fill" style={{ width: `${pct}%` }} /></div>
          <p className="caption muted">Finding topics in your slides. Usually under a minute. Your file stays on this computer.</p>
          <div><Button variant="secondary" onClick={cancel}>Cancel</Button></div>
        </section>
      )}

      {phase === 'error' && err && (
        <div className="empty card" role="alert">
          <div className="empty-tile error"><Icon name="alert" size={36} color="var(--error)" /></div>
          <h3>{err.title}</h3>
          <p className="muted">{err.message}</p>
          <div className="row"><Button onClick={retry}>Try again</Button><Button variant="secondary" to="/add/manual">Add manually</Button></div>
        </div>
      )}

      {phase === 'paused' && (
        <div className="empty card" role="alert">
          <div className="empty-tile error"><Icon name="wifiOff" size={36} color="var(--error)" /></div>
          <h3>Upload paused</h3>
          <p className="muted">No internet. Check your connection and try again. Your file is still selected.</p>
          <div className="row"><Button onClick={() => start(file)}>Try again</Button><Button variant="secondary" to="/add/manual">Add manually</Button></div>
        </div>
      )}

      {phase === 'none' && (
        <div className="empty card">
          <div className="empty-tile"><Icon name="inbox" size={36} color="var(--primary)" /></div>
          <h3>We couldn’t find any topics in this file</h3>
          <p className="muted">The slides may be pictures only. Try another file or add topics by hand.</p>
          <div className="row"><Button to="/add/manual">Add manually</Button><Button variant="secondary" onClick={() => { reset(); pick(); }}>Try another file</Button></div>
        </div>
      )}
    </div>
  );
}
