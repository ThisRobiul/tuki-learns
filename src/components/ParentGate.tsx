import { useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import Modal from './Modal';
import type { Language } from '../types';
import { numberText } from '../core/progress';
export default function ParentGate({
  language,
  onOpen,
  onClose,
}: {
  language: Language;
  onOpen: () => void;
  onClose: () => void;
}) {
  const [a] = useState(() => 17 + Math.floor(Math.random() * 13));
  const [b] = useState(() => 13 + Math.floor(Math.random() * 12));
  const [answer, setAnswer] = useState('');
  const [error, setError] = useState(false);
  const bn = language === 'bn';
  return (
    <Modal title={bn ? 'বড়দের জন্য একটু যাচাই' : 'A moment for grown-ups'} onClose={onClose}>
      <div className="gate-symbol">
        <ShieldCheck size={40} />
      </div>
      <p>{bn ? 'অভিভাবক, এই ছোট্ট অঙ্কটির উত্তর দিন।' : 'Grown-up, please solve this little sum.'}</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const normalized = answer.replace(/[০-৯]/g, (c) => String('০১২৩৪৫৬৭৮৯'.indexOf(c)));
          if (Number(normalized) === a + b) onOpen();
          else {
            setError(true);
            setAnswer('');
          }
        }}
      >
        <label className="gate-question" htmlFor="gate-answer">
          {numberText(a, language)} + {numberText(b, language)} = ?
        </label>
        <input
          id="gate-answer"
          autoFocus
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          aria-describedby={error ? 'gate-error' : undefined}
        />
        {error && (
          <p id="gate-error" className="error-text">
            {bn ? 'আবার হিসাব করে দেখুন।' : 'Please check the sum and try again.'}
          </p>
        )}
        <button type="submit" className="primary-button">
          {bn ? 'এগিয়ে যাই' : 'Continue'}
        </button>
      </form>
    </Modal>
  );
}
