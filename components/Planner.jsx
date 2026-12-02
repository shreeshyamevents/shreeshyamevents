import { useMemo, useState } from 'react';
import EventSelector from './EventSelector';
import BudgetSlider from './BudgetSlider';
import SetupCard from './SetupCard';
import ARViewer from './ARViewer';
import setups from '../data/setups.json';

const BUCKETS = ['Under ₹1 Lakh', '₹1L - ₹3L', '₹3L - ₹5L', 'Above ₹5L'];

function bucketFor(budget) {
  if (budget < 100000) return 0;
  if (budget < 300000) return 1;
  if (budget < 500000) return 2;
  return 3;
}

export default function Planner() {
  const [step, setStep] = useState(1);
  const [selectedEvents, setSelectedEvents] = useState([]);
  const [budget, setBudget] = useState(100000);
  const [activeSetup, setActiveSetup] = useState(null);

  const toggleEvent = (event) =>
    setSelectedEvents((prev) => (prev.includes(event) ? prev.filter((e) => e !== event) : [...prev, event]));

  const { matches, relaxed } = useMemo(() => {
    const byEvent = setups.filter((s) => s.events.some((e) => selectedEvents.includes(e)));
    const limit = bucketFor(budget);
    const inBudget = byEvent.filter((s) => {
      const i = BUCKETS.indexOf(s.budget);
      return i === -1 || i <= limit;
    });
    return inBudget.length ? { matches: inBudget, relaxed: false } : { matches: byEvent, relaxed: byEvent.length > 0 };
  }, [selectedEvents, budget]);

  const reset = () => { setStep(1); setSelectedEvents([]); setBudget(100000); };

  return (
    <section id="plan" className="planner-wrap">
      <div className="container">
        <h2 style={{ fontFamily: 'var(--font-heading)', margin: '0 0 6px' }}>Plan your event</h2>
        <p style={{ color: 'var(--muted)', margin: '0 0 24px' }}>Step {step} of 3</p>

        {step === 1 && (
          <div>
            <h3>Which events are you planning?</h3>
            <EventSelector selectedEvents={selectedEvents} onSelect={toggleEvent} />
            <div className="results-actions">
              <button className="btn" type="button" disabled={selectedEvents.length === 0} onClick={() => setStep(2)}>Next</button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h3>What is your budget?</h3>
            <BudgetSlider budget={budget} setBudget={setBudget} />
            <div className="results-actions">
              <button className="btn btn-secondary" type="button" onClick={() => setStep(1)}>Back</button>
              <button className="btn" type="button" onClick={() => setStep(3)}>View setups</button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3>Setups for you</h3>
            {matches.length === 0 ? (
              <div className="empty-state"><p>No setups match these events yet. Call us on 8319337063 and we will design one.</p></div>
            ) : (
              <>
                {relaxed && <p className="result-summary">Nothing fits that budget exactly, so here are our setups for your events.</p>}
                <div className="results-grid">
                  {matches.map((s) => (
                    <SetupCard key={s.id} setup={s} onViewAR={() => setActiveSetup(s)} />
                  ))}
                </div>
              </>
            )}
            <div className="results-actions">
              <button className="btn btn-secondary" type="button" onClick={() => setStep(2)}>Back</button>
              <button className="btn btn-secondary" type="button" onClick={reset}>Start over</button>
            </div>
          </div>
        )}
      </div>
      {activeSetup && <ARViewer modelUrl={activeSetup.model} title={activeSetup.title} onClose={() => setActiveSetup(null)} />}
    </section>
  );
}
