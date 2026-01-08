import { useState, useRef, useEffect } from 'react';
import { useAdmin } from '../context/AdminContext';

export default function AdminLoginModal({ isOpen, onClose }) {
  const [digits, setDigits] = useState(['', '', '', '']);
  const [error, setError] = useState('');
  const { login } = useAdmin();
  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  // Focus first input when modal opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRefs[0].current?.focus(), 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleDigitChange = (index, value) => {
    // Only accept single digit
    const digit = value.replace(/\D/g, '').slice(-1);

    const newDigits = [...digits];
    newDigits[index] = digit;
    setDigits(newDigits);
    setError('');

    // Auto-focus next input if digit was entered
    if (digit && index < 3) {
      inputRefs[index + 1].current?.focus();
    }

    // Auto-submit if all 4 digits are entered
    if (digit && index === 3 && newDigits.every(d => d !== '')) {
      const pin = newDigits.join('');
      const success = login(pin);
      if (success) {
        setDigits(['', '', '', '']);
        setError('');
        onClose();
      } else {
        setError('Incorrect PIN');
        setDigits(['', '', '', '']);
        inputRefs[0].current?.focus();
      }
    }
  };

  const handleKeyDown = (index, e) => {
    // Handle backspace - move to previous input if current is empty
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
    // Handle arrow keys
    if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs[index - 1].current?.focus();
    }
    if (e.key === 'ArrowRight' && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
    // Handle Enter key to submit
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 4);
    if (pastedData) {
      const newDigits = ['', '', '', ''];
      for (let i = 0; i < pastedData.length; i++) {
        newDigits[i] = pastedData[i];
      }
      setDigits(newDigits);
      setError('');

      // Focus appropriate input
      if (pastedData.length < 4) {
        inputRefs[pastedData.length].current?.focus();
      } else {
        // Auto-submit if 4 digits pasted
        const pin = newDigits.join('');
        const success = login(pin);
        if (success) {
          setDigits(['', '', '', '']);
          setError('');
          onClose();
        } else {
          setError('Incorrect PIN');
          setDigits(['', '', '', '']);
          inputRefs[0].current?.focus();
        }
      }
    }
  };

  const handleSubmit = () => {
    const pin = digits.join('');
    if (pin.length !== 4) {
      setError('Please enter a 4-digit PIN');
      return;
    }

    const success = login(pin);
    if (success) {
      setDigits(['', '', '', '']);
      setError('');
      onClose();
    } else {
      setError('Incorrect PIN');
      setDigits(['', '', '', '']);
      inputRefs[0].current?.focus();
    }
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      setDigits(['', '', '', '']);
      setError('');
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
      onClick={handleBackdropClick}
    >
      <div
        className="w-full max-w-sm rounded p-6"
        style={{ backgroundColor: '#1E2329' }}
      >
        <h2
          className="mb-2 text-center text-2xl font-bold"
          style={{ color: '#FFC81B' }}
        >
          Admin Login
        </h2>

        <p className="mb-6 text-center text-sm" style={{ color: '#8A9199' }}>
          Enter your 4-digit PIN
        </p>

        {/* PIN Input Boxes */}
        <div className="mb-6 flex justify-center gap-3">
          {[0, 1, 2, 3].map((index) => (
            <input
              key={index}
              ref={inputRefs[index]}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digits[index]}
              onChange={(e) => handleDigitChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className="flex h-14 w-14 items-center justify-center rounded border-2 text-center text-2xl font-bold focus:outline-none transition-colors"
              style={{
                borderColor: digits[index] ? '#FFC81B' : '#3A4149',
                backgroundColor: '#2A3139',
                color: '#FFFFFF',
                caretColor: '#FFC81B'
              }}
              onFocus={(e) => e.target.select()}
            />
          ))}
        </div>

        {/* Error Message */}
        {error && (
          <p className="mb-4 text-center text-sm text-red-500">{error}</p>
        )}

        {/* Submit Button */}
        <button
          onClick={handleSubmit}
          className="w-full rounded py-3 text-lg font-bold transition-all hover:opacity-90 active:scale-98"
          style={{
            backgroundColor: '#FFC81B',
            color: '#1E2329'
          }}
        >
          Login
        </button>

        {/* Cancel Button */}
        <button
          onClick={() => {
            setDigits(['', '', '', '']);
            setError('');
            onClose();
          }}
          className="mt-3 w-full rounded py-2 text-sm transition-all hover:opacity-80"
          style={{
            backgroundColor: 'transparent',
            color: '#8A9199',
            border: '1px solid #3A4149'
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
